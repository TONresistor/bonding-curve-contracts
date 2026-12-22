import "@acton/emulation/config"
import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"
import "@acton/types/big_array"
import "@acton/types/message"
import "@acton/types/transaction"
import "@wrappers/BondingCurveMasterV2.gen"
import "@contracts/v1/messages"
import "@contracts/v2/bonding-messages"
import "@contracts/v2/bonding-storage"
import "@contracts/v2/wallet-messages"
import "events.test"
import "launch-settlement.test"

const GUARD_LAUNCH_FEE: coins = ton("0.2")
const GUARD_STORAGE_RESERVE: coins = ton("0.05")

// Values of MasterStorage.launches.
const GUARD_PENDING: int = 0
const GUARD_CONFIRMED: int = 1
const GUARD_CANCELLED: int = 2

fun guardMaster(
    admin: address,
    treasury: address,
    feesBalance: coins,
    value: coins = ton("2"),
): BondingCurveMasterV2 {
    val master = BondingCurveMasterV2.fromStorage({
        admin,
        nextAdmin: null,
        treasury,
        totalLaunches: 0,
        feesBalance,
    });
    // These tests share actors, so drop any account left at this address.
    testing.setShardAccount(master.address, null);
    master.deploy(admin, { value });
    return master;
}

// Runs only the CreateLaunch transaction on the master: the launch is registered
// as pending and the InitializeCurve message is left undelivered in the cursor.
fun guardPendingLaunch(master: BondingCurveMasterV2, creator: address): (TxCursor, address) {
    val curve = master.getLaunchAddress(creator, 7, eventOptions(0));
    testing.setShardAccount(curve, null);
    val cursor = eventLaunch(master, creator, eventOptions(0));
    expect(cursor.executeN(1)).toHaveSuccessfulTx<CreateLaunch>({ to: master.address });
    expect(guardLaunchState(master, curve)).toEqual(GUARD_PENDING);
    expect(master.getMasterData().totalLaunches).toEqual(1);
    return (cursor, curve);
}

// Reads the launch record straight from storage, -1 when there is none.
fun guardLaunchState(master: BondingCurveMasterV2, curve: address): int {
    val storage = MasterStorage.fromCell(settlementData(master.address));
    val (_, key) = curve.getWorkchainAndHash();
    val launch = storage.launches.get(key);
    return launch.isFound ? launch.loadValue() : -1;
}

// Compares the whole contract data, so the launches map is covered as well.
fun guardUnchanged(master: BondingCurveMasterV2, before: cell) {
    expect(settlementData(master.address).hash()).toEqual(before.hash());
}

// Delivers the pending InitializeCurve while gas is too expensive for the curve,
// then lets the master process the resulting bounce at normal prices.
fun guardBounceInitialization(
    cursor: TxCursor,
    master: BondingCurveMasterV2,
    curve: address,
): SendResultList {
    val original = testing.getConfig();
    var expensive = original;
    var prices = expensive.getGasPrices(BASECHAIN);
    var other = prices.other;
    other.gasPrice *= 100000;
    prices.other = other;
    expensive.setGasPrices(prices, BASECHAIN);
    testing.setConfig(expensive);
    val failed = cursor.executeTill<InitializeCurve>({ to: curve });
    testing.setConfig(original);
    expect(failed).toHaveTx<InitializeCurve>({ to: curve, aborted: true });
    val rest = cursor.executeAllRemaining();
    cursor.close();
    expect(rest).toHaveTx({ from: curve, to: master.address, bounced: true, success: true });
    return rest;
}

fun guardRollbackEvent(txs: SendResultList, master: BondingCurveMasterV2): LaunchRolledBackEvent? {
    val event = txs.findTopicEvent<LaunchRolledBackEvent>({
        from: master.address,
        to: eventTopic(TOPIC_LAUNCH_ROLLED_BACK),
    });
    return event == null ? null : event.loadBody();
}

