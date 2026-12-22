// Bounce handling of the V2 curve (onBouncedMessage), one test per sender, state or id guard,
// plus the zero-token sell, the admin-drop retry of FlushFees and the unknown-opcode rejection.
//
// Bounces are injected with a chosen sender and the on-chain body format: 0xFFFFFFFF followed by
// at most the first 256 bits of the original body. Where a state cannot be reached together with
// the condition under test, one storage field is changed directly ("Fault injection").
import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"
import "@acton/types/message"
import "@acton/types/transaction"
import "@wrappers/BondingCurveMasterV2.gen"
import "@wrappers/BondingCurveV2.gen"
import "@wrappers/JettonMinterV2.gen"
import "@contracts/v1/messages"
import "@contracts/v2/bonding-dedust"
import "@contracts/v2/bonding-messages"
import "@contracts/v2/bonding-storage"
import "@contracts/v2/fee-storage"
import "@contracts/v2/wallet-messages"
import "activation.test"
import "launch-settlement.test"

// ---------------------------------------------------------------------------------------------
// Helpers.

fun bounceFrom<T>(curve: address, from: address, value: coins, original: T): SendResultList {
    val full = original.toCell().beginParse();
    return net.send(
        from,
        createMessage({
            bounce: false,
            dest: curve,
            value,
            body: beginCell()
                .storeUint(0xFFFFFFFF, 32)
                .storeSlice(full.getFirstBits(min(256, full.remainingBitsCount())))
                .endCell(),
        }).bounced(),
    );
}

/// The bounce was processed without error and changed nothing in the curve's data.
fun expectIgnored(trace: SendResultList, curve: address, before: cell) {
    expect(trace).toHaveSuccessfulTx({ to: curve, bounced: true });
    expect(settlementData(curve).hash()).toEqual(before.hash());
}

/// The curve threw exactly [code] on the bounce and its data is unchanged.
fun expectRejected(trace: SendResultList, curve: address, before: cell, code: int32) {
    expect(trace).toHaveFailedTx({ to: curve, bounced: true, exitCode: code });
    expect(settlementData(curve).hash()).toEqual(before.hash());
}

struct PendingCurve {
    curve: BondingCurveV2
    master: address
    minter: address
    creator: address
    attacker: address
    queryId: uint64
}

/// A real launch with a dev buy, stopped with the messages of [phase] still in flight.
fun launchAt(phase: LaunchSettlementPhase): PendingCurve {
    val (master, creator, attacker) = settlementMaster();
    val request = settlementRequest(ton("100"));
    val curve = BondingCurveV2.fromAddress(
        master.getLaunchAddress(creator, request.salt, request.options.load()),
    );
    val cursor = settlementCursor(
        master,
        creator,
        request,
        master.getCreateLaunchQuote(creator, request).minimumCreateValue,
    );
    cursor.executeTill<InitializeCurve>({ to: curve.address });
    if (phase == LaunchSettlementPhase.WaitingServices) {
        cursor.executeTill<ConfirmLaunch>({ to: master.address });
    }
    if (phase == LaunchSettlementPhase.Finalizing) {
        cursor.executeTill<MinterAdminDropped>({ to: curve.address });
    }
    cursor.close();
    expect(curve.getState()).toEqual(CURVE_STATE_INITIALIZING);
    expect(curve.getLaunchSettlement().settlement!.phase).toEqual(phase);
    return {
        curve,
        master: master.address,
        minter: curve.getCurveData().jettonMinter!,
        creator,
        attacker,
        queryId: request.queryId,
    };
}

/// Fault injection: overwrite the curve state and nothing else.
fun injectState(curve: address, state: uint8) {
    var storage = BondingCurveStorage.fromCell(settlementData(curve));
    storage.state = state;
    setSettlementData(curve, storage.toCell());
}

/// Fault injection: a curve without a settlement record.
fun injectNoSettlement(curve: address) {
    var storage = BondingCurveStorage.fromCell(settlementData(curve));
    storage.settlement = null;
    setSettlementData(curve, storage.toCell());
}

/// Fault injection: a curve that has no minter yet.
fun injectNoMinter(curve: address) {
    var storage = BondingCurveStorage.fromCell(settlementData(curve));
    storage.jettonMinter = null;
    setSettlementData(curve, storage.toCell());
}

/// Fault injection: overwrite the settlement record and nothing else.
fun injectSettlement(curve: address, settlement: LaunchSettlement) {
    var storage = BondingCurveStorage.fromCell(settlementData(curve));
    storage.settlement = settlement.toCell();
    setSettlementData(curve, storage.toCell());
}

