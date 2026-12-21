// The curve's locked DeDust position earns LP fees; ClaimLockedLpFees pays them to the
// launch's FeeCollector without touching the locked liquidity.
import "@acton/io"
import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"
import "@acton/types/big_array"
import "@acton/types/message"
import "@acton/types/transaction"
import "@wrappers/BondingCurveMasterV2.gen"
import "@wrappers/BondingCurveV2.gen"
import "@wrappers/FeeCollectorV2.gen"
import "@wrappers/FeeSplitterV2.gen"
import "@wrappers/JettonMinterV2.gen"
import "@wrappers/JettonWallet.gen"
import "@contracts/v1/messages"
import "@contracts/v2/bonding-dedust"
import "@contracts/v2/bonding-messages"
import "@contracts/v2/bonding-storage"
import "@contracts/v2/fee-storage"
import "migration"
import "../shared/dedust"

const LP_CREATOR_BPS = 100

struct LpEnv {
    curve: BondingCurveV2
    minter: JettonMinterV2
    collector: FeeCollectorV2
    splitter: FeeSplitterV2
    trader: address
    caller: address
}

struct LpAvailableFees {
    x: coins
    y: coins
}

fun lpEnv(salt: uint64, migrate: bool): LpEnv {
    testing.setNow(V2_TIME);
    loadV2Libraries();
    val owner = testing.treasury("lp-owner").address;
    val creator = testing.treasury("lp-creator").address;
    val trader = testing.treasury("lp-trader").address;
    val caller = testing.treasury("lp-caller").address;
    val master = BondingCurveMasterV2.fromStorage({ admin: owner, nextAdmin: null, treasury: owner, totalLaunches: 0, feesBalance: 0 });
    master.deploy(owner, { value: ton("2") });
    val options = LaunchOptions {
        supply: 1000000000000000000,
        creatorFeeBps: LP_CREATOR_BPS,
        devBuyAmount: ton("100"),
        minDevTokens: 0,
    };
    master.sendCreateLaunch(
        creator,
        1,
        beginCell().endCell(),
        salt,
        options,
        { value: ton("101") },
    );
    val curve = BondingCurveV2.fromAddress(master.getLaunchAddress(creator, salt, options));
    expect(curve.getState()).toEqual(CURVE_STATE_TRADING);
    val minter = JettonMinterV2.fromAddress(curve.getCurveData().jettonMinter!);
    val collector = FeeCollectorV2.fromAddress(curve.getCollectorAddress());
    val splitter = FeeSplitterV2.fromAddress(collector.getSplitterAddress());
    if (migrate) {
        curve.sendBuyJettons(trader, 1, 0, { value: ton("2500.05") });
        expect(curve.getState()).toEqual(CURVE_STATE_MIGRATED);
    }
    return {
        curve,
        minter,
        collector,
        splitter,
        trader,
        caller,
    };
}

fun lpPool(pool: address): SimulationPoolData {
    return net.runGetMethod<SimulationPoolData>(pool, "get_pool_data");
}

fun lpPosition(e: LpEnv): SimulationPositionData {
    return net.runGetMethod<SimulationPositionData>(
        calcMigrationPosition(e.curve.getPoolAddress(), e.curve.address),
        "get_position_data",
    );
}

fun lpAvailable(e: LpEnv): LpAvailableFees {
    val pool = e.curve.getPoolAddress();
    val p = lpPool(pool);
    return net.runGetMethod<LpAvailableFees>(
        calcMigrationPosition(pool, e.curve.address),
        "get_available_fees",
        [p.xLPFeePerToken, p.yLPFeePerToken],
    );
}