get fun `test master guards: only the admin can nominate a new admin`() {
    val admin = testing.treasury("mg-admin").address;
    val other = testing.treasury("mg-other").address;
    val master = guardMaster(admin, admin, 0);
    val before = settlementData(master.address);
    expect(
        master.sendChangeMasterAdmin(other, 1, other, { value: ton("0.1") }),
    ).toHaveFailedTx<ChangeMasterAdmin>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
    expect(
        master.sendChangeMasterAdmin(admin, 2, other, { value: ton("0.1") }),
    ).toHaveSuccessfulTx<ChangeMasterAdmin>({ to: master.address });
    expect(master.getMasterData().nextAdmin).toEqual(other);
    expect(master.getMasterData().admin).toEqual(admin);
}

get fun `test master guards: only the admin can change the treasury`() {
    val admin = testing.treasury("mg-admin").address;
    val other = testing.treasury("mg-other").address;
    val master = guardMaster(admin, admin, 0);
    // Being nominated does not grant admin rights yet.
    master.sendChangeMasterAdmin(admin, 1, other, { value: ton("0.1") });
    val before = settlementData(master.address);
    expect(
        master.sendChangeTreasury(other, 2, other, { value: ton("0.1") }),
    ).toHaveFailedTx<ChangeTreasury>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
    expect(
        master.sendChangeTreasury(admin, 3, other, { value: ton("0.1") }),
    ).toHaveSuccessfulTx<ChangeTreasury>({ to: master.address });
    expect(master.getMasterData().treasury).toEqual(other);
}

get fun `test master guards: only the admin can withdraw protocol fees`() {
    val admin = testing.treasury("mg-admin").address;
    val other = testing.treasury("mg-other").address;
    val master = guardMaster(admin, admin, ton("1"));
    val before = settlementData(master.address);
    val trace = master.sendWithdrawProtocolFees(other, 1, ton("0.5"), { value: ton("0.1") });
    expect(trace).toHaveFailedTx<WithdrawProtocolFees>({ to: master.address, exitCode: 73 });
    expect(trace).toNotHaveTx<TreasuryPayout>({ from: master.address });
    guardUnchanged(master, before);
}