fun expectCancelled(p: PendingCurve, trace: SendResultList) {
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    val data = p.curve.getCurveData();
    expect(data.state).toEqual(CURVE_STATE_CANCELLED);
    expect(data.realTonReserve).toEqual(0);
    expect(data.feeAccrued).toEqual(0);
    expect(data.migrationReserve).toEqual(0);
    expect(p.curve.getLaunchProgress().creatorAccrued).toEqual(0);
    expect(p.curve.getLaunchSettlement().settlement!.phase).toEqual(
        LaunchSettlementPhase.Cancelled,
    );
    expect(trace).toHaveTx<CancelLaunchFees>({ from: p.curve.address, to: p.master });
    val (count, amount) = settlementRefunds(trace, p.curve.address, p.creator);
    expect(count).toEqual(1);
    expect(amount > ton("99")).toEqual(true);
}

/// Creator-requested recovery whose probes stay in flight. Returns the recovery id.
fun startRecovery(p: PendingCurve, mask: uint5): uint64 {
    val cursor = testing.createTraceIterationCursor(
        p.creator,
        createMessage({ bounce: true, dest: p
                .curve
                .address, value: ton("0.5"), body: RetryLaunchSettlement { queryId: 60 } }),
    );
    cursor.executeN(1);
    cursor.close();
    val settlement = p.curve.getLaunchSettlement().settlement!;
    expect(settlement.recoveryPending).toEqual(mask);
    return settlement.recoveryId;
}

/// Graduate accepted: state GRADUATING, InitPool and the pool-state request still in flight.
fun graduatingEnv(salt: uint64): Env {
    val e = setupEnv(salt);
    val cursor = testing.createTraceIterationCursor(e.buyer, graduatingBuy(e.curve));
    cursor.executeN(2);
    cursor.close();
    expect(e.curve.getState()).toEqual(CURVE_STATE_GRADUATING);
    return e;
}

/// Both migration legs queued but not delivered: state AWAITING_LIQUIDITY.
fun awaitingEnv(salt: uint64): Env {
    val e = setupEnv(salt);
    val cursor = testing.createTraceIterationCursor(e.buyer, graduatingBuy(e.curve));
    cursor.executeTill<TakeMigrationPoolState>({ from: e.curve.getPoolAddress(), to: e
            .curve
            .address });
    cursor.close();
    expect(e.curve.getState()).toEqual(CURVE_STATE_AWAITING_LIQUIDITY);
    return e;
}

fun trackedLeg(e: Env, id: uint64, amount: coins): AskToTransferTracked {
    return {
        queryId: id,
        jettonAmount: amount,
        transferRecipient: e.curve.getPoolAddress(),
        sendExcessesTo: null,
        customPayload: null,
        forwardTonAmount: 0,
        forwardPayload: beginCell().storeUint(0, 1).toSlice(),
    };
}

fun nativeLeg(id: uint64, amount: coins): DedustPayNative {
    return {
        queryId: id,
        amount,
        paymentPayload: buildDepositPayload(1, 1),
        payoutConfig: beginCell().endCell(),
    };
}

fun confirmBody(p: PendingCurve, id: uint64): ConfirmLaunch {
    return {
        queryId: id,
        creator: p.creator,
        salt: 49,
        options: p.curve.getLaunchOptions().toCell(),
    };
}

fun mintBody(p: PendingCurve): MintNewJettons {
    return {
        queryId: 1,
        mintRecipient: p.curve.address,
        tonAmount: ton("0.2"),
        internalTransferMsg: InternalTransferStep {
            queryId: 1,
            jettonAmount: 1000,
            transferInitiator: p.curve.address,
            sendExcessesTo: p.curve.address,
            forwardTonAmount: 0,
            forwardPayload: beginCell().storeUint(0, 1).toSlice(),
        }.toCell(),
    };
}

fun curveMintBody(): MintCurveWallet {
    return {
        queryId: 1,
        jettonAmount: 1000,
        tonAmount: ton("0.2"),
    };
}

fun launchMintBody(p: PendingCurve): MintLaunchTokens {
    return {
        queryId: 1,
        jettonAmount: 1000,
        mintRecipient: p.curve.address,
    };
}

// ---------------------------------------------------------------------------------------------
// onInternalMessage: unknown opcode, zero-token sell, admin-drop retry.

get fun `test curve guards: unknown opcode is rejected`() {
    val e = setupEnv(7100);
    val before = settlementData(e.curve.address);
    val trace = net.send(
        e.attacker,
        createMessage({
            bounce: true,
            dest: e.curve.address,
            value: ton("0.1"),
            body: beginCell().storeUint(0x12345678, 32).storeUint(1, 64).endCell(),
        }),
    );
    expect(trace).toHaveFailedTx({ from: e.attacker, to: e.curve.address, exitCode: 65535 });
    expect(settlementData(e.curve.address).hash()).toEqual(before.hash());
}