// Round trips through the pool in both directions so the position accrues TON and token fees.
fun lpTrade(e: LpEnv, rounds: int) {
    val pool = e.curve.getPoolAddress();
    var round = 0;
    while (round < rounds) {
        val swap = V2Swap {
            minimalAmountOut: 1,
            deadline: V2_TIME + 3600,
        }.toCell();
        net.send(
            e.trader,
            createMessage({ bounce: true, dest: pool, value: ton("50.3"), body: V2PayNative {
                    queryId: 600 + round,
                    amount: ton("50"),
                    paymentPayload: swap,
                    payoutConfig: buildEmptyExtendedPayoutConfig(e.trader),
                } }),
        );
        net.send(
            e.trader,
            createMessage({ bounce: true, dest: e
                    .minter
                    .getWalletAddress(e.trader), value: ton("0.4"), body: v2Transfer(
                    700 + round,
                    v2Tokens(e.minter, e.trader) / 10,
                    pool,
                    e.trader,
                    beginCell()
                        .storeUint(DEDUST_CPMM_V2_OP_PAY_JETTON, 32)
                        .storeRef(swap)
                        .storeRef(buildEmptyExtendedPayoutConfig(e.trader))
                        .endCell(),
                ) }),
        );
        round += 1;
    }
}

fun lpExpectCurveUnchanged(before: BondingCurveDataReply, after: BondingCurveDataReply) {
    expect(after.state).toEqual(before.state);
    expect(after.realTonReserve).toEqual(before.realTonReserve);
    expect(after.virtualTonReserve).toEqual(before.virtualTonReserve);
    expect(after.curveJettonBalance).toEqual(before.curveJettonBalance);
    expect(after.feeAccrued).toEqual(before.feeAccrued);
    expect(after.migrationReserve).toEqual(before.migrationReserve);
}

get fun `test v2 lp fees: claim is rejected before migration`() {
    val e = lpEnv(7301, false);
    val before = e.curve.getCurveData();
    val trace = e.curve.sendClaimLockedLpFees(e.caller, 1, { value: ton("1") });
    expect(trace).toHaveFailedTx<ClaimLockedLpFees>({ to: e.curve.address, exitCode: 72 });
    expect(trace.findTransaction<DedustWithdraw>() == null).toEqual(true);
    lpExpectCurveUnchanged(before, e.curve.getCurveData());
}

