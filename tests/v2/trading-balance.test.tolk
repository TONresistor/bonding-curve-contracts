import "@acton/io"
import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"
import "@acton/types/transaction"
import "@wrappers/BondingCurveMasterV2.gen"
import "@wrappers/BondingCurveV2.gen"
import "@wrappers/JettonMinterV2.gen"
import "@wrappers/JettonWallet.gen"
import "@wrappers/JettonWalletV2.gen"
import "@contracts/v1/bonding-config"
import "@contracts/v1/messages"
import "@contracts/v2/bonding-messages"
import "@contracts/v2/bonding-storage"
import "@contracts/v2/wallet-messages"

fun balanceLaunch(salt: uint64, creatorFeeBps: uint16): (BondingCurveV2, JettonMinterV2, address) {
    val creator = testing.treasury("balance-creator").address;
    val master = BondingCurveMasterV2.fromStorage({ admin: creator, nextAdmin: null, treasury: creator, totalLaunches: 0, feesBalance: 0 });
    master.deploy(creator, { value: ton("2") });
    val options = LaunchOptions {
        supply: 1000000000000000000,
        creatorFeeBps,
        devBuyAmount: 0,
        minDevTokens: 0,
        graduationThreshold: ton("1000"),
    };
    master.sendCreateLaunch(
        creator,
        1,
        beginCell().endCell(),
        salt,
        options,
        { value: ton("2") },
    );
    val curve = BondingCurveV2.fromAddress(master.getLaunchAddress(creator, salt, options));
    expect(curve.getState()).toEqual(CURVE_STATE_TRADING);
    val minter = JettonMinterV2.fromAddress(curve.getCurveData().jettonMinter!);
    return (curve, minter, master.address);
}

/// Balance minus (all tracked TON buckets + CURVE_STORAGE_RESERVE).
fun balanceSurplus(curve: BondingCurveV2): int {
    val d = curve.getCurveData();
    val tracked = d.realTonReserve + d.feeAccrued + d.migrationReserve +
        curve.getLaunchProgress().creatorAccrued +
        CURVE_STORAGE_RESERVE;
    return testing.getAccountBalance(curve.address) - tracked;
}

fun balanceSell(
    owner: address,
    wallet: address,
    curve: address,
    amount: coins,
    forward: coins,
    minTonOut: coins,
): SendResultList {
    return net.send(
        owner,
        createMessage({ bounce: true, dest: wallet, value: forward +
                ton("0.2"), body: AskToTransfer {
                queryId: 77,
                jettonAmount: amount,
                transferRecipient: curve,
                sendExcessesTo: owner,
                customPayload: null,
                forwardTonAmount: forward,
                forwardPayload: beginCell()
                    .storeUint(1, 1)
                    .storeRef(
                        SellPayload {
                            queryId: 77,
                            minTonOut,
                        }.toCell(),
                    )
                    .toSlice(),
            } }),
    );
}

fun setAccountBalance(addr: address, balance: coins) {
    var shard = testing.getShardAccount(addr)!;
    val account = shard.account.load();
    if (account is TlbAccountInfo) {
        var info = account;
        info.storage.balance.grams = balance;
        shard.account = (info as TlbAccount).toCell();
        testing.setShardAccount(addr, shard);
    }
}