get fun `test master guards: only the admin can reinitialize a curve`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, _) = guardPendingLaunch(master, creator);
    val before = settlementData(master.address);
    val trace = master.sendReinitializeCurve(
        creator,
        1,
        creator,
        7,
        beginCell().endCell(),
        eventOptions(0),
        { value: ton("1") },
    );
    expect(trace).toHaveFailedTx<ReinitializeCurve>({ to: master.address, exitCode: 73 });
    expect(trace).toNotHaveTx<InitializeCurve>({ from: master.address });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: admin rights cannot be claimed without a nomination`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, 0);
    val before = settlementData(master.address);
    expect(
        master.sendClaimMasterAdmin(admin, 1, { value: ton("0.1") }),
    ).toHaveFailedTx<ClaimMasterAdmin>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
}

get fun `test master guards: only the nominee can claim admin rights`() {
    val admin = testing.treasury("mg-admin").address;
    val nominee = testing.treasury("mg-nominee").address;
    val other = testing.treasury("mg-other").address;
    val master = guardMaster(admin, admin, 0);
    master.sendChangeMasterAdmin(admin, 1, nominee, { value: ton("0.1") });
    val before = settlementData(master.address);
    expect(
        master.sendClaimMasterAdmin(other, 2, { value: ton("0.1") }),
    ).toHaveFailedTx<ClaimMasterAdmin>({ to: master.address, exitCode: 73 });
    expect(
        master.sendClaimMasterAdmin(admin, 3, { value: ton("0.1") }),
    ).toHaveFailedTx<ClaimMasterAdmin>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
}

get fun `test master guards: a claim replaces the old admin and consumes the nomination`() {
    val admin = testing.treasury("mg-admin").address;
    val nominee = testing.treasury("mg-nominee").address;
    val master = guardMaster(admin, admin, 0);
    master.sendChangeMasterAdmin(admin, 1, nominee, { value: ton("0.1") });
    expect(
        master.sendClaimMasterAdmin(nominee, 2, { value: ton("0.1") }),
    ).toHaveSuccessfulTx<ClaimMasterAdmin>({ to: master.address });
    expect(master.getMasterData().admin).toEqual(nominee);
    expect(master.getMasterData().nextAdmin).toEqual(null);
    val before = settlementData(master.address);
    expect(
        master.sendClaimMasterAdmin(nominee, 3, { value: ton("0.1") }),
    ).toHaveFailedTx<ClaimMasterAdmin>({ to: master.address, exitCode: 73 });
    expect(
        master.sendChangeTreasury(admin, 4, nominee, { value: ton("0.1") }),
    ).toHaveFailedTx<ChangeTreasury>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
}

get fun `test master guards: the treasury must be on the basechain`() {
    val admin = testing.treasury("mg-admin").address;
    val foreign = testing.treasury("mg-foreign", -1).address;
    val master = guardMaster(admin, admin, 0);
    val before = settlementData(master.address);
    expect(
        master.sendChangeTreasury(admin, 1, foreign, { value: ton("0.1") }),
    ).toHaveFailedTx<ChangeTreasury>({ to: master.address, exitCode: 333 });
    guardUnchanged(master, before);
}

get fun `test master guards: a zero fee withdrawal is rejected`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, ton("1"));
    val before = settlementData(master.address);
    val trace = master.sendWithdrawProtocolFees(admin, 1, 0, { value: ton("0.1") });
    expect(trace).toHaveFailedTx<WithdrawProtocolFees>({ to: master.address, exitCode: 49 });
    expect(trace).toNotHaveTx<TreasuryPayout>({ from: master.address });
    guardUnchanged(master, before);
}

get fun `test master guards: a withdrawal cannot exceed the recorded fees`() {
    val admin = testing.treasury("mg-admin").address;
    val treasury = testing.treasury("mg-treasury").address;
    val master = guardMaster(admin, treasury, ton("1"));
    val before = settlementData(master.address);
    val trace = master.sendWithdrawProtocolFees(admin, 1, ton("1") + 1, { value: ton("0.1") });
    expect(trace).toHaveFailedTx<WithdrawProtocolFees>({ to: master.address, exitCode: 47 });
    expect(trace).toNotHaveTx<TreasuryPayout>({ from: master.address });
    guardUnchanged(master, before);
    expect(
        master.sendWithdrawProtocolFees(admin, 2, ton("1"), { value: ton("0.1") }),
    ).toHaveSuccessfulTx<TreasuryPayout>({ from: master.address, to: treasury, value: ton("1") });
    expect(master.getMasterData().feesBalance).toEqual(0);
}

get fun `test master guards: a withdrawal cannot spend the storage reserve`() {
    val admin = testing.treasury("mg-admin").address;
    val treasury = testing.treasury("mg-treasury").address;
    val master = guardMaster(admin, treasury, ton("100"));
    val before = settlementData(master.address);
    // The guard compares against the balance that includes the incoming value.
    val limit = testing.getAccountBalance(master.address) + ton("0.1") - GUARD_STORAGE_RESERVE;
    val trace = master.sendWithdrawProtocolFees(admin, 1, limit + 1, { value: ton("0.1") });
    expect(trace).toHaveFailedTx<WithdrawProtocolFees>({ to: master.address, exitCode: 48 });
    expect(trace).toNotHaveTx<TreasuryPayout>({ from: master.address });
    guardUnchanged(master, before);
    expect(
        master.sendWithdrawProtocolFees(admin, 2, limit, { value: ton("0.1") }),
    ).toHaveSuccessfulTx<TreasuryPayout>({ from: master.address, to: treasury, value: limit });
    expect(master.getMasterData().feesBalance).toEqual(ton("100") - limit);
}

get fun `test master guards: a bounced treasury payout restores the recorded fees`() {
    val admin = testing.treasury("mg-admin").address;
    // No account exists at this address, so the payout bounces.
    val missing = address("0:1111111111111111111111111111111111111111111111111111111111111111");
    val master = guardMaster(admin, missing, ton("3"));
    val before = settlementData(master.address);
    val trace = master.sendWithdrawProtocolFees(admin, 1, ton("1"), { value: ton("0.1") });
    expect(trace).toHaveSuccessfulTx<WithdrawProtocolFees>({ to: master.address });
    expect(trace).toHaveTx<TreasuryPayout>({ from: master.address, to: missing, aborted: true });
    expect(trace).toHaveTx({ from: missing, to: master.address, bounced: true, success: true });
    expect(master.getMasterData().feesBalance).toEqual(ton("3"));
    guardUnchanged(master, before);
}

get fun `test master guards: fee deposits only count from the matching curve`() {
    val admin = testing.treasury("mg-admin").address;
    val other = testing.treasury("mg-other").address;
    val master = guardMaster(admin, admin, ton("1"));
    val o = eventOptions(0);
    val before = settlementData(master.address);
    expect(
        master.sendDepositProtocolFees(
            other,
            1,
            ton("0.1"),
            admin,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveFailedTx<DepositProtocolFees>({ to: master.address, exitCode: 74 });
    // The curve of another launch is not accepted either.
    expect(
        master.sendDepositProtocolFees(
            master.getLaunchAddress(admin, 8, o),
            2,
            ton("0.1"),
            admin,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveFailedTx<DepositProtocolFees>({ to: master.address, exitCode: 74 });
    guardUnchanged(master, before);
}

get fun `test master guards: a fee deposit must carry the amount it declares`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, ton("1"));
    val o = eventOptions(0);
    val curve = master.getLaunchAddress(admin, 7, o);
    val before = settlementData(master.address);
    expect(
        master.sendDepositProtocolFees(
            curve,
            1,
            ton("0.5") + 1,
            admin,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveFailedTx<DepositProtocolFees>({ to: master.address, exitCode: 47 });
    guardUnchanged(master, before);
    expect(
        master.sendDepositProtocolFees(
            curve,
            2,
            ton("0.5"),
            admin,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveSuccessfulTx<DepositProtocolFees>({ to: master.address });
    expect(master.getMasterData().feesBalance).toEqual(ton("1.5"));
}

get fun `test master guards: only the launch curve can confirm it`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    val before = settlementData(master.address);
    expect(
        master.sendConfirmLaunch(
            creator,
            1,
            creator,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveFailedTx<ConfirmLaunch>({ to: master.address, exitCode: 73 });
    // The right curve cannot confirm under another launch identity.
    expect(
        master.sendConfirmLaunch(
            curve,
            2,
            creator,
            8,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveFailedTx<ConfirmLaunch>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: a repeated confirmation books the launch fee once`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    expect(
        master.sendConfirmLaunch(
            curve,
            1,
            creator,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveTx<LaunchConfirmed>({ from: master.address, to: curve });
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CONFIRMED);
    expect(master.getMasterData().feesBalance).toEqual(GUARD_LAUNCH_FEE);
    val before = settlementData(master.address);
    // The curve may have missed the first reply, so it is acknowledged again.
    val again = master.sendConfirmLaunch(
        curve,
        2,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(again).toHaveSuccessfulTx<ConfirmLaunch>({ to: master.address });
    expect(again).toHaveTx<LaunchConfirmed>({ from: master.address, to: curve });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: confirming an unknown launch is ignored`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, 0);
    val o = eventOptions(0);
    val curve = master.getLaunchAddress(admin, 7, o);
    val before = settlementData(master.address);
    val trace = master.sendConfirmLaunch(
        curve,
        1,
        admin,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(trace).toHaveSuccessfulTx<ConfirmLaunch>({ to: master.address });
    expect(trace).toNotHaveTx<LaunchConfirmed>({ from: master.address });
    guardUnchanged(master, before);
}

get fun `test master guards: a cancelled launch cannot be confirmed`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    master.sendCancelLaunchFees(
        curve,
        1,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CANCELLED);
    val before = settlementData(master.address);
    val trace = master.sendConfirmLaunch(
        curve,
        2,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(trace).toHaveSuccessfulTx<ConfirmLaunch>({ to: master.address });
    expect(trace).toNotHaveTx<LaunchConfirmed>({ from: master.address });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: only the launch curve can cancel its fee`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    val before = settlementData(master.address);
    val trace = master.sendCancelLaunchFees(
        creator,
        1,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(trace).toHaveFailedTx<CancelLaunchFees>({ to: master.address, exitCode: 73 });
    expect(trace).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    // The right curve cannot cancel under another launch identity.
    expect(
        master.sendCancelLaunchFees(
            curve,
            2,
            creator,
            8,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveFailedTx<CancelLaunchFees>({ to: master.address, exitCode: 73 });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: a confirmed launch cannot be cancelled`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    master.sendConfirmLaunch(
        curve,
        1,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CONFIRMED);
    val before = settlementData(master.address);
    val trace = master.sendCancelLaunchFees(
        curve,
        2,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(trace).toHaveSuccessfulTx<CancelLaunchFees>({ to: master.address });
    expect(trace).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: a repeated cancellation refunds the launch fee once`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    expect(
        master.sendCancelLaunchFees(
            curve,
            1,
            creator,
            7,
            o,
            { value: ton("0.5") },
        ),
    ).toHaveSuccessfulTx<ReturnExcessesBack>({ from: master.address, to: creator, value: GUARD_LAUNCH_FEE });
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CANCELLED);
    expect(master.getMasterData().totalLaunches).toEqual(0);
    val before = settlementData(master.address);
    val again = master.sendCancelLaunchFees(
        curve,
        2,
        creator,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(again).toHaveSuccessfulTx<CancelLaunchFees>({ to: master.address });
    expect(again).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: cancelling an unknown launch is ignored`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, 0);
    val o = eventOptions(0);
    val curve = master.getLaunchAddress(admin, 7, o);
    val before = settlementData(master.address);
    val trace = master.sendCancelLaunchFees(
        curve,
        1,
        admin,
        7,
        o,
        { value: ton("0.5") },
    );
    expect(trace).toHaveSuccessfulTx<CancelLaunchFees>({ to: master.address });
    expect(trace).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    guardUnchanged(master, before);
}

get fun `test master guards: reinitialization rejects a treasury outside the basechain`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val foreign = testing.treasury("mg-foreign", -1).address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, _) = guardPendingLaunch(master, creator);
    // CreateLaunch and ChangeTreasury both refuse such a treasury, so a pending
    // launch with one exists only when it is written into storage.
    var storage = MasterStorage.fromCell(settlementData(master.address));
    storage.treasury = foreign;
    setSettlementData(master.address, storage.toCell());
    val before = settlementData(master.address);
    val trace = master.sendReinitializeCurve(
        admin,
        1,
        creator,
        7,
        beginCell().endCell(),
        eventOptions(0),
        { value: ton("1") },
    );
    expect(trace).toHaveFailedTx<ReinitializeCurve>({ to: master.address, exitCode: 333 });
    expect(trace).toNotHaveTx<InitializeCurve>({ from: master.address });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: reinitialization needs more than half a TON`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val o = eventOptions(0);
    val metadata = beginCell().endCell();
    val before = settlementData(master.address);
    val trace = master.sendReinitializeCurve(
        admin,
        1,
        creator,
        7,
        metadata,
        o,
        { value: ton("0.5") },
    );
    expect(trace).toHaveFailedTx<ReinitializeCurve>({ to: master.address, exitCode: 48 });
    expect(trace).toNotHaveTx<InitializeCurve>({ from: master.address });
    guardUnchanged(master, before);
    expect(
        master.sendReinitializeCurve(
            admin,
            2,
            creator,
            7,
            metadata,
            o,
            { value: ton("0.5") + 1 },
        ),
    ).toHaveTx<InitializeCurve>({ from: master.address, to: curve });
    cursor.close();
}

get fun `test master guards: an unknown launch cannot be reinitialized`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, 0);
    val before = settlementData(master.address);
    val trace = master.sendReinitializeCurve(
        admin,
        1,
        admin,
        7,
        beginCell().endCell(),
        eventOptions(0),
        { value: ton("1") },
    );
    expect(trace).toHaveFailedTx<ReinitializeCurve>({ to: master.address, exitCode: 72 });
    expect(trace).toNotHaveTx<InitializeCurve>({ from: master.address });
    guardUnchanged(master, before);
}

get fun `test master guards: a settled launch cannot be reinitialized`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val o = eventOptions(0);
    val metadata = beginCell().endCell();
    var confirmed = true;
    repeat (2) {
        val master = guardMaster(admin, admin, 0);
        val (cursor, curve) = guardPendingLaunch(master, creator);
        if (confirmed) {
            master.sendConfirmLaunch(
                curve,
                1,
                creator,
                7,
                o,
                { value: ton("0.5") },
            );
        } else {
            master.sendCancelLaunchFees(
                curve,
                1,
                creator,
                7,
                o,
                { value: ton("0.5") },
            );
        }
        expect(
            guardLaunchState(master, curve),
        ).toEqual(confirmed ? GUARD_CONFIRMED : GUARD_CANCELLED);
        val before = settlementData(master.address);
        val trace = master.sendReinitializeCurve(
            admin,
            2,
            creator,
            7,
            metadata,
            o,
            { value: ton("1") },
        );
        expect(trace).toHaveFailedTx<ReinitializeCurve>({ to: master.address, exitCode: 72 });
        expect(trace).toNotHaveTx<InitializeCurve>({ from: master.address });
        guardUnchanged(master, before);
        cursor.close();
        confirmed = false;
    }
}

get fun `test master guards: a bounced reinitialization leaves the launch pending`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val before = settlementData(master.address);
    // The curve is not deployed yet, so the message bounces without a refund address.
    val trace = master.sendReinitializeCurve(
        admin,
        1,
        creator,
        7,
        beginCell().endCell(),
        eventOptions(0),
        { value: ton("1") },
    );
    expect(trace).toHaveTx<InitializeCurve>({ from: master.address, to: curve, aborted: true });
    expect(trace).toHaveTx({ from: curve, to: master.address, bounced: true, success: true });
    expect(trace).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    guardUnchanged(master, before);
    cursor.close();
}