get fun `test v2 lp fees: locked position fees reach the FeeCollector and stay claimable`() {
    val e = lpEnv(7302, true);
    val pool = e.curve.getPoolAddress();
    lpTrade(e, 2);
    val lp = lpAvailable(e);
    expect(lp.x > 0 && lp.y > 0).toEqual(true);
    val positionBefore = lpPosition(e);
    expect(positionBefore.lockedLiquidity).toEqual(positionBefore.liquidity);
    val poolBefore = lpPool(pool);

    // Too little gas is rejected by the curve before anything is sent.
    val underfunded = e
        .curve
        .sendClaimLockedLpFees(
            e.caller,
            1,
            { value: LOCKED_LP_FEE_CLAIM_VALUE - 1 },
        );
    expect(underfunded).toHaveFailedTx<ClaimLockedLpFees>({ to: e.curve.address, exitCode: 48 });
    expect(underfunded.findTransaction<DedustWithdraw>() == null).toEqual(true);

    // Payouts that do not come from the pool are refused by the collector and the curve.
    val forgedNative = net.send(
        e.caller,
        createMessage({ bounce: true, dest: e
                .collector
                .address, value: ton("1"), body: DedustNativePayout {
                queryId: 2,
                rest: beginCell().toSlice(),
            } }),
    );
    expect(forgedNative).toHaveFailedTx<DedustNativePayout>({ to: e
            .collector
            .address, exitCode: 73 });
    val forgedRefund = net.send(
        e.caller,
        createMessage({ bounce: true, dest: e
                .curve
                .address, value: ton("1"), body: MigrationNativeRefund {
                queryId: 3,
                amount: ton("1"),
                code: 0,
                payload: null,
            } }),
    );
    expect(forgedRefund).toHaveFailedTx<MigrationNativeRefund>({ to: e
            .curve
            .address, exitCode: 73 });

    val curveBefore = e.curve.getCurveData();
    val balanceBefore = testing.getAccountBalance(e.curve.address);
    val ledgerBefore = e.splitter.getSplitterData();
    expect(v2Tokens(e.minter, e.collector.address)).toEqual(0);

    // Any caller can claim with the minimum value; the curve cannot redirect the payout.
    val claim = e.curve.sendClaimLockedLpFees(e.caller, 4, { value: LOCKED_LP_FEE_CLAIM_VALUE });
    expect(claim).toHaveSuccessfulTx<DedustWithdraw>({ from: e.curve.address, to: pool });
    expect(
        claim,
    ).toHaveSuccessfulTx<DedustNativePayout>({ from: pool, to: e.collector.address, value: lp.x });
    expect(claim).toHaveSuccessfulTx<ReturnExcessesBack>({ from: pool, to: e.caller });
    val fees = lpAvailable(e);
    expect(fees.x).toEqual(0);
    expect(fees.y).toEqual(0);
    expect(v2Tokens(e.minter, e.collector.address)).toEqual(lp.y);
    val balanceAfter = testing.getAccountBalance(e.curve.address);
    println(
        "LP claim x={} y={} curveBalanceBefore={} curveBalanceAfter={}",
        lp.x,
        lp.y,
        balanceBefore,
        balanceAfter,
    );
    expect(balanceAfter).toBeGreaterOrEqual(balanceBefore);
    lpExpectCurveUnchanged(curveBefore, e.curve.getCurveData());

    // The principal stays locked and the pool's reserves are untouched.
    val positionAfter = lpPosition(e);
    expect(positionAfter.liquidity).toEqual(positionBefore.liquidity);
    expect(positionAfter.lockedLiquidity).toEqual(positionBefore.lockedLiquidity);
    val poolAfter = lpPool(pool);
    expect(poolAfter.reserveX).toEqual(poolBefore.reserveX);
    expect(poolAfter.reserveY).toEqual(poolBefore.reserveY);
    expect(poolAfter.liquidity).toEqual(poolBefore.liquidity);

    // The collector's existing paths credit both assets to the splitter, split like pool fees.
    e.collector.sendRetryCollectedFees(e.caller, 5, { value: ton("0.05") });
    e.collector.sendSweepCollectedTokens(e.caller, 6, lp.y, { value: ton("0.4") });
    val ledger = e.splitter.getSplitterData();
    val protocolX = lp.x * 10 / (10 + LP_CREATOR_BPS);
    val protocolY = lp.y * 10 / (10 + LP_CREATOR_BPS);
    expect(ledger.protocolTon - ledgerBefore.protocolTon).toEqual(protocolX);
    expect(ledger.creatorTon - ledgerBefore.creatorTon).toEqual(lp.x - protocolX);
    expect(ledger.protocolTokens - ledgerBefore.protocolTokens).toEqual(protocolY);
    expect(ledger.creatorTokens - ledgerBefore.creatorTokens).toEqual(lp.y - protocolY);
    expect(v2Tokens(e.minter, e.collector.address)).toEqual(0);

    // A second claim with nothing accrued changes nothing and costs the curve nothing.
    val repeatBalance = testing.getAccountBalance(e.curve.address);
    val again = e.curve.sendClaimLockedLpFees(e.caller, 7, { value: LOCKED_LP_FEE_CLAIM_VALUE });
    expect(again).toHaveSuccessfulTx<DedustWithdraw>({ from: e.curve.address, to: pool });
    expect(testing.getAccountBalance(e.curve.address)).toBeGreaterOrEqual(repeatBalance);
    lpExpectCurveUnchanged(curveBefore, e.curve.getCurveData());
    expect(lpPosition(e).lockedLiquidity).toEqual(positionBefore.lockedLiquidity);
    expect(v2Tokens(e.minter, e.collector.address)).toEqual(0);
    e.collector.sendRetryCollectedFees(e.caller, 8, { value: ton("0.05") });
    val ledgerRepeat = e.splitter.getSplitterData();
    expect(ledgerRepeat.protocolTon).toEqual(ledger.protocolTon);
    expect(ledgerRepeat.creatorTon).toEqual(ledger.creatorTon);
    expect(ledgerRepeat.protocolTokens).toEqual(ledger.protocolTokens);
    expect(ledgerRepeat.creatorTokens).toEqual(ledger.creatorTokens);
}