get fun `test v2 balance: many small buys and fee flushes keep tracked TON backed`() {
    val (curve, _, _) = balanceLaunch(71001, 100);
    val buyer = testing.treasury("balance-small-buyer").address;
    val start = balanceSurplus(curve);
    expect(start >= 0).toEqual(true);
    var i = 0;
    repeat (300) {
        expect(
            curve.sendBuyJettons(buyer, 100 + i, 0, { value: ton("0.06") }),
        ).toHaveSuccessfulTx<BuyJettons>({ to: curve.address });
        i += 1;
    }
    val afterBuys = balanceSurplus(curve);
    println("BALANCE surplus start={} after 300 buys={}", start, afterBuys);
    expect(afterBuys >= start).toEqual(true);

    val stranger = testing.treasury("balance-flusher").address;
    expect(
        curve.sendFlushFees(stranger, 1, { value: ton("0.05") }),
    ).toHaveSuccessfulTx<FlushFees>({ to: curve.address });
    expect(curve.getCurveData().feeAccrued).toEqual(0);
    val afterFlush = balanceSurplus(curve);
    expect(afterFlush >= 0).toEqual(true);

    expect(curve.getLaunchProgress().creatorAccrued > 0).toEqual(true);
    expect(
        curve.sendFlushCreatorFees(stranger, 2, { value: ton("0.05") }),
    ).toHaveSuccessfulTx<FlushCreatorFees>({ to: curve.address });
    expect(curve.getLaunchProgress().creatorAccrued).toEqual(0);
    val afterCreator = balanceSurplus(curve);
    println(
        "BALANCE surplus after FlushFees={} after FlushCreatorFees={}",
        afterFlush,
        afterCreator,
    );
    expect(afterCreator >= 0).toEqual(true);
}

get fun `test v2 balance: full sell after many small buys pays the victim in full`() {
    val (curve, minter, _) = balanceLaunch(71002, 0);
    val victim = testing.treasury("balance-victim").address;
    val attacker = testing.treasury("balance-attacker").address;
    expect(
        curve.sendBuyJettons(victim, 1, 0, { value: ton("3.05") }),
    ).toHaveSuccessfulTx<BuyJettons>({ to: curve.address });

    var i = 0;
    repeat (1500) {
        curve.sendBuyJettons(attacker, 100 + i, 0, { value: ton("0.06") });
        i += 1;
    }
    expect(balanceSurplus(curve) >= 0).toEqual(true);

    val curveWallet = JettonWalletV2.fromAddress(minter.getWalletAddress(curve.address));
    val aWallet = JettonWallet.fromAddress(minter.getWalletAddress(attacker));
    balanceSell(
        attacker,
        aWallet.address,
        curve.address,
        aWallet.getWalletData().jettonBalance,
        curveWallet.getMinSellNotification(),
        0,
    );
    expect(aWallet.getWalletData().jettonBalance).toEqual(0);
    expect(
        curve.sendFlushFees(attacker, 9, { value: ton("0.05") }),
    ).toHaveSuccessfulTx<FlushFees>({ to: curve.address });
    println("BALANCE surplus after 1500 buys, exit and flush={}", balanceSurplus(curve));
    expect(balanceSurplus(curve) >= 0).toEqual(true);

    val vWallet = JettonWallet.fromAddress(minter.getWalletAddress(victim));
    val held = vWallet.getWalletData().jettonBalance;
    val maxSafe = curve.getMaxSafeSell();
    val quote = curve.getQuoteSell(held);
    val balance0 = testing.getAccountBalance(curve.address);
    val r = balanceSell(
        victim,
        vWallet.address,
        curve.address,
        held,
        ton("0.2"),
        quote,
    );
    expect(r).toHaveSuccessfulTx({ to: curve.address });
    // Paid the full quote; the notification funds the refund of the unsellable remainder.
    expect(r).toHaveSuccessfulTx<ReturnExcessesBack>({
        from: curve.address,
        to: victim,
        value: fun(v: coins) {
            return v > quote + ton("0.15") && v < quote + ton("0.2");
        },
    });
    val kept = held > maxSafe ? held - maxSafe : 0 as coins;
    expect(vWallet.getWalletData().jettonBalance).toEqual(kept);
    println(
        "BALANCE victim held={} maxSafe={} quote={} curve balance before={} surplus after={}",
        held,
        maxSafe,
        quote,
        balance0,
        balanceSurplus(curve),
    );
    expect(balanceSurplus(curve) >= 0).toEqual(true);
}