get fun `test master guards: a bounced initialization cancels the launch and refunds the creator`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, ton("1"));
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val rest = guardBounceInitialization(cursor, master, curve);
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CANCELLED);
    expect(master.getMasterData().totalLaunches).toEqual(0);
    expect(master.getMasterData().feesBalance).toEqual(ton("1"));
    val event = guardRollbackEvent(rest, master)!;
    expect(event.refundTo).toEqual(creator);
    expect(event.curveAddress).toEqual(curve);
    expect(event.refundSent).toEqual(true);
    // The creator gets back the value left in the bounce plus the launch fee.
    val bounce = rest.findTransaction({ from: curve, to: master.address, bounced: true });
    expect(bounce != null).toEqual(true);
    val bounceMessage = bounce!.loadInMsg<RemainingBitsAndRefs>();
    assert (bounceMessage.info is TlbInternalMessage) throw 1000;
    expect(event.refundAmount).toEqual(bounceMessage.info.value.grams + GUARD_LAUNCH_FEE);
    expect(
        rest,
    ).toHaveSuccessfulTx<ReturnExcessesBack>({ from: master.address, to: creator, value: event.refundAmount });
}

get fun `test master guards: a bounced initialization cannot undo a confirmed launch`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    master.sendConfirmLaunch(
        curve,
        1,
        creator,
        7,
        eventOptions(0),
        { value: ton("0.5") },
    );
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CONFIRMED);
    val before = settlementData(master.address);
    val rest = guardBounceInitialization(cursor, master, curve);
    expect(rest).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    expect(guardRollbackEvent(rest, master) == null).toEqual(true);
    guardUnchanged(master, before);
}

