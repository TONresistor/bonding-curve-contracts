import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"
import "@wrappers/BondingCurveMasterV2.gen"
import "@wrappers/BondingCurveV2.gen"
import "@wrappers/JettonMinterV2.gen"
import "@contracts/v1/bonding-config"
import "@contracts/v1/messages"
import "@contracts/v2/bonding-dedust"
import "@contracts/v2/bonding-math"
import "@contracts/v2/bonding-messages"
import "@contracts/v2/bonding-storage"
import "@contracts/v2/fee-storage"
import "@contracts/v2/wallet-messages"
import "launch-settlement.test"
import "migration"
import "options.test"
import "trading-balance.test"

// Sender, state and value guards of BondingCurve.tolk (bounce handlers are covered elsewhere).

const GUARD_SUPPLY: coins = 1000000000000000000

fun guardOptions(devBuy: coins, maxBuyBps: uint16 = 0): LaunchOptions {
    return LaunchOptions {
        supply: GUARD_SUPPLY,
        creatorFeeBps: 100,
        devBuyAmount: devBuy,
        minDevTokens: 0,
        maxBuyBps,
    };
}

struct GuardEnv {
    curve: BondingCurveV2
    master: BondingCurveMasterV2
    creator: address
    attacker: address
    buyer: address
}

fun guardMaster(owner: address): BondingCurveMasterV2 {
    val master = BondingCurveMasterV2.fromStorage({ admin: owner, nextAdmin: null, treasury: owner, totalLaunches: 0, feesBalance: 0 });
    master.deploy(owner, { value: ton("2") });
    return master;
}

/// A curve launched through the master; the launch fully settles and the curve trades.
fun guardTrading(salt: uint64, options: LaunchOptions): GuardEnv {
    val creator = testing.treasury("guard-creator").address;
    val attacker = testing.treasury("guard-attacker").address;
    val buyer = testing.treasury("guard-buyer").address;
    val master = guardMaster(testing.treasury("guard-owner").address);
    master.sendCreateLaunch(
        creator,
        1,
        beginCell().endCell(),
        salt,
        options,
        { value: options.devBuyAmount + ton("1") },
    );
    val curve = BondingCurveV2.fromAddress(master.getLaunchAddress(creator, salt, options));
    expect(curve.getState()).toEqual(CURVE_STATE_TRADING);
    return {
        curve,
        master,
        creator,
        attacker,
        buyer,
    };
}

/// Same launch, but the cursor is stopped right after the curve processed InitializeCurve,
/// so the curve is INITIALIZING with its minter set and the dev mint still in flight.
fun guardPending(
    salt: uint64,
    options: LaunchOptions,
): (GuardEnv, TxCursor) {
    val creator = testing.treasury("guard-creator").address;
    val attacker = testing.treasury("guard-attacker").address;
    val buyer = testing.treasury("guard-buyer").address;
    val master = guardMaster(testing.treasury("guard-owner").address);
    val cursor = testing.createTraceIterationCursor(
        creator,
        createMessage({
            bounce: true,
            dest: master.address,
            value: options.devBuyAmount + ton("1"),
            body: CreateLaunch {
                queryId: 1,
                metadata: beginCell().endCell(),
                salt,
                options: options.toCell(),
            },
        }),
    );
    val curve = BondingCurveV2.fromAddress(master.getLaunchAddress(creator, salt, options));
    cursor.executeTill<InitializeCurve>({ to: curve.address });
    expect(curve.getState()).toEqual(CURVE_STATE_INITIALIZING);
    return (
        {
            curve,
            master,
            creator,
            attacker,
            buyer,
        },
        cursor,
    );
}

/// A curve deployed straight from its initial storage whose "master" is an address the test
/// controls, so the test can deliver InitializeCurve itself (and withhold it).
fun guardBare(
    options: LaunchOptions,
): (BondingCurveV2, address, address) {
    val fakeMaster = testing.treasury("guard-fake-master").address;
    val creator = testing.treasury("guard-creator").address;
    val virtual = initialVirtualReserve(options);
    val remaining = virtual * options.supply / (virtual + options.graduationThreshold);
    val config: LaunchConfig = {
        master: fakeMaster,
        creator,
        salt: 1,
        curveSupply: options.supply - remaining,
        dexReserveSupply: (options.graduationThreshold - MIGRATION_FEE) * remaining /
            (virtual + options.graduationThreshold),
        graduationThreshold: options.graduationThreshold,
        options: options.toCell(),
    };
    val curve = BondingCurveV2.fromStorage({
        state: CURVE_STATE_INITIALIZING,
        jettonMinter: null,
        virtualTonReserve: virtual,
        realTonReserve: 0,
        curveJettonBalance: 0,
        feeAccrued: 0,
        migrationReserve: 0,
        config: config.toCell(),
        dropAdminPending: false,
        pendingBuyTonInNet: 0,
        progress: LaunchProgress {
            protocolTreasury: null,
            curveReceived: false,
            devReceived: false,
            devTokens: 0,
            creatorAccrued: 0,
        }.toCell(),
    });
    // ReturnExcessesBack is accepted from anyone and does nothing: it only deploys the account.
    net.send(
        creator,
        createMessage({
            bounce: false,
            dest: { workchain: BASECHAIN, stateInit: curve.stateInit! },
            value: ton("0.5"),
            body: ReturnExcessesBack { queryId: 0 },
        }),
    );
    expect(testing.isDeployed(curve.address)).toEqual(true);
    return (curve, fakeMaster, creator);
}

fun curveStorageOf(addr: address): BondingCurveStorage {
    return BondingCurveStorage.fromCell(settlementData(addr));
}

fun setCurveStorage(addr: address, s: BondingCurveStorage) {
    setSettlementData(addr, s.toCell());
}