get fun `test v2 balance: sellers get unused notification TON and flush cannot sweep it`() {
    val (curve, minter, master) = balanceLaunch(71003, 0);
    val seller = testing.treasury("balance-seller").address;
    curve.sendBuyJettons(seller, 1, 0, { value: ton("2.05") });
    expect(
        curve.sendFlushFees(seller, 2, { value: ton("0.05") }),
    ).toHaveSuccessfulTx<FlushFees>({ to: curve.address });

    val wallet = JettonWallet.fromAddress(minter.getWalletAddress(seller));
    val amount = wallet.getWalletData().jettonBalance / 2;
    val surplus0 = balanceSurplus(curve);
    val quote = curve.getQuoteSell(amount);
    val r = balanceSell(
        seller,
        wallet.address,
        curve.address,
        amount,
        ton("0.2"),
        0,
    );
    expect(r).toHaveSuccessfulTx({ to: curve.address });
    expect(r).toHaveTx({
        from: curve.address,
        to: seller,
        value: fun(v: coins) {
            return v > quote + ton("0.19") && v < quote + ton("0.2");
        },
    });
    val surplus1 = balanceSurplus(curve);
    println("BALANCE sell surplus before={} after={}", surplus0, surplus1);
    expect(surplus1 <= surplus0).toEqual(true);
    expect(surplus1 >= 0).toEqual(true);

    // A slippage refund returns the tokens and the unused notification TON.
    val held = wallet.getWalletData().jettonBalance;
    val refund = balanceSell(
        seller,
        wallet.address,
        curve.address,
        held,
        ton("0.2"),
        curve.getQuoteSell(held) + 1,
    );
    expect(refund).toHaveSuccessfulTx({ to: curve.address });
    expect(wallet.getWalletData().jettonBalance).toEqual(held);
    expect(refund).toHaveSuccessfulTx<AskToTransfer>({
        from: curve.address,
        to: minter.getWalletAddress(curve.address),
        value: fun(v: coins) {
            return v > ton("0.19");
        },
    });
    expect(balanceSurplus(curve) <= surplus1).toEqual(true);

    val fee = curve.getCurveData().feeAccrued;
    val stranger = testing.treasury("balance-stranger").address;
    val f = curve.sendFlushFees(stranger, 3, { value: ton("0.05") });
    expect(f).toHaveSuccessfulTx<FlushFees>({ to: curve.address });
    expect(f).toHaveTx({
        from: curve.address,
        to: master,
        value: fun(v: coins) {
            return v <= fee + surplus0;
        },
    });
}

get fun `test v2 balance: unfunded sell payout returns the tokens`() {
    val (curve, minter, _) = balanceLaunch(71004, 0);
    val seller = testing.treasury("balance-unfunded").address;
    curve.sendBuyJettons(seller, 1, 0, { value: ton("3.05") });
    val wallet = JettonWallet.fromAddress(minter.getWalletAddress(seller));
    val held = wallet.getWalletData().jettonBalance;
    val before = curve.getCurveData();

    // Simulate a curve whose tracked TON is no longer backed by its balance.
    val short = before.realTonReserve - ton("1");
    setAccountBalance(curve.address, short);
    expect(balanceSurplus(curve) < 0).toEqual(true);

    val r = balanceSell(
        seller,
        wallet.address,
        curve.address,
        held,
        ton("0.2"),
        0,
    );
    expect(r).toHaveSuccessfulTx({ to: curve.address });
    expect(r).toNotHaveTx({ from: curve.address, to: seller });
    expect(wallet.getWalletData().jettonBalance).toEqual(held);
    val after = curve.getCurveData();
    expect(after.realTonReserve).toEqual(before.realTonReserve);
    expect(after.curveJettonBalance).toEqual(before.curveJettonBalance);
    expect(testing.getAccountBalance(curve.address) >= short).toEqual(true);
}