get fun `test curve guards: zero-token sell returns the TON without a jetton refund`() {
    val e = setupEnv(7101);
    val before = settlementData(e.curve.address);
    val balance = testing.getAccountBalance(e.curve.address);
    val wallet = e.minter.getWalletAddress(e.curve.address);
    val trace = net.send(
        wallet,
        createMessage({ bounce: false, dest: e
                .curve
                .address, value: ton("0.3"), body: TransferNotificationForRecipient {
                queryId: 77,
                jettonAmount: 0,
                transferInitiator: e.attacker,
                forwardPayload: beginCell().storeUint(0, 1).toSlice(),
            } }),
    );
    expect(
        trace,
    ).toHaveSuccessfulTx<TransferNotificationForRecipient>({ from: wallet, to: e.curve.address });
    expect(
        trace,
    ).toHaveSuccessfulTx<ReturnExcessesBack>({ from: e.curve.address, to: e.attacker });
    expect(trace).toNotHaveTx<AskToTransfer>({ from: e.curve.address });
    expect(settlementData(e.curve.address).hash()).toEqual(before.hash());
    expect(testing.getAccountBalance(e.curve.address)).toEqual(balance);
}

get fun `test curve guards: fee flush retries the admin drop only while it is pending`() {
    val e = setupEnv(7102);
    val idle = e.curve.sendFlushFees(e.attacker, 81, { value: ton("0.2") });
    expect(idle).toHaveSuccessfulTx<FlushFees>({ to: e.curve.address });
    expect(idle).toNotHaveTx<DropMinterAdmin>({ to: e.minter.address });

    // Fault injection: a trading curve whose admin drop was never acknowledged.
    var storage = BondingCurveStorage.fromCell(settlementData(e.curve.address));
    storage.dropAdminPending = true;
    setSettlementData(e.curve.address, storage.toCell());
    val retry = e.curve.sendFlushFees(e.attacker, 82, { value: ton("0.2") });
    expect(retry).toHaveSuccessfulTx<FlushFees>({ to: e.curve.address });
    expect(
        retry,
    ).toHaveTx<DropMinterAdmin>({ from: e.curve.address, to: e
            .minter
            .address, value: ton("0.05") });
    val drop = retry.findTransaction<DropMinterAdmin>({ from: e.curve.address, to: e
            .minter
            .address });
    expect(drop!.loadInMsg<DropMinterAdmin>().loadBody().queryId).toEqual(82);
}

// ---------------------------------------------------------------------------------------------
// AskToTransfer: restores the jettons only.

get fun `test curve bounce AskToTransfer: restores only the jetton balance`() {
    val e = setupEnv(7110);
    var expected = BondingCurveStorage.fromCell(settlementData(e.curve.address));
    val trace = bounceFrom(
        e.curve.address,
        e.minter.getWalletAddress(e.curve.address),
        ton("0.1"),
        AskToTransfer {
            queryId: 5,
            jettonAmount: 12345,
            transferRecipient: e.buyer,
            sendExcessesTo: null,
            customPayload: null,
            forwardTonAmount: 0,
            forwardPayload: beginCell().storeUint(0, 1).toSlice(),
        },
    );
    expect(trace).toHaveSuccessfulTx({ to: e.curve.address, bounced: true });
    expected.curveJettonBalance += 12345;
    expect(settlementData(e.curve.address).hash()).toEqual(expected.toCell().hash());
}

// ---------------------------------------------------------------------------------------------
// AskToTransferTracked: the migration jetton leg.

get fun `test curve bounce AskToTransferTracked: foreign sender is rejected`() {
    val e = awaitingEnv(7120);
    val m = e.curve.getMigrationData()!;
    val before = settlementData(e.curve.address);
    expectRejected(
        bounceFrom(
            e.curve.address,
            e.attacker,
            ton("0.1"),
            trackedLeg(e, m.jettonQueryId, m.jettonAmount),
        ),
        e.curve.address,
        before,
        74,
    );
}

get fun `test curve bounce AskToTransferTracked: ignored while the curve has no minter`() {
    val e = setupEnv(7121);
    val wallet = e.minter.getWalletAddress(e.curve.address);
    val body = trackedLeg(e, 1, 1000);
    injectNoMinter(e.curve.address);
    val before = settlementData(e.curve.address);
    expectIgnored(
        bounceFrom(e.curve.address, wallet, ton("0.1"), body),
        e.curve.address,
        before,
    );
}