/// Everything a rejected message must leave untouched.
struct CurveSnapshot {
    state: uint8
    virtualTonReserve: coins
    realTonReserve: coins
    curveJettonBalance: coins
    feeAccrued: coins
    migrationReserve: coins
    creatorAccrued: coins
    jettonMinter: address?
    dropAdminPending: bool
    data: cell
}

fun snapshot(curve: BondingCurveV2): CurveSnapshot {
    val d = curve.getCurveData();
    return {
        state: d.state,
        virtualTonReserve: d.virtualTonReserve,
        realTonReserve: d.realTonReserve,
        curveJettonBalance: d.curveJettonBalance,
        feeAccrued: d.feeAccrued,
        migrationReserve: d.migrationReserve,
        creatorAccrued: curve.getLaunchProgress().creatorAccrued,
        jettonMinter: d.jettonMinter,
        dropAdminPending: d.dropAdminPending,
        data: curveStorageOf(curve.address).toCell(),
    };
}

fun expectUnchanged(curve: BondingCurveV2, before: CurveSnapshot) {
    val after = snapshot(curve);
    expect(after.state).toEqual(before.state);
    expect(after.virtualTonReserve).toEqual(before.virtualTonReserve);
    expect(after.realTonReserve).toEqual(before.realTonReserve);
    expect(after.curveJettonBalance).toEqual(before.curveJettonBalance);
    expect(after.feeAccrued).toEqual(before.feeAccrued);
    expect(after.migrationReserve).toEqual(before.migrationReserve);
    expect(after.creatorAccrued).toEqual(before.creatorAccrued);
    expect(after.dropAdminPending).toEqual(before.dropAdminPending);
    expect(after.data.hash()).toEqual(before.data.hash());
}

// ---------------------------------------------------------------------------------------------
// InitializeCurve
// ---------------------------------------------------------------------------------------------

get fun `test guards: InitializeCurve needs the master, a basechain treasury and no minter yet`() {
    val (curve, master, creator) = guardBare(guardOptions(0));
    val attacker = testing.treasury("init-attacker").address;
    val minter = testing.treasury("init-minter").address;
    val treasury = testing.treasury("init-protocol").address;
    val foreignTreasury = testing.treasury("init-foreign", MASTERCHAIN).address;
    val untouched = snapshot(curve);
    expect(untouched.state).toEqual(CURVE_STATE_INITIALIZING);
    expect(untouched.jettonMinter == null).toEqual(true);

    // sender must be the master (exit 73)
    expect(
        curve.sendInitializeCurve(
            attacker,
            1,
            minter,
            null,
            treasury,
            { value: ton("1"), bounce: true },
        ),
    ).toHaveFailedTx<InitializeCurve>({ to: curve.address, exitCode: 73 });
    expectUnchanged(curve, untouched);
    // creator is not the master either
    expect(
        curve.sendInitializeCurve(
            creator,
            1,
            minter,
            null,
            treasury,
            { value: ton("1"), bounce: true },
        ),
    ).toHaveFailedTx<InitializeCurve>({ to: curve.address, exitCode: 73 });
    expectUnchanged(curve, untouched);

    // protocol treasury must live on the base workchain (exit 333)
    expect(
        curve.sendInitializeCurve(
            master,
            1,
            minter,
            null,
            foreignTreasury,
            { value: ton("1"), bounce: true },
        ),
    ).toHaveFailedTx<InitializeCurve>({ to: curve.address, exitCode: 333 });
    expectUnchanged(curve, untouched);

    // the master can initialize it
    val ok = curve.sendInitializeCurve(
        master,
        1,
        minter,
        null,
        treasury,
        { value: ton("1"), bounce: true },
    );
    expect(ok).toHaveSuccessfulTx<InitializeCurve>({ to: curve.address });
    expect(curve.getState()).toEqual(CURVE_STATE_INITIALIZING);
    expect(curve.getCurveData().jettonMinter!).toEqual(minter);
    expect(curve.getLaunchProgress().protocolTreasury!).toEqual(treasury);
    expect(curve.getLaunchSettlement().settlement!.phase).toEqual(
        LaunchSettlementPhase.WaitingMints,
    );
    expect(ok).toHaveSuccessfulTx<MintLaunchTokens>({ from: curve.address, to: minter });

    // a second initialization is refused: the minter is already set (exit 72)
    val afterInit = snapshot(curve);
    expect(
        curve.sendInitializeCurve(
            master,
            2,
            attacker,
            null,
            treasury,
            { value: ton("1"), bounce: true },
        ),
    ).toHaveFailedTx<InitializeCurve>({ to: curve.address, exitCode: 72 });
    expectUnchanged(curve, afterInit);
    expect(curve.getCurveData().jettonMinter!).toEqual(minter);
}

get fun `test guards: InitializeCurve is refused outside the INITIALIZING state even without a minter`() {
    val (curve, master, _) = guardBare(guardOptions(0));
    val minter = testing.treasury("init-state-minter").address;
    val treasury = testing.treasury("init-state-protocol").address;
    // Patch an impossible but guard-relevant storage: TRADING and no minter, so that only the
    // state check can reject the message.
    var s = curveStorageOf(curve.address);
    s.state = CURVE_STATE_TRADING;
    setCurveStorage(curve.address, s);
    expect(curve.getState()).toEqual(CURVE_STATE_TRADING);
    val before = snapshot(curve);
    expect(
        curve.sendInitializeCurve(
            master,
            1,
            minter,
            null,
            treasury,
            { value: ton("1"), bounce: true },
        ),
    ).toHaveFailedTx<InitializeCurve>({ to: curve.address, exitCode: 72 });
    expectUnchanged(curve, before);
    expect(curve.getCurveData().jettonMinter == null).toEqual(true);
}

// ---------------------------------------------------------------------------------------------
// ClaimCurveCreatorFees / FlushCreatorFees
// ---------------------------------------------------------------------------------------------