get fun `test master guards: a bounced initialization cannot refund a cancelled launch again`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    master.sendCancelLaunchFees(
        curve,
        1,
        creator,
        7,
        eventOptions(0),
        { value: ton("0.5") },
    );
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CANCELLED);
    val before = settlementData(master.address);
    val rest = guardBounceInitialization(cursor, master, curve);
    expect(rest).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    expect(guardRollbackEvent(rest, master) == null).toEqual(true);
    guardUnchanged(master, before);
}

get fun `test master guards: a bounced initialization of an unknown launch is ignored`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    // CreateLaunch always records the launch first, so drop the record by hand.
    var storage = MasterStorage.fromCell(settlementData(master.address));
    storage.launches = [];
    setSettlementData(master.address, storage.toCell());
    val before = settlementData(master.address);
    val rest = guardBounceInitialization(cursor, master, curve);
    expect(rest).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    expect(guardRollbackEvent(rest, master) == null).toEqual(true);
    guardUnchanged(master, before);
}

get fun `test master guards: a rollback keeps the refund when it would spend the storage reserve`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    // Without the refund the master holds less than its 0.05 TON reserve.
    val master = guardMaster(admin, admin, 0, ton("0.04"));
    val (cursor, curve) = guardPendingLaunch(master, creator);
    val rest = guardBounceInitialization(cursor, master, curve);
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CANCELLED);
    expect(master.getMasterData().totalLaunches).toEqual(0);
    expect(rest).toNotHaveTx<ReturnExcessesBack>({ from: master.address });
    val event = guardRollbackEvent(rest, master)!;
    expect(event.refundSent).toEqual(false);
    expect(event.refundAmount).toEqual(0);
    expect(testing.getAccountBalance(master.address) > GUARD_LAUNCH_FEE).toEqual(true);
}