get fun `test curve bounce AskToTransferTracked: wallet bounce restores the jetton leg once`() {
    val e = awaitingEnv(7122);
    val m = e.curve.getMigrationData()!;
    val wallet = e.minter.getWalletAddress(e.curve.address);
    val before = settlementData(e.curve.address);
    val curve = e.curve.address;

    // Another query id or amount does not identify the leg.
    expectIgnored(
        bounceFrom(curve, wallet, ton("0.1"), trackedLeg(e, m.jettonQueryId + 1, m.jettonAmount)),
        curve,
        before,
    );
    expectIgnored(
        bounceFrom(curve, wallet, ton("0.1"), trackedLeg(e, m.jettonQueryId, m.jettonAmount - 1)),
        curve,
        before,
    );

    val body = trackedLeg(e, m.jettonQueryId, m.jettonAmount);
    expect(
        bounceFrom(curve, wallet, ton("0.1"), body),
    ).toHaveSuccessfulTx({ to: curve, bounced: true });
    var expected = BondingCurveStorage.fromCell(before);
    var leg = m;
    leg.jettonRetry = true;
    expected.migration = leg.toCell();
    expected.curveJettonBalance += m.jettonAmount;
    expected.state = CURVE_STATE_MIGRATION_RETRY;
    val restored = settlementData(curve);
    expect(restored.hash()).toEqual(expected.toCell().hash());

    // A replay must not credit the jettons twice.
    expectIgnored(bounceFrom(curve, wallet, ton("0.1"), body), curve, restored);
}

get fun `test curve bounce AskToTransferTracked: ignored outside the migration deposit states`() {
    val e = awaitingEnv(7123);
    val m = e.curve.getMigrationData()!;
    // Fault injection: a frozen curve that still has its migration record.
    injectState(e.curve.address, CURVE_STATE_FROZEN);
    val before = settlementData(e.curve.address);
    expectIgnored(
        bounceFrom(
            e.curve.address,
            e.minter.getWalletAddress(e.curve.address),
            ton("0.1"),
            trackedLeg(e, m.jettonQueryId, m.jettonAmount),
        ),
        e.curve.address,
        before,
    );
}

// ---------------------------------------------------------------------------------------------
// MintNewJettons and MintCurveWallet: a bounced mint cancels the launch.
// The curve currently never sends MintCurveWallet, so that handler is defensive and its bounces
// here are synthetic.

get fun `test curve bounce MintNewJettons: foreign sender cannot cancel the launch`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.attacker, ton("0.1"), mintBody(p)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintNewJettons: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.1"), mintBody(p)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintNewJettons: ignored while the curve has no minter`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    injectNoMinter(p.curve.address);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.1"), mintBody(p)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintNewJettons: minter bounce cancels the launch`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    expectCancelled(p, bounceFrom(p.curve.address, p.minter, ton("0.1"), mintBody(p)));
}

get fun `test curve bounce MintCurveWallet: foreign sender cannot cancel the launch`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.attacker, ton("0.1"), curveMintBody()),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintCurveWallet: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.1"), curveMintBody()),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintCurveWallet: ignored while the curve has no minter`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    injectNoMinter(p.curve.address);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.1"), curveMintBody()),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintCurveWallet: minter bounce cancels the launch`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    expectCancelled(p, bounceFrom(p.curve.address, p.minter, ton("0.1"), curveMintBody()));
}

// ---------------------------------------------------------------------------------------------
// DepositProtocolFees and CreditCurveFees: returned fees are credited again.

get fun `test curve bounce DepositProtocolFees: credits the smaller of amount and returned value`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    val start = p.curve.getCurveData().feeAccrued;
    val body = DepositProtocolFees {
        queryId: 1,
        amount: ton("2"),
        creator: p.creator,
        salt: 49,
        options: p.curve.getLaunchOptions().toCell(),
    };
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    bounceFrom(p.curve.address, p.master, ton("0.7"), body);
    expect(p.curve.getCurveData().feeAccrued).toEqual(start + ton("0.7"));
    bounceFrom(p.curve.address, p.master, ton("3"), body);
    expect(p.curve.getCurveData().feeAccrued).toEqual(start + ton("2.7"));
    expected.feeAccrued += ton("2.7");
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
}