get fun `test guards: ClaimCurveCreatorFees is creator only and needs 0.05 TON`() {
    val e = guardTrading(91001, guardOptions(ton("100")));
    val accrued = e.curve.getLaunchProgress().creatorAccrued;
    expect(accrued).toEqual(ton("1"));
    val before = snapshot(e.curve);

    // not the creator (exit 73), also not the master or the buyer
    expect(
        e.curve.sendClaimCurveCreatorFees(e.attacker, 1, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<ClaimCurveCreatorFees>({ to: e.curve.address, exitCode: 73 });
    expect(
        e.curve.sendClaimCurveCreatorFees(e.master.address, 1, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<ClaimCurveCreatorFees>({ to: e.curve.address, exitCode: 73 });
    expectUnchanged(e.curve, before);

    // value just below the minimum (exit 48)
    expect(
        e.curve.sendClaimCurveCreatorFees(e.creator, 2, { value: ton("0.05") - 1, bounce: true }),
    ).toHaveFailedTx<ClaimCurveCreatorFees>({ to: e.curve.address, exitCode: 48 });
    expectUnchanged(e.curve, before);

    // exactly the minimum pays the accrued fees out to the fee manager
    val ok = e.curve.sendClaimCurveCreatorFees(e.creator, 3, { value: ton("0.05"), bounce: true });
    expect(ok).toHaveSuccessfulTx<ClaimCurveCreatorFees>({ to: e.curve.address });
    expect(ok).toHaveSuccessfulTx<CreditCurveFees>({ from: e.curve.address, to: e
            .curve
            .getFeeManagerAddress() });
    expect(e.curve.getLaunchProgress().creatorAccrued).toEqual(0);
}

get fun `test guards: ClaimCurveCreatorFees and FlushCreatorFees are refused while initializing and after cancellation`() {
    val (e, cursor) = guardPending(91002, guardOptions(ton("100")));
    val before = snapshot(e.curve);
    expect(before.creatorAccrued).toEqual(ton("1"));
    expect(
        e.curve.sendClaimCurveCreatorFees(e.creator, 1, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<ClaimCurveCreatorFees>({ to: e.curve.address, exitCode: 72 });
    expect(
        e.curve.sendFlushCreatorFees(e.attacker, 2, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<FlushCreatorFees>({ to: e.curve.address, exitCode: 72 });
    expectUnchanged(e.curve, before);
    cursor.executeAllRemaining();
    cursor.close();
    expect(e.curve.getState()).toEqual(CURVE_STATE_TRADING);

    // Only the state differs from a curve that would pay: fees are accrued and funded.
    var s = curveStorageOf(e.curve.address);
    s.state = CURVE_STATE_CANCELLED;
    setCurveStorage(e.curve.address, s);
    val cancelled = snapshot(e.curve);
    expect(cancelled.creatorAccrued).toEqual(ton("1"));
    expect(
        e.curve.sendClaimCurveCreatorFees(e.creator, 3, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<ClaimCurveCreatorFees>({ to: e.curve.address, exitCode: 72 });
    expect(
        e.curve.sendFlushCreatorFees(e.attacker, 4, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<FlushCreatorFees>({ to: e.curve.address, exitCode: 72 });
    expectUnchanged(e.curve, cancelled);
}

get fun `test guards: FlushCreatorFees needs 0.05 TON and is open to anyone`() {
    val e = guardTrading(91003, guardOptions(ton("100")));
    val before = snapshot(e.curve);
    expect(
        e.curve.sendFlushCreatorFees(e.attacker, 1, { value: ton("0.05") - 1, bounce: true }),
    ).toHaveFailedTx<FlushCreatorFees>({ to: e.curve.address, exitCode: 48 });
    expectUnchanged(e.curve, before);
    val ok = e.curve.sendFlushCreatorFees(e.attacker, 2, { value: ton("0.05"), bounce: true });
    expect(ok).toHaveSuccessfulTx<FlushCreatorFees>({ to: e.curve.address });
    expect(ok).toHaveSuccessfulTx<CreditCurveFees>({ from: e.curve.address, to: e
            .curve
            .getFeeManagerAddress() });
    expect(e.curve.getLaunchProgress().creatorAccrued).toEqual(0);
}

// ---------------------------------------------------------------------------------------------
// BuyJettons: slippage, max-buy and liquidity guards
// ---------------------------------------------------------------------------------------------

get fun `test guards: BuyJettons enforces minJettonsOut exactly and refunds a rejected buy`() {
    val e = guardTrading(91004, guardOptions(ton("100")));
    val minter = JettonMinterV2.fromAddress(e.curve.getCurveData().jettonMinter!);
    val value = ton("5.05");
    val quote = e.curve.getQuoteBuy(value - CURVE_TRANSFER_VALUE);
    expect(quote > 0).toEqual(true);
    val before = snapshot(e.curve);
    val buyerBalance = testing.getAccountBalance(e.buyer);

    val rejected = e.curve.sendBuyJettons(e.buyer, 1, quote + 1, { value, bounce: true });
    expect(rejected).toHaveFailedTx<BuyJettons>({ to: e.curve.address, exitCode: 49 });
    // the TON comes back to the buyer (bounce) and nothing moved on the curve
    expect(rejected).toHaveTx({ from: e.curve.address, to: e.buyer, bounced: true });
    expect(testing.getAccountBalance(e.buyer) > buyerBalance - ton("0.05")).toEqual(true);
    expect(v2Tokens(minter, e.buyer)).toEqual(0);
    expectUnchanged(e.curve, before);

    // minJettonsOut equal to the quote is exactly accepted and pays exactly the quote
    val accepted = e.curve.sendBuyJettons(e.buyer, 2, quote, { value, bounce: true });
    expect(accepted).toHaveSuccessfulTx<BuyJettons>({ to: e.curve.address });
    expect(v2Tokens(minter, e.buyer)).toEqual(quote);
    expect(e.curve.getCurveData().curveJettonBalance).toEqual(before.curveJettonBalance - quote);
    expect(e.curve.getCurveData().realTonReserve > before.realTonReserve).toEqual(true);
}

get fun `test guards: BuyJettons rejects a buy one token above the max-buy cap and accepts exactly the cap`() {
    // A small supply makes one token cost many nanotons, so a buy can hit the cap exactly.
    var o = guardOptions(0, 50);
    o.supply = 1000000;
    val e = guardTrading(91005, o);
    val minter = JettonMinterV2.fromAddress(e.curve.getCurveData().jettonMinter!);
    val cap = maxBuyTokens(o);
    val over = grossForTokens(e.curve, cap + 1);
    expect(e.curve.getQuoteBuy(over)).toEqual(cap + 1);
    expect(e.curve.getQuoteBuy(over - 1)).toEqual(cap);
    val before = snapshot(e.curve);

    val rejected = e
        .curve
        .sendBuyJettons(e.buyer, 1, 0, { value: over + CURVE_TRANSFER_VALUE, bounce: true });
    expect(rejected).toHaveFailedTx<BuyJettons>({ to: e.curve.address, exitCode: 49 });
    expect(rejected).toHaveTx({ from: e.curve.address, to: e.buyer, bounced: true });
    expect(v2Tokens(minter, e.buyer)).toEqual(0);
    expectUnchanged(e.curve, before);

    expect(
        e
            .curve
            .sendBuyJettons(
                e.buyer,
                2,
                cap,
                { value: over - 1 + CURVE_TRANSFER_VALUE, bounce: true },
            ),
    ).toHaveSuccessfulTx<BuyJettons>({ to: e.curve.address });
    expect(v2Tokens(minter, e.buyer)).toEqual(cap);
}

get fun `test guards: BuyJettons reports an empty inventory before it checks the slippage`() {
    val e = guardTrading(91010, guardOptions(0));
    val minter = JettonMinterV2.fromAddress(e.curve.getCurveData().jettonMinter!);
    val original = curveStorageOf(e.curve.address);
    var s = original;
    s.curveJettonBalance = 0;
    setCurveStorage(e.curve.address, s);
    val before = snapshot(e.curve);
    expect(before.curveJettonBalance).toEqual(0);
    // minJettonsOut must be positive: the slippage check (exit 49) would then reject the zero
    // output too, so exit 47 can only come from the inventory check in front of it.
    val rejected = e.curve.sendBuyJettons(e.buyer, 1, 1, { value: ton("1.05"), bounce: true });
    expect(rejected).toHaveFailedTx<BuyJettons>({ to: e.curve.address, exitCode: 47 });
    expect(rejected).toHaveTx({ from: e.curve.address, to: e.buyer, bounced: true });
    expect(v2Tokens(minter, e.buyer)).toEqual(0);
    expectUnchanged(e.curve, before);

    // the same buy goes through once the inventory is back
    setCurveStorage(e.curve.address, original);
    expect(
        e.curve.sendBuyJettons(e.buyer, 2, 1, { value: ton("1.05"), bounce: true }),
    ).toHaveSuccessfulTx<BuyJettons>({ to: e.curve.address });
    expect(v2Tokens(minter, e.buyer) > 0).toEqual(true);
}

get fun `test guards: BuyJettons rejects a buy that would leave no migration liquidity`() {
    var o = guardOptions(0);
    o.supply = 100;
    val e = guardTrading(91007, o);
    val before = snapshot(e.curve);
    // Far above the graduation threshold: the remaining jettons round the pool seed to zero.
    val huge = ton("1000000");
    testing.topUp(e.buyer, huge + ton("10"));
    val rejected = e.curve.sendBuyJettons(e.buyer, 1, 0, { value: huge, bounce: true });
    expect(rejected).toHaveFailedTx<BuyJettons>({ to: e.curve.address, exitCode: 47 });
    expect(rejected).toHaveTx({ from: e.curve.address, to: e.buyer, bounced: true });
    expectUnchanged(e.curve, before);
}

// ---------------------------------------------------------------------------------------------
// FlushFees / FlushCreatorFees: the prior balance must cover what is paid out
// ---------------------------------------------------------------------------------------------

get fun `test guards: FlushFees refuses to pay more fees than the curve balance holds`() {
    val e = guardTrading(91008, guardOptions(ton("100")));
    val before = snapshot(e.curve);
    expect(before.feeAccrued > ton("0.1")).toEqual(true);
    // Strip the curve of its TON: the tracked fee bucket is no longer backed.
    setAccountBalance(e.curve.address, ton("0.01"));
    val rejected = e.curve.sendFlushFees(e.attacker, 1, { value: ton("0.1"), bounce: true });
    expect(rejected).toHaveFailedTx<FlushFees>({ to: e.curve.address, exitCode: 47 });
    expect(rejected).toHaveTx({ from: e.curve.address, to: e.attacker, bounced: true });
    expectUnchanged(e.curve, before);
    expect(
        rejected.findTransaction<DepositProtocolFees>({ from: e.curve.address }) == null,
    ).toEqual(true);
}

get fun `test guards: FlushCreatorFees and ClaimCurveCreatorFees refuse to pay more than the balance holds`() {
    val e = guardTrading(91009, guardOptions(ton("100")));
    val before = snapshot(e.curve);
    expect(before.creatorAccrued).toEqual(ton("1"));
    setAccountBalance(e.curve.address, ton("0.01"));
    val rejected = e.curve.sendFlushCreatorFees(e.attacker, 1, { value: ton("0.1"), bounce: true });
    expect(rejected).toHaveFailedTx<FlushCreatorFees>({ to: e.curve.address, exitCode: 47 });
    expect(rejected).toHaveTx({ from: e.curve.address, to: e.attacker, bounced: true });
    expectUnchanged(e.curve, before);
    val claim = e
        .curve
        .sendClaimCurveCreatorFees(e.creator, 2, { value: ton("0.1"), bounce: true });
    expect(claim).toHaveFailedTx<ClaimCurveCreatorFees>({ to: e.curve.address, exitCode: 47 });
    expectUnchanged(e.curve, before);
}

// ---------------------------------------------------------------------------------------------
// Graduate preconditions
// ---------------------------------------------------------------------------------------------

/// A launched curve whose graduating buy executed: FROZEN, with Graduate still queued in the
/// returned cursor (never run, so the test drives every following message itself).
fun frozenEnv(salt: uint64): (GuardEnv, TxCursor) {
    testing.setNow(V2_TIME);
    loadV2Libraries();
    val e = guardTrading(salt, guardOptions(ton("100")));
    val cursor = testing.createTraceIterationCursor(
        e.buyer,
        createMessage({ bounce: true, dest: e
                .curve
                .address, value: ton("2500.05"), body: BuyJettons {
                queryId: 50,
                minJettonsOut: 0,
            } }),
    );
    cursor.executeN(1);
    expect(e.curve.getState()).toEqual(CURVE_STATE_FROZEN);
    return (e, cursor);
}

fun expectGraduateRejected(
    e: GuardEnv,
    patched: BondingCurveStorage,
    exitCode: int,
    queryId: uint64,
) {
    val original = curveStorageOf(e.curve.address);
    setCurveStorage(e.curve.address, patched);
    val before = snapshot(e.curve);
    expect(
        e.curve.sendGraduate(e.attacker, queryId, { value: ton("1"), bounce: true }),
    ).toHaveFailedTx<Graduate>({ to: e.curve.address, exitCode });
    expectUnchanged(e.curve, before);
    setCurveStorage(e.curve.address, original);
}

/// The curve moves to GRADUATING and asks the pool to initialize.
fun expectGraduateAccepted(e: GuardEnv, patched: BondingCurveStorage, queryId: uint64) {
    setCurveStorage(e.curve.address, patched);
    val cursor = testing.createTraceIterationCursor(
        e.attacker,
        createMessage({ bounce: true, dest: e.curve.address, value: ton("1"), body: Graduate {
                queryId,
            } }),
    );
    // Graduate and the DedustInit it sends; the pool's answer stays queued.
    val trace = cursor.executeN(2);
    expect(trace).toHaveSuccessfulTx<Graduate>({ to: e.curve.address });
    expect(trace).toHaveTx<DedustInit>({ from: e.curve.address, to: e.curve.getPoolAddress() });
    expect(e.curve.getState()).toEqual(CURVE_STATE_GRADUATING);
    expect(e.curve.getCurveData().realTonReserve).toEqual(patched.realTonReserve);
    cursor.close();
}

get fun `test guards: Graduate is refused unless every precondition holds`() {
    val (e, cursor) = frozenEnv(92001);
    val base = curveStorageOf(e.curve.address);
    expect(base.migrationReserve >= DEDUST_GRADUATE_GAS_BUDGET).toEqual(true);

    // only TRADING and FROZEN may graduate (exit 72): every other state is refused
    var s = base;
    s.state = CURVE_STATE_GRADUATING;
    expectGraduateRejected(e, s, 72, 1);
    s.state = CURVE_STATE_MIGRATED;
    expectGraduateRejected(e, s, 72, 2);
    s.state = CURVE_STATE_AWAITING_LIQUIDITY;
    expectGraduateRejected(e, s, 72, 3);
    s.state = CURVE_STATE_INITIALIZING;
    expectGraduateRejected(e, s, 72, 10);
    s.state = CURVE_STATE_CANCELLED;
    expectGraduateRejected(e, s, 72, 11);
    s.state = CURVE_STATE_MIGRATION_RETRY;
    expectGraduateRejected(e, s, 72, 12);

    // 1 nanoton below the graduation threshold is not enough (exit 72)
    s = base;
    s.realTonReserve = base.config.load().graduationThreshold - 1;
    expectGraduateRejected(e, s, 72, 9);

    // the graduation gas budget must be funded (exit 48), 1 nanoton short is not enough
    s = base;
    s.migrationReserve = DEDUST_GRADUATE_GAS_BUDGET - 1;
    expectGraduateRejected(e, s, 48, 4);

    // jettons must be left to migrate (exit 47)
    s = base;
    s.curveJettonBalance = 0;
    expectGraduateRejected(e, s, 47, 5);

    // the minter must be known (exit 72)
    s = base;
    s.jettonMinter = null;
    expectGraduateRejected(e, s, 72, 6);

    // after the migration fee there must be TON left to seed the pool (exit 47):
    // a low threshold so that only the reserve check can reject the message.
    var cfg = base.config.load();
    cfg.graduationThreshold = MIGRATION_FEE;
    s = base;
    s.config = cfg.toCell();
    s.realTonReserve = MIGRATION_FEE;
    expectGraduateRejected(e, s, 47, 7);

    // exactly the budget is accepted, from FROZEN as well as from TRADING at the threshold
    s = base;
    s.migrationReserve = DEDUST_GRADUATE_GAS_BUDGET;
    expect(s.state).toEqual(CURVE_STATE_FROZEN);
    expectGraduateAccepted(e, s, 8);
    s.state = CURVE_STATE_TRADING;
    s.realTonReserve = base.config.load().graduationThreshold;
    expectGraduateAccepted(e, s, 13);
    cursor.close();
}

// ---------------------------------------------------------------------------------------------
// Messages that must come from the DeDust pool
// ---------------------------------------------------------------------------------------------

fun poolInit(
    pool: address,
    curve: BondingCurveV2,
    status: MigrationPoolStatus,
    liquidity: coins,
    queryId: uint64,
    reserveX: coins = 0,
    reserveY: coins = 0,
): SendResultList {
    return net.send(
        pool,
        createMessage({ bounce: false, dest: curve.address, value: ton("0.05"), body: TakeMigrationPoolState {
                queryId,
                status,
                depositActive: false,
                swapActive: true,
                liquidity,
                reserveX,
                reserveY,
                rest: createEmptySlice(),
            } }),
    );
}

/// FROZEN curve advanced through its own Graduate: GRADUATING with DedustInit still queued.
fun graduatingEnv(salt: uint64): (GuardEnv, TxCursor) {
    val (e, cursor) = frozenEnv(salt);
    cursor.executeTill<Graduate>({ to: e.curve.address });
    expect(e.curve.getState()).toEqual(CURVE_STATE_GRADUATING);
    return (e, cursor);
}

get fun `test guards: InitPoolResultMessage only counts from the pool and freezes the curve on a bad result`() {
    val (e, cursor) = graduatingEnv(92002);
    val pool = e.curve.getPoolAddress();
    val before = snapshot(e.curve);

    // not the pool (exit 73), whatever the result says
    expect(
        e
            .curve
            .sendInitPoolResultMessage(
                e.attacker,
                1,
                5,
                null,
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveFailedTx<InitPoolResultMessage>({ to: e.curve.address, exitCode: 73 });
    expect(
        e
            .curve
            .sendInitPoolResultMessage(e.creator, 1, 0, null, { value: ton("0.05"), bounce: true }),
    ).toHaveFailedTx<InitPoolResultMessage>({ to: e.curve.address, exitCode: 73 });
    expectUnchanged(e.curve, before);

    // a bad result from the pool freezes the curve and the new state is stored
    val frozen = e
        .curve
        .sendInitPoolResultMessage(
            pool,
            2,
            5,
            null,
            { value: ton("0.05"), bounce: true },
        );
    expect(frozen).toHaveSuccessfulTx<InitPoolResultMessage>({ to: e.curve.address });
    expect(e.curve.getState()).toEqual(CURVE_STATE_FROZEN);
    expect(curveStorageOf(e.curve.address).state).toEqual(CURVE_STATE_FROZEN);
    expect(
        frozen.findTransaction<ProvideMigrationPoolState>({ from: e.curve.address }) == null,
    ).toEqual(true);
    expect(e.curve.getCurveData().realTonReserve).toEqual(before.realTonReserve);
    cursor.close();
}

get fun `test guards: InitPoolResultMessage with exit 0 or 20 keeps the curve graduating and asks for the pool state`() {
    val (e, cursor) = graduatingEnv(92003);
    val pool = e.curve.getPoolAddress();
    val before = snapshot(e.curve);
    var code = 0;
    repeat (2) {
        // Stop before the pool, not deployed here, bounces the state request.
        val reply = testing.createTraceIterationCursor(
            pool,
            createMessage({ bounce: false, dest: e
                    .curve
                    .address, value: ton("0.05"), body: InitPoolResultMessage {
                    queryId: 3,
                    exitCode: code,
                    customPayload: null,
                } }),
        );
        val trace = reply.executeN(2);
        expect(trace).toHaveSuccessfulTx<InitPoolResultMessage>({ to: e.curve.address });
        expect(trace).toHaveTx<ProvideMigrationPoolState>({ from: e.curve.address, to: pool });
        expect(curveStorageOf(e.curve.address).state).toEqual(CURVE_STATE_GRADUATING);
        expectUnchanged(e.curve, before);
        reply.close();
        code = 20;
    }
    cursor.close();
}

get fun `test guards: TakeMigrationPoolState is only honoured from the pool`() {
    val (e, cursor) = graduatingEnv(92004);
    val before = snapshot(e.curve);

    // a forged "initialized" report from anybody else is ignored without effect
    val forged = poolInit(e.attacker, e.curve, MigrationPoolInitialized {}, 0, 1);
    expect(forged).toHaveSuccessfulTx<TakeMigrationPoolState>({ to: e.curve.address });
    expectUnchanged(e.curve, before);
    expect(forged.findTransaction({ from: e.curve.address }) == null).toEqual(true);
    // a forged "uninitialized" report must not freeze the curve either
    val forgedFreeze = poolInit(e.attacker, e.curve, MigrationPoolUninitialized {}, 0, 2);
    expect(forgedFreeze).toHaveSuccessfulTx<TakeMigrationPoolState>({ to: e.curve.address });
    expectUnchanged(e.curve, before);

    cursor.close();
}

get fun `test guards: TakeMigrationPoolState refuses a non-empty pool or a zero seed and freezes on an uninitialized pool`() {
    val (e, cursor) = graduatingEnv(92009);
    val pool = e.curve.getPoolAddress();
    val before = snapshot(e.curve);

    // an Initialized pool that already holds liquidity or either reserve is refused (exit 72)
    expect(
        poolInit(pool, e.curve, MigrationPoolInitialized {}, 1, 1),
    ).toHaveFailedTx<TakeMigrationPoolState>({ to: e.curve.address, exitCode: 72 });
    expectUnchanged(e.curve, before);
    expect(
        poolInit(
            pool,
            e.curve,
            MigrationPoolInitialized {},
            0,
            2,
            1,
            0,
        ),
    ).toHaveFailedTx<TakeMigrationPoolState>({ to: e.curve.address, exitCode: 72 });
    expectUnchanged(e.curve, before);
    expect(
        poolInit(
            pool,
            e.curve,
            MigrationPoolInitialized {},
            0,
            3,
            0,
            1,
        ),
    ).toHaveFailedTx<TakeMigrationPoolState>({ to: e.curve.address, exitCode: 72 });
    expectUnchanged(e.curve, before);

    // a pool seed that rounds to zero jettons is refused (exit 47)
    var s = curveStorageOf(e.curve.address);
    val original = s;
    s.curveJettonBalance = 1;
    setCurveStorage(e.curve.address, s);
    val tiny = snapshot(e.curve);
    expect(
        poolInit(pool, e.curve, MigrationPoolInitialized {}, 0, 4),
    ).toHaveFailedTx<TakeMigrationPoolState>({ to: e.curve.address, exitCode: 47 });
    expectUnchanged(e.curve, tiny);
    setCurveStorage(e.curve.address, original);

    // an uninitialized pool report from the pool freezes the curve, and that is stored
    val frozen = poolInit(pool, e.curve, MigrationPoolUninitialized {}, 0, 5);
    expect(frozen).toHaveSuccessfulTx<TakeMigrationPoolState>({ to: e.curve.address });
    expect(e.curve.getState()).toEqual(CURVE_STATE_FROZEN);
    expect(curveStorageOf(e.curve.address).state).toEqual(CURVE_STATE_FROZEN);
    expect(e.curve.getCurveData().realTonReserve).toEqual(before.realTonReserve);
    cursor.close();
}

fun awaitingEnv(salt: uint64): (GuardEnv, TxCursor, address) {
    val (e, cursor) = frozenEnv(salt);
    val pool = e.curve.getPoolAddress();
    cursor.executeTill<TakeMigrationPoolState>({ from: pool, to: e.curve.address });
    expect(e.curve.getState()).toEqual(CURVE_STATE_AWAITING_LIQUIDITY);
    return (e, cursor, calcMigrationPosition(pool, e.curve.address));
}

get fun `test guards: a late bad InitPoolResultMessage does not freeze a curve that awaits liquidity`() {
    val (e, cursor, _) = awaitingEnv(92010);
    val before = snapshot(e.curve);
    val late = e
        .curve
        .sendInitPoolResultMessage(
            e.curve.getPoolAddress(),
            1,
            5,
            null,
            { value: ton("0.05"), bounce: true },
        );
    expect(late).toHaveSuccessfulTx<InitPoolResultMessage>({ to: e.curve.address });
    expect(late.findTransaction({ from: e.curve.address }) == null).toEqual(true);
    expect(e.curve.getState()).toEqual(CURVE_STATE_AWAITING_LIQUIDITY);
    expectUnchanged(e.curve, before);
    cursor.close();
}

get fun `test guards: DepositNotification only confirms the migration from the position`() {
    val (e, cursor, position) = awaitingEnv(92005);
    val m = e.curve.getMigrationData()!;
    val liquidity = migrationMinimumLiquidity(m.tonAmount, m.jettonAmount);
    val before = snapshot(e.curve);

    // not the pool position (exit 74)
    expect(
        e
            .curve
            .sendDepositNotification(
                e.attacker,
                1,
                liquidity,
                liquidity,
                null,
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveFailedTx<DepositNotification>({ to: e.curve.address, exitCode: 74 });
    expect(
        e
            .curve
            .sendDepositNotification(
                e.creator,
                1,
                liquidity,
                liquidity,
                null,
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveFailedTx<DepositNotification>({ to: e.curve.address, exitCode: 74 });
    expectUnchanged(e.curve, before);

    // the sender is checked just the same while a retry is due
    val awaiting = curveStorageOf(e.curve.address);
    var retry = awaiting;
    retry.state = CURVE_STATE_MIGRATION_RETRY;
    setCurveStorage(e.curve.address, retry);
    val retrying = snapshot(e.curve);
    expect(
        e
            .curve
            .sendDepositNotification(
                e.attacker,
                3,
                liquidity,
                liquidity,
                null,
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveFailedTx<DepositNotification>({ to: e.curve.address, exitCode: 74 });
    expectUnchanged(e.curve, retrying);
    setCurveStorage(e.curve.address, awaiting);

    // the position confirms: locked liquidity at the minimum closes the migration
    val ok = e
        .curve
        .sendDepositNotification(
            position,
            2,
            liquidity,
            liquidity,
            null,
            { value: ton("0.05"), bounce: false },
        );
    expect(ok).toHaveSuccessfulTx<DepositNotification>({ to: e.curve.address });
    expect(ok).toHaveTx<DepositProtocolFees>({ from: e.curve.address, value: MIGRATION_FEE });
    expect(e.curve.getState()).toEqual(CURVE_STATE_MIGRATED);
    expect(curveStorageOf(e.curve.address).state).toEqual(CURVE_STATE_MIGRATED);
    expect(e.curve.getCurveData().realTonReserve).toEqual(0);
    cursor.close();
}

get fun `test guards: TakePositionState only confirms the migration from the position`() {
    val (e, cursor, position) = awaitingEnv(92006);
    val m = e.curve.getMigrationData()!;
    val liquidity = migrationMinimumLiquidity(m.tonAmount, m.jettonAmount);
    val before = snapshot(e.curve);
    expect(
        e
            .curve
            .sendTakePositionState(
                e.attacker,
                1,
                liquidity,
                liquidity,
                createEmptySlice(),
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveFailedTx<TakePositionState>({ to: e.curve.address, exitCode: 74 });
    expectUnchanged(e.curve, before);

    // the sender is checked just the same while a retry is due
    val awaiting = curveStorageOf(e.curve.address);
    var retry = awaiting;
    retry.state = CURVE_STATE_MIGRATION_RETRY;
    setCurveStorage(e.curve.address, retry);
    val retrying = snapshot(e.curve);
    expect(
        e
            .curve
            .sendTakePositionState(
                e.attacker,
                3,
                liquidity,
                liquidity,
                createEmptySlice(),
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveFailedTx<TakePositionState>({ to: e.curve.address, exitCode: 74 });
    expectUnchanged(e.curve, retrying);
    setCurveStorage(e.curve.address, awaiting);

    val ok = e
        .curve
        .sendTakePositionState(
            position,
            2,
            liquidity,
            liquidity,
            createEmptySlice(),
            { value: ton("0.05"), bounce: false },
        );
    expect(ok).toHaveSuccessfulTx<TakePositionState>({ to: e.curve.address });
    expect(e.curve.getState()).toEqual(CURVE_STATE_MIGRATED);
    expect(curveStorageOf(e.curve.address).state).toEqual(CURVE_STATE_MIGRATED);
    cursor.close();
}

get fun `test guards: DepositNotification and TakePositionState are ignored outside the migration states`() {
    val e = guardTrading(92007, guardOptions(ton("100")));
    val pool = e.curve.getPoolAddress();
    val position = calcMigrationPosition(pool, e.curve.address);
    val before = snapshot(e.curve);
    // Even a wrong sender is dropped silently when no migration is running.
    expect(
        e
            .curve
            .sendDepositNotification(
                e.attacker,
                1,
                1000,
                1000,
                null,
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveSuccessfulTx<DepositNotification>({ to: e.curve.address });
    expect(
        e
            .curve
            .sendTakePositionState(
                e.attacker,
                1,
                1000,
                1000,
                createEmptySlice(),
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveSuccessfulTx<TakePositionState>({ to: e.curve.address });
    expectUnchanged(e.curve, before);
    expect(
        e
            .curve
            .sendDepositNotification(
                position,
                2,
                1000,
                1000,
                null,
                { value: ton("0.05"), bounce: true },
            ),
    ).toHaveSuccessfulTx<DepositNotification>({ to: e.curve.address });
    expectUnchanged(e.curve, before);
}

get fun `test guards: RequestWalletAddress is answered only for the pool itself`() {
    val e = guardTrading(92008, guardOptions(ton("100")));
    val pool = e.curve.getPoolAddress();
    val before = snapshot(e.curve);
    // wrong sender (exit 73)
    expect(
        e
            .curve
            .sendRequestWalletAddress(
                e.attacker,
                1,
                pool,
                false,
                { value: ton("0.1"), bounce: true },
            ),
    ).toHaveFailedTx<RequestWalletAddress>({ to: e.curve.address, exitCode: 73 });
    // the pool asking about somebody else's wallet (exit 73)
    expect(
        e
            .curve
            .sendRequestWalletAddress(
                pool,
                1,
                e.attacker,
                false,
                { value: ton("0.1"), bounce: true },
            ),
    ).toHaveFailedTx<RequestWalletAddress>({ to: e.curve.address, exitCode: 73 });
    expectUnchanged(e.curve, before);
    // the pool asking about itself gets the answer
    val ok = e
        .curve
        .sendRequestWalletAddress(pool, 2, pool, false, { value: ton("0.1"), bounce: false });
    expect(ok).toHaveSuccessfulTx<RequestWalletAddress>({ to: e.curve.address });
    expect(ok).toHaveTx<ResponseWalletAddress>({ from: e.curve.address, to: pool });
    expectUnchanged(e.curve, before);
}

// ---------------------------------------------------------------------------------------------
// Launch settlement: finalization needs the graduation gas
// ---------------------------------------------------------------------------------------------

get fun `test guards: FinalizeLaunch refuses a graduating launch whose migration reserve is below the kick`() {
    val (curve, _, creator) = guardBare(guardOptions(0));
    var s = curveStorageOf(curve.address);
    s.jettonMinter = testing.treasury("guard-finalize-minter").address;
    var progress = s.progress.load();
    progress.protocolTreasury = testing.treasury("guard-finalize-protocol").address;
    s.progress = progress.toCell();
    s.settlement = LaunchSettlement {
        queryId: 5,
        preExistingBalance: 0,
        phase: LaunchSettlementPhase.Finalizing,
    }.toCell();
    s.realTonReserve = ton("2000");
    s.curveJettonBalance = 1000000;
    s.migrationReserve = DEDUST_GRADUATE_GAS_BUDGET - 1;
    setCurveStorage(curve.address, s);
    setAccountBalance(curve.address, ton("3000"));
    val before = snapshot(curve);

    // sender must be the curve itself
    expect(
        curve.sendFinalizeLaunch(creator, 5, { value: ton("0.1"), bounce: true }),
    ).toHaveFailedTx<FinalizeLaunch>({ to: curve.address, exitCode: 73 });
    expectUnchanged(curve, before);

    // 1 nanoton short of the graduation kick (exit 48); without a bounce, so that the curve's
    // own FinalizeLaunch bounce handler does not touch the settlement afterwards
    expect(
        curve.sendFinalizeLaunch(curve.address, 5, { value: ton("0.1"), bounce: false }),
    ).toHaveFailedTx<FinalizeLaunch>({ to: curve.address, exitCode: 48 });
    expectUnchanged(curve, before);
    expect(curve.getLaunchSettlement().settlement!.phase).toEqual(LaunchSettlementPhase.Finalizing);

    // exactly the kick is enough: the curve freezes and queues its own Graduate
    s.migrationReserve = DEDUST_GRADUATE_GAS_BUDGET;
    setCurveStorage(curve.address, s);
    val ok = curve.sendFinalizeLaunch(curve.address, 5, { value: ton("0.1"), bounce: false });
    expect(ok).toHaveSuccessfulTx<FinalizeLaunch>({ to: curve.address });
    expect(
        ok,
    ).toHaveTx<Graduate>({ from: curve.address, to: curve.address, value: DEDUST_GRADUATE_GAS_BUDGET });
    expect(curve.getState()).toEqual(CURVE_STATE_FROZEN);
    expect(curve.getLaunchSettlement().settlement!.phase).toEqual(LaunchSettlementPhase.Complete);
}