get fun `test master guards: a rollback does not underflow the launch counter`() {
    val admin = testing.treasury("mg-admin").address;
    val creator = testing.treasury("mg-creator").address;
    val master = guardMaster(admin, admin, 0);
    val (cursor, curve) = guardPendingLaunch(master, creator);
    // The counter includes every pending launch, so zero it by hand.
    var storage = MasterStorage.fromCell(settlementData(master.address));
    storage.totalLaunches = 0;
    setSettlementData(master.address, storage.toCell());
    val rest = guardBounceInitialization(cursor, master, curve);
    expect(guardLaunchState(master, curve)).toEqual(GUARD_CANCELLED);
    expect(master.getMasterData().totalLaunches).toEqual(0);
    expect(rest).toHaveSuccessfulTx<ReturnExcessesBack>({ from: master.address, to: creator });
}

get fun `test master guards: an unknown message is accepted without effect`() {
    val admin = testing.treasury("mg-admin").address;
    val master = guardMaster(admin, admin, ton("1"));
    val before = settlementData(master.address);
    val trace = master.sendAny(
        admin,
        beginCell().storeUint(0xdeadbeef, 32).storeUint(1, 64).endCell(),
        { value: ton("0.1") },
    );
    expect(trace).toHaveSuccessfulTx({ from: admin, to: master.address });
    expect(trace.size()).toEqual(1);
    guardUnchanged(master, before);
}