get fun `test curve bounce CreditCurveFees: foreign sender is rejected`() {
    val e = setupEnv(7130);
    val before = settlementData(e.curve.address);
    expectRejected(
        bounceFrom(
            e.curve.address,
            e.attacker,
            ton("0.5"),
            CreditCurveFees {
                queryId: 1,
                amount: ton("0.4"),
            },
        ),
        e.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce CreditCurveFees: fee manager bounce restores the creator fees`() {
    val e = setupEnv(7131);
    var expected = BondingCurveStorage.fromCell(settlementData(e.curve.address));
    var progress = expected.progress.load();
    progress.creatorAccrued += ton("0.4");
    expected.progress = progress.toCell();
    val trace = bounceFrom(
        e.curve.address,
        e.curve.getFeeManagerAddress(),
        ton("0.5"),
        CreditCurveFees {
            queryId: 1,
            amount: ton("0.4"),
        },
    );
    expect(trace).toHaveSuccessfulTx({ to: e.curve.address, bounced: true });
    expect(settlementData(e.curve.address).hash()).toEqual(expected.toCell().hash());
}

// ---------------------------------------------------------------------------------------------
// DropMinterAdmin: reopens the admin-drop request.

get fun `test curve bounce DropMinterAdmin: foreign sender is rejected`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    expect(p.curve.getLaunchSettlement().settlement!.dropInFlight).toEqual(true);
    val before = settlementData(p.curve.address);
    expectRejected(
        bounceFrom(p.curve.address, p.attacker, ton("0.05"), DropMinterAdmin { queryId: 3 }),
        p.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce DropMinterAdmin: another query id is ignored`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    expect(p.curve.getLaunchSettlement().settlement!.dropInFlight).toEqual(true);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.05"), DropMinterAdmin { queryId: 4 }),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce DropMinterAdmin: another settlement phase is ignored`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    var settlement = p.curve.getLaunchSettlement().settlement!;
    expect(settlement.dropInFlight).toEqual(true);
    settlement.phase = LaunchSettlementPhase.Ready;
    injectSettlement(p.curve.address, settlement);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.05"), DropMinterAdmin { queryId: 3 }),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce DropMinterAdmin: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.05"), DropMinterAdmin { queryId: 3 }),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce DropMinterAdmin: ignored without a settlement record`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    injectNoSettlement(p.curve.address);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.05"), DropMinterAdmin { queryId: 3 }),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce DropMinterAdmin: minter bounce clears only the in-flight flag`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var settlement = expected.settlement!.load();
    expect(settlement.dropInFlight).toEqual(true);
    settlement.dropInFlight = false;
    expected.settlement = settlement.toCell();
    val trace = bounceFrom(p.curve.address, p.minter, ton("0.05"), DropMinterAdmin { queryId: 3 });
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
}

// ---------------------------------------------------------------------------------------------
// ConfirmLaunch: reopens the factory confirmation request.

get fun `test curve bounce ConfirmLaunch: foreign sender is rejected`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    expect(p.curve.getLaunchSettlement().settlement!.confirmInFlight).toEqual(true);
    val before = settlementData(p.curve.address);
    expectRejected(
        bounceFrom(p.curve.address, p.attacker, ton("0.05"), confirmBody(p, p.queryId)),
        p.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce ConfirmLaunch: another query id is ignored`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    expect(p.curve.getLaunchSettlement().settlement!.confirmInFlight).toEqual(true);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.master, ton("0.05"), confirmBody(p, p.queryId + 1)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ConfirmLaunch: another settlement phase is ignored`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    var settlement = p.curve.getLaunchSettlement().settlement!;
    expect(settlement.confirmInFlight).toEqual(true);
    settlement.phase = LaunchSettlementPhase.Ready;
    injectSettlement(p.curve.address, settlement);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.master, ton("0.05"), confirmBody(p, p.queryId)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ConfirmLaunch: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.master, ton("0.05"), confirmBody(p, p.queryId)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ConfirmLaunch: ignored without a settlement record`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    injectNoSettlement(p.curve.address);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.master, ton("0.05"), confirmBody(p, p.queryId)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ConfirmLaunch: master bounce clears only the in-flight flag`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var settlement = expected.settlement!.load();
    expect(settlement.confirmInFlight).toEqual(true);
    settlement.confirmInFlight = false;
    expected.settlement = settlement.toCell();
    val trace = bounceFrom(p.curve.address, p.master, ton("0.05"), confirmBody(p, p.queryId));
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
}

// ---------------------------------------------------------------------------------------------
// FinalizeLaunch: returns the settlement to Ready.

get fun `test curve bounce FinalizeLaunch: foreign sender is rejected`() {
    val p = launchAt(LaunchSettlementPhase.Finalizing);
    val before = settlementData(p.curve.address);
    expectRejected(
        bounceFrom(p.curve.address, p.attacker, ton("0.05"), FinalizeLaunch { queryId: p.queryId }),
        p.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce FinalizeLaunch: another query id is ignored`() {
    val p = launchAt(LaunchSettlementPhase.Finalizing);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.curve.address,
            ton("0.05"),
            FinalizeLaunch { queryId: p.queryId + 1 },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce FinalizeLaunch: another settlement phase is ignored`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.curve.address,
            ton("0.05"),
            FinalizeLaunch { queryId: p.queryId },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce FinalizeLaunch: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.Finalizing);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.curve.address,
            ton("0.05"),
            FinalizeLaunch { queryId: p.queryId },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce FinalizeLaunch: ignored without a settlement record`() {
    val p = launchAt(LaunchSettlementPhase.Finalizing);
    injectNoSettlement(p.curve.address);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.curve.address,
            ton("0.05"),
            FinalizeLaunch { queryId: p.queryId },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce FinalizeLaunch: own bounce returns the settlement to Ready`() {
    val p = launchAt(LaunchSettlementPhase.Finalizing);
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var settlement = expected.settlement!.load();
    settlement.phase = LaunchSettlementPhase.Ready;
    expected.settlement = settlement.toCell();
    val trace = bounceFrom(
        p.curve.address,
        p.curve.address,
        ton("0.05"),
        FinalizeLaunch { queryId: p.queryId },
    );
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
}

// ---------------------------------------------------------------------------------------------
// ProbeLaunchSettlement: an undeliverable recovery probe. Legs: 0 curve wallet, 1 creator wallet,
// 2 master, 3 minter, 4 the curve itself. In WaitingServices legs 2 and 3 are pending (mask 12).

get fun `test curve bounce ProbeLaunchSettlement: foreign sender is rejected`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    val before = settlementData(p.curve.address);
    expectRejected(
        bounceFrom(
            p.curve.address,
            p.attacker,
            ton("0.05"),
            ProbeLaunchSettlement {
                queryId: id,
                leg: 2,
            },
        ),
        p.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce ProbeLaunchSettlement: unknown leg is rejected`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    val before = settlementData(p.curve.address);
    expectRejected(
        bounceFrom(
            p.curve.address,
            p.master,
            ton("0.05"),
            ProbeLaunchSettlement {
                queryId: id,
                leg: 5,
            },
        ),
        p.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce ProbeLaunchSettlement: stale recovery id is ignored`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.master,
            ton("0.05"),
            ProbeLaunchSettlement {
                queryId: id - 1,
                leg: 2,
            },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ProbeLaunchSettlement: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.master,
            ton("0.05"),
            ProbeLaunchSettlement {
                queryId: id,
                leg: 2,
            },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ProbeLaunchSettlement: ignored without a settlement record`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    injectNoSettlement(p.curve.address);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(
            p.curve.address,
            p.master,
            ton("0.05"),
            ProbeLaunchSettlement {
                queryId: id,
                leg: 2,
            },
        ),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce ProbeLaunchSettlement: service bounce clears only its own leg`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var settlement = expected.settlement!.load();
    settlement.recoveryPending = 8;
    expected.settlement = settlement.toCell();
    val trace = bounceFrom(
        p.curve.address,
        p.master,
        ton("0.05"),
        ProbeLaunchSettlement {
            queryId: id,
            leg: 2,
        },
    );
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(trace).toNotHaveTx<ResolveLaunchMint>({ from: p.curve.address });
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
}

get fun `test curve bounce ProbeLaunchSettlement: last cleared leg resumes the launch`() {
    val p = launchAt(LaunchSettlementPhase.WaitingServices);
    val id = startRecovery(p, 12);
    // Fault injection: both services are already confirmed and only leg 3 is still pending.
    var storage = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var settlement = storage.settlement!.load();
    settlement.factoryConfirmed = true;
    settlement.recoveryPending = 8;
    storage.settlement = settlement.toCell();
    storage.dropAdminPending = false;
    setSettlementData(p.curve.address, storage.toCell());
    val trace = bounceFrom(
        p.curve.address,
        p.minter,
        ton("0.05"),
        ProbeLaunchSettlement {
            queryId: id,
            leg: 3,
        },
    );
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(trace).toHaveSuccessfulTx<FinalizeLaunch>({ to: p.curve.address });
    expect(p.curve.getLaunchSettlement().settlement!.recoveryPending).toEqual(0);
    expect(p.curve.getState()).toEqual(CURVE_STATE_TRADING);
}

get fun `test curve bounce ProbeLaunchSettlement: finalize leg bounce clears its own leg`() {
    val p = launchAt(LaunchSettlementPhase.Finalizing);
    val id = startRecovery(p, 16);
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var settlement = expected.settlement!.load();
    settlement.recoveryPending = 0;
    expected.settlement = settlement.toCell();
    val trace = bounceFrom(
        p.curve.address,
        p.curve.address,
        ton("0.05"),
        ProbeLaunchSettlement {
            queryId: id,
            leg: 4,
        },
    );
    expect(trace).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
}

/// A bounced probe of wallet leg [leg] (owner [owner]) marks the mint as resolving and asks the
/// minter to resolve that same leg, and changes nothing else.
fun expectWalletLegResolves(p: PendingCurve, leg: uint3, owner: address) {
    val id = startRecovery(p, (1 << leg) as uint5);
    // Fault injection: the minter reported delivery, so only the wallet probe is outstanding.
    var settlement = p.curve.getLaunchSettlement().settlement!;
    settlement.mintResolving = 0;
    injectSettlement(p.curve.address, settlement);
    var expected = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    settlement.mintResolving = (1 << leg) as uint2;
    expected.settlement = settlement.toCell();
    val wallet = JettonMinterV2.fromAddress(p.minter).getWalletAddress(owner);
    val cursor = testing.createTraceIterationCursor(
        wallet,
        createMessage({
            bounce: false,
            dest: p.curve.address,
            value: ton("0.05"),
            body: beginCell()
                .storeUint(0xFFFFFFFF, 32)
                .storeSlice(
                    ProbeLaunchSettlement {
                        queryId: id,
                        leg,
                    }
                    .toCell()
                    .beginParse(),
                )
                .endCell(),
        }).bounced(),
    );
    expect(cursor.executeN(1)).toHaveSuccessfulTx({ to: p.curve.address, bounced: true });
    expect(settlementData(p.curve.address).hash()).toEqual(expected.toCell().hash());
    val sent = cursor.executeN(1);
    expect(sent).toHaveTx<ResolveLaunchMint>({ from: p.curve.address, to: p.minter });
    val resolve = sent.findTransaction<ResolveLaunchMint>({ from: p.curve.address, to: p.minter });
    val body = resolve!.loadInMsg<ResolveLaunchMint>().loadBody();
    expect(body.queryId).toEqual(id);
    expect(body.leg).toEqual(leg);
    cursor.close();
}

get fun `test curve bounce ProbeLaunchSettlement: wallet bounce asks the minter to resolve the mint`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    expectWalletLegResolves(p, 0, p.curve.address);
}

get fun `test curve bounce ProbeLaunchSettlement: creator wallet bounce asks the minter to resolve the dev mint`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    // Fault injection: the curve's own mint arrived and only the dev mint is outstanding.
    var storage = BondingCurveStorage.fromCell(settlementData(p.curve.address));
    var progress = storage.progress.load();
    expect(progress.devTokens > 0).toEqual(true);
    expect(progress.devReceived).toEqual(false);
    progress.curveReceived = true;
    storage.progress = progress.toCell();
    setSettlementData(p.curve.address, storage.toCell());
    expectWalletLegResolves(p, 1, p.creator);
}

// ---------------------------------------------------------------------------------------------
// MintLaunchTokens: a bounced launch mint cancels the launch.

get fun `test curve bounce MintLaunchTokens: foreign sender is rejected`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    val before = settlementData(p.curve.address);
    expectRejected(
        bounceFrom(p.curve.address, p.attacker, ton("0.1"), launchMintBody(p)),
        p.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce MintLaunchTokens: ignored after initialization`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    injectState(p.curve.address, CURVE_STATE_TRADING);
    val before = settlementData(p.curve.address);
    expectIgnored(
        bounceFrom(p.curve.address, p.minter, ton("0.1"), launchMintBody(p)),
        p.curve.address,
        before,
    );
}

get fun `test curve bounce MintLaunchTokens: minter bounce cancels the launch`() {
    val p = launchAt(LaunchSettlementPhase.WaitingMints);
    expectCancelled(p, bounceFrom(p.curve.address, p.minter, ton("0.1"), launchMintBody(p)));
}

// ---------------------------------------------------------------------------------------------
// ProvideMigrationPoolState and DedustInit: GRADUATING -> FROZEN.

get fun `test curve bounce ProvideMigrationPoolState: foreign sender is rejected`() {
    val e = graduatingEnv(7140);
    val before = settlementData(e.curve.address);
    expectRejected(
        bounceFrom(
            e.curve.address,
            e.attacker,
            ton("0.05"),
            ProvideMigrationPoolState { queryId: 0 },
        ),
        e.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce ProvideMigrationPoolState: rejected while the curve has no minter`() {
    val e = graduatingEnv(7141);
    val pool = e.curve.getPoolAddress();
    injectNoMinter(e.curve.address);
    val before = settlementData(e.curve.address);
    expectRejected(
        bounceFrom(e.curve.address, pool, ton("0.05"), ProvideMigrationPoolState { queryId: 0 }),
        e.curve.address,
        before,
        73,
    );
}

get fun `test curve bounce ProvideMigrationPoolState: ignored outside GRADUATING`() {
    val e = awaitingEnv(7142);
    val before = settlementData(e.curve.address);
    expectIgnored(
        bounceFrom(
            e.curve.address,
            e.curve.getPoolAddress(),
            ton("0.05"),
            ProvideMigrationPoolState { queryId: 0 },
        ),
        e.curve.address,
        before,
    );
}

get fun `test curve bounce ProvideMigrationPoolState: pool bounce freezes a graduating curve`() {
    val e = graduatingEnv(7143);
    var expected = BondingCurveStorage.fromCell(settlementData(e.curve.address));
    expected.state = CURVE_STATE_FROZEN;
    val trace = bounceFrom(
        e.curve.address,
        e.curve.getPoolAddress(),
        ton("0.05"),
        ProvideMigrationPoolState { queryId: 0 },
    );
    expect(trace).toHaveSuccessfulTx({ to: e.curve.address, bounced: true });
    expect(settlementData(e.curve.address).hash()).toEqual(expected.toCell().hash());
}

get fun `test curve bounce DedustInit: ignored outside GRADUATING`() {
    val e = awaitingEnv(7144);
    val before = settlementData(e.curve.address);
    expectIgnored(
        bounceFrom(
            e.curve.address,
            e.curve.getPoolAddress(),
            ton("0.05"),
            DedustInit {
                queryId: 0,
                customPayload: null,
            },
        ),
        e.curve.address,
        before,
    );
}

get fun `test curve bounce DedustInit: pool bounce freezes a graduating curve`() {
    val e = graduatingEnv(7145);
    var expected = BondingCurveStorage.fromCell(settlementData(e.curve.address));
    expected.state = CURVE_STATE_FROZEN;
    val trace = bounceFrom(
        e.curve.address,
        e.curve.getPoolAddress(),
        ton("0.05"),
        DedustInit {
            queryId: 0,
            customPayload: null,
        },
    );
    expect(trace).toHaveSuccessfulTx({ to: e.curve.address, bounced: true });
    expect(settlementData(e.curve.address).hash()).toEqual(expected.toCell().hash());
}

// ---------------------------------------------------------------------------------------------
// DedustPayNative: the migration native leg. Before a migration exists the bounce is ignored for
// any sender, so the first test uses a foreign one: the sender check must not be reached.

get fun `test curve bounce DedustPayNative: ignored before a migration exists`() {
    val e = setupEnv(7150);
    val before = settlementData(e.curve.address);
    expectIgnored(
        bounceFrom(e.curve.address, e.attacker, ton("2"), nativeLeg(1, ton("1"))),
        e.curve.address,
        before,
    );
}

get fun `test curve bounce DedustPayNative: foreign sender is rejected`() {
    val e = awaitingEnv(7151);
    val m = e.curve.getMigrationData()!;
    testing.topUp(e.attacker, m.tonAmount * 2);
    val before = settlementData(e.curve.address);
    expectRejected(
        bounceFrom(
            e.curve.address,
            e.attacker,
            m.tonAmount,
            nativeLeg(m.nativeQueryId, m.tonAmount),
        ),
        e.curve.address,
        before,
        74,
    );
}

get fun `test curve bounce DedustPayNative: less TON than the leg is rejected`() {
    val e = awaitingEnv(7152);
    val m = e.curve.getMigrationData()!;
    val before = settlementData(e.curve.address);
    expectRejected(
        bounceFrom(
            e.curve.address,
            e.curve.getPoolAddress(),
            m.tonAmount - 1,
            nativeLeg(m.nativeQueryId, m.tonAmount),
        ),
        e.curve.address,
        before,
        47,
    );
}

get fun `test curve bounce DedustPayNative: pool bounce restores the native leg once`() {
    val e = awaitingEnv(7153);
    val curve = e.curve.address;
    val pool = e.curve.getPoolAddress();
    val m = e.curve.getMigrationData()!;
    val before = settlementData(curve);

    // Another query id or amount does not identify the leg.
    expectIgnored(
        bounceFrom(curve, pool, m.tonAmount, nativeLeg(m.nativeQueryId + 1, m.tonAmount)),
        curve,
        before,
    );
    expectIgnored(
        bounceFrom(curve, pool, m.tonAmount, nativeLeg(m.nativeQueryId, m.tonAmount - 1)),
        curve,
        before,
    );

    val body = nativeLeg(m.nativeQueryId, m.tonAmount);
    expect(
        bounceFrom(curve, pool, m.tonAmount, body),
    ).toHaveSuccessfulTx({ to: curve, bounced: true });
    var expected = BondingCurveStorage.fromCell(before);
    var leg = m;
    leg.nativeRetry = true;
    expected.migration = leg.toCell();
    expected.realTonReserve += m.tonAmount;
    expected.state = CURVE_STATE_MIGRATION_RETRY;
    val restored = settlementData(curve);
    expect(restored.hash()).toEqual(expected.toCell().hash());

    // A replay must not credit the TON twice.
    expectIgnored(bounceFrom(curve, pool, m.tonAmount, body), curve, restored);
}

get fun `test curve bounce DedustPayNative: ignored outside the migration deposit states`() {
    val e = awaitingEnv(7154);
    val m = e.curve.getMigrationData()!;
    // Fault injection: a frozen curve that still has its migration record.
    injectState(e.curve.address, CURVE_STATE_FROZEN);
    val before = settlementData(e.curve.address);
    expectIgnored(
        bounceFrom(
            e.curve.address,
            e.curve.getPoolAddress(),
            m.tonAmount,
            nativeLeg(m.nativeQueryId, m.tonAmount),
        ),
        e.curve.address,
        before,
    );
}
