import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"
import "@acton/tlb/maybe"
import "@acton/types/message"
import "@acton/types/transaction"
import "@wrappers/JettonMinterV2.gen"
import "@wrappers/JettonWalletV2.gen"
import "@contracts/v1/messages"
import "@contracts/v2/bonding-messages"
import "@contracts/v2/launch-fees"
import "@contracts/v2/minter-storage"
import "@contracts/v2/wallet-messages"

// Exit codes (contracts/v1/errors.tolk).
const EXIT_NULL_ADMIN = 7
const EXIT_BALANCE = 47
const EXIT_GAS = 48
const EXIT_MESSAGE = 49
const EXIT_OP = 72
const EXIT_OWNER = 73
const EXIT_WALLET = 74
const EXIT_UNKNOWN_BOUNCE = 63
const EXIT_WORKCHAIN = 333
const EXIT_UNKNOWN_OP = 0xFFFF
// Action-phase result code of TVM.
const RESULT_NOT_ENOUGH_TON = 37

fun guardAdmin(): address {
    return testing.treasury("guard-admin").address;
}

fun guardOther(): address {
    return testing.treasury("guard-recipient").address;
}

fun guardNext(): address {
    return testing.treasury("guard-next-admin").address;
}

fun guardAttacker(): address {
    return testing.treasury("guard-attacker").address;
}

fun guardMinterFrom(storage: MinterStorageV2): JettonMinterV2 {
    val minter = JettonMinterV2.fromStorage(storage);
    minter.deploy(testing.treasury("guard-deployer").address, { value: ton("1") });
    return minter;
}

fun guardMinter(admin: address): JettonMinterV2 {
    return guardMinterFrom({
        totalSupply: 0,
        adminAddress: admin,
        nextAdminAddress: null,
        metadata: beginCell().endCell(),
    });
}

// Hash of the whole persistent data, which includes the launch journal that no getter exposes.
fun dataHash(minter: JettonMinterV2): uint256 {
    val state = testing.getAccountState(minter.address)!.storage.state;
    assert (state is TlbAccountStateActive) throw 1000;
    return state.stateInit.data!.hash();
}

// Compute-phase exit code of a single transaction (-1 when compute was skipped).
fun exitOf(r: SendResult): int {
    val description = r.tx.load().description.load();
    if (description is TlbTransOrd) {
        if (description.computePh is TlbTrComputeVm) {
            return description.computePh.data.load().exitCode;
        }
    }
    return -1;
}

// Action-phase result code of a single transaction (-1 when there was no action phase).
fun actionResultOf(r: SendResult): int {
    val description = r.tx.load().description.load();
    if (description is TlbTransOrd) {
        val action = description.action;
        if (action !is TlbNone) {
            return action.value.load().resultCode;
        }
    }
    return -1;
}

// Both steps run the minter's transaction only; its outgoing messages are not delivered.
fun stepIn(from: address, minter: JettonMinterV2, value: coins, body: cell): SendResult {
    return testing.processSingleTraceStep(
        from,
        createMessage({ bounce: true, dest: minter.address, value, body }),
    );
}

fun stepBounced(from: address, minter: JettonMinterV2, body: cell): SendResult {
    val bouncedBody = beginCell().storeUint(0xffffffff, 32).storeSlice(body.beginParse()).endCell();
    return testing.processSingleTraceStep(
        from,
        createMessage({
            bounce: false,
            dest: minter.address,
            value: ton("0.3"),
            body: bouncedBody,
        }).bounced(),
    );
}

fun expectRejected(
    minter: JettonMinterV2,
    from: address,
    value: coins,
    body: cell,
    exitCode: int,
) {
    val before = dataHash(minter);
    expect(exitOf(stepIn(from, minter, value, body))).toEqual(exitCode);
    expect(dataHash(minter)).toEqual(before);
}

fun expectBounceRejected(minter: JettonMinterV2, from: address, body: cell, exitCode: int) {
    val before = dataHash(minter);
    expect(exitOf(stepBounced(from, minter, body))).toEqual(exitCode);
    expect(dataHash(minter)).toEqual(before);
}

fun expectBounceIgnored(minter: JettonMinterV2, from: address, body: cell) {
    val before = dataHash(minter);
    val r = stepBounced(from, minter, body);
    expect(exitOf(r)).toEqual(0);
    expect(r.outMessages.size()).toEqual(0);
    expect(dataHash(minter)).toEqual(before);
}

fun expectAccepted(minter: JettonMinterV2, from: address, value: coins, body: cell) {
    expect(exitOf(stepIn(from, minter, value, body))).toEqual(0);
}

// The transaction's only outgoing message tells `to` that mint `id` failed.
fun expectMintFailedNotice(r: SendResult, to: address, id: uint64) {
    expect(r.outMessages.size()).toEqual(1);
    val notice = r.outMessages.at<LaunchMintFailed>(0);
    expect(notice.info.dest == to).toEqual(true);
    expect(notice.loadBody().queryId).toEqual(id);
}

fun launchBody(id: uint64, amount: coins, recipient: address): cell {
    return MintLaunchTokens {
        queryId: id,
        jettonAmount: amount,
        mintRecipient: recipient,
    }.toCell();
}

fun launchBounceBody(id: uint64, amount: coins): cell {
    return InternalLaunchMint {
        queryId: id,
        jettonAmount: amount,
        curve: guardAdmin(),
        protect: id == 1,
    }.toCell();
}

fun inspectionBody(leg: uint3, delivered: bool, amount: coins): cell {
    return LaunchMintInspection {
        queryId: 9,
        leg,
        delivered,
        amount,
    }.toCell();
}

fun resolveBody(leg: uint3): cell {
    return ResolveLaunchMint {
        queryId: 5,
        leg,
    }.toCell();
}

fun mintLaunch(
    minter: JettonMinterV2,
    admin: address,
    id: uint64,
    amount: coins,
    recipient: address,
): SendResultList {
    val r = minter.sendMintLaunchTokens(
        admin,
        id,
        amount,
        recipient,
        { value: ton("0.1"), bounce: true },
    );
    expect(r).toHaveSuccessfulTx<MintLaunchTokens>({ from: admin, to: minter.address });
    return r;
}

// A minter whose journal holds leg 0 (7000 to the curve) and leg 1 (500 to guardOther), both issued.
fun launchedMinter(): JettonMinterV2 {
    val minter = guardMinter(guardAdmin());
    mintLaunch(minter, guardAdmin(), 1, 7000, guardAdmin());
    mintLaunch(minter, guardAdmin(), 2, 500, guardOther());
    expect(minter.getJettonData().totalSupply).toEqual(7500);
    return minter;
}

fun handOver(minter: JettonMinterV2, from: address, to: address) {
    minter.sendChangeMinterAdmin(from, 1, to, { value: ton("0.05") });
    minter.sendClaimMinterAdmin(to, 2, { value: ton("0.05") });
    expect(minter.getJettonData().adminAddress! == to).toEqual(true);
}

fun resolvedReply(r: SendResultList): LaunchMintResolved {
    return r
        .findTransaction<LaunchMintResolved>({ to: guardAdmin() })!
        .loadBody<LaunchMintResolved>();
}

// MintLaunchTokens

get fun `test minter guards: launch mint rejects a value below its own gas`() {
    // Without the up-front check this value runs out of gas (-14) instead of failing with NotEnoughGas.
    val minter = guardMinter(guardAdmin());
    expectRejected(
        minter,
        guardAdmin(),
        ton("0.0004"),
        launchBody(2, 500, guardOther()),
        EXIT_GAS,
    );
}

get fun `test minter guards: launch mint rejects a masterchain admin`() {
    val admin = randomAddress("guard-mc-admin", -1);
    val minter = guardMinter(admin);
    expectRejected(minter, admin, ton("1"), launchBody(2, 500, guardOther()), EXIT_WORKCHAIN);
}

get fun `test minter guards: launch mint rejects a sender that is not the admin`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(
        minter,
        guardAttacker(),
        ton("1"),
        launchBody(2, 500, guardOther()),
        EXIT_OWNER,
    );
}

get fun `test minter guards: launch mint rejects query ids other than 1 and 2`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(minter, guardAdmin(), ton("1"), launchBody(0, 500, guardOther()), EXIT_MESSAGE);
    expectRejected(minter, guardAdmin(), ton("1"), launchBody(3, 500, guardOther()), EXIT_MESSAGE);
}

get fun `test minter guards: launch mint rejects a zero amount`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(minter, guardAdmin(), ton("1"), launchBody(2, 0, guardOther()), EXIT_MESSAGE);
}

get fun `test minter guards: launch mint rejects a masterchain recipient`() {
    val minter = guardMinter(guardAdmin());
    val recipient = randomAddress("guard-mc-recipient", -1);
    expectRejected(minter, guardAdmin(), ton("1"), launchBody(2, 500, recipient), EXIT_WORKCHAIN);
}

get fun `test minter guards: protected launch mint rejects a recipient other than the curve`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(minter, guardAdmin(), ton("1"), launchBody(1, 500, guardOther()), EXIT_MESSAGE);
}

get fun `test minter guards: launch mint rejects one nanoton below its funding quote`() {
    val admin = guardAdmin();
    val minter = guardMinter(admin);
    val devFunding = launchMintFunding(
        admin,
        minter.address,
        guardOther(),
        2,
        500,
        false,
    );
    expectRejected(minter, admin, devFunding - 1, launchBody(2, 500, guardOther()), EXIT_GAS);
    expectAccepted(minter, admin, devFunding, launchBody(2, 500, guardOther()));
    val protectFunding = launchMintFunding(
        admin,
        minter.address,
        admin,
        1,
        900,
        true,
    );
    expectRejected(minter, admin, protectFunding - 1, launchBody(1, 900, admin), EXIT_GAS);
    expectAccepted(minter, admin, protectFunding, launchBody(1, 900, admin));
    expect(minter.getJettonData().totalSupply).toEqual(1400);
}

get fun `test minter guards: launch mint rejects a repeated query id`() {
    val minter = guardMinter(guardAdmin());
    mintLaunch(minter, guardAdmin(), 2, 500, guardOther());
    expectRejected(minter, guardAdmin(), ton("1"), launchBody(2, 600, guardOther()), EXIT_OP);
    expect(minter.getJettonData().totalSupply).toEqual(500);
}

get fun `test minter guards: launch mint rejects a new admin on another curve's journal`() {
    val minter = guardMinter(guardAdmin());
    mintLaunch(minter, guardAdmin(), 2, 500, guardOther());
    handOver(minter, guardAdmin(), guardNext());
    expectRejected(minter, guardNext(), ton("1"), launchBody(1, 600, guardNext()), EXIT_OP);
    expect(minter.getJettonData().totalSupply).toEqual(500);
}

// Bounced launch mints

get fun `test minter guards: launch mint bounce rejected without a journal`() {
    val minter = guardMinter(guardAdmin());
    expectBounceRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        launchBounceBody(2, 500),
        EXIT_OP,
    );
}

get fun `test minter guards: launch mint bounce rejected for an unrecorded attempt`() {
    val minter = guardMinter(guardAdmin());
    mintLaunch(minter, guardAdmin(), 1, 7000, guardAdmin());
    expectBounceRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        launchBounceBody(2, 500),
        EXIT_MESSAGE,
    );
}

get fun `test minter guards: launch mint bounce rejected from another wallet`() {
    val minter = launchedMinter();
    // The wallet of an outsider, then the wallet of the other recorded recipient.
    expectBounceRejected(
        minter,
        minter.getWalletAddress(guardAttacker()),
        launchBounceBody(2, 500),
        EXIT_WALLET,
    );
    expectBounceRejected(
        minter,
        minter.getWalletAddress(guardAdmin()),
        launchBounceBody(2, 500),
        EXIT_WALLET,
    );
}

get fun `test minter guards: launch mint bounce rejected with another amount`() {
    val minter = launchedMinter();
    expectBounceRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        launchBounceBody(2, 501),
        EXIT_WALLET,
    );
}

get fun `test minter guards: launch mint bounce ignored once the attempt has failed`() {
    val minter = launchedMinter();
    val wallet = minter.getWalletAddress(guardOther());
    val first = stepBounced(wallet, minter, launchBounceBody(2, 500));
    expect(exitOf(first)).toEqual(0);
    expect(first.outMessages.size()).toEqual(1);
    expect(minter.getJettonData().totalSupply).toEqual(7000);
    expectBounceIgnored(minter, wallet, launchBounceBody(2, 500));
}

get fun `test minter guards: launch mint bounce ignored once the attempt is delivered`() {
    val minter = launchedMinter();
    val wallet = minter.getWalletAddress(guardOther());
    expectAccepted(minter, wallet, ton("0.3"), inspectionBody(1, true, 500));
    expectBounceIgnored(minter, wallet, launchBounceBody(2, 500));
    expect(minter.getJettonData().totalSupply).toEqual(7500);
}

get fun `test minter guards: bounced launch mint restores supply and notifies the curve`() {
    val admin = guardAdmin();
    val minter = guardMinter(admin);
    val wallet = minter.getWalletAddress(admin);
    mintLaunch(minter, admin, 1, 7000, admin);
    // The curve wallet already holds a launch receipt, so it rejects and bounces the second mint.
    val dup = mintLaunch(minter, admin, 2, 500, admin);
    expect(
        dup,
    ).toHaveFailedTx<InternalLaunchMint>({ from: minter.address, to: wallet, exitCode: EXIT_OP });
    expect(dup).toHaveBouncedTx<InternalLaunchMint>({ from: wallet, to: minter.address });
    expect(dup).toHaveSuccessfulTx<LaunchMintFailed>({ from: minter.address, to: admin });
    val notice = dup.findTransaction<LaunchMintFailed>({ from: minter.address, to: admin })!;
    expect(notice.loadBody<LaunchMintFailed>().queryId).toEqual(2);
    expect(minter.getJettonData().totalSupply).toEqual(7000);
    val reply = resolvedReply(
        minter.sendResolveLaunchMint(admin, 21, 1, { value: ton("0.5"), bounce: true }),
    );
    expect(reply.delivered).toEqual(false);
    expect(reply.failed).toEqual(true);
}

get fun `test minter guards: legacy mint bounces restore supply and notify only a live admin`() {
    val admin = guardAdmin();
    val minter = guardMinter(admin);
    minter.sendMintCurveWallet(admin, 1, 1000, ton("0.3"), { value: ton("0.5"), bounce: true });
    expect(minter.getJettonData().totalSupply).toEqual(1000);
    val wallet = minter.getWalletAddress(admin);
    val curveMint = InternalCurveMint {
        queryId: 1,
        jettonAmount: 400,
    }.toCell();
    val notified = stepBounced(wallet, minter, curveMint);
    expect(exitOf(notified)).toEqual(0);
    expectMintFailedNotice(notified, admin, 1);
    expect(minter.getJettonData().totalSupply).toEqual(600);
    minter.sendDropMinterAdmin(admin, 2, { value: ton("0.05"), bounce: true });
    expect(minter.getJettonData().adminAddress == null).toEqual(true);
    val transfer = InternalTransferStep {
        queryId: 1,
        jettonAmount: 250,
        transferInitiator: null,
        sendExcessesTo: null,
        forwardTonAmount: 0,
        forwardPayload: beginCell().storeUint(0, 1).toSlice(),
    }.toCell();
    val quiet = stepBounced(wallet, minter, transfer);
    expect(exitOf(quiet)).toEqual(0);
    expect(quiet.outMessages.size()).toEqual(0);
    expect(minter.getJettonData().totalSupply).toEqual(350);
}

get fun `test minter guards: bounce with an unexpected opcode rejected`() {
    val minter = launchedMinter();
    // InspectLaunchMint is the one bounceable message of the minter that the handler does not know.
    val inspect = InspectLaunchMint {
        queryId: 5,
        leg: 1,
        curve: guardAdmin(),
    }.toCell();
    expectBounceRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        inspect,
        EXIT_UNKNOWN_BOUNCE,
    );
}

// ResolveLaunchMint, LaunchMintInspection and ProbeLaunchSettlement

get fun `test minter guards: resolve launch mint rejects a leg above 1`() {
    val minter = launchedMinter();
    expectRejected(minter, guardAdmin(), ton("0.5"), resolveBody(2), EXIT_MESSAGE);
}

get fun `test minter guards: resolve launch mint rejects a stranger before the first mint`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(minter, guardAttacker(), ton("0.5"), resolveBody(0), EXIT_OWNER);
}

get fun `test minter guards: resolve launch mint only accepts the curve recorded in the journal`() {
    val minter = launchedMinter();
    expectRejected(minter, guardAttacker(), ton("0.5"), resolveBody(0), EXIT_OWNER);
    handOver(minter, guardAdmin(), guardNext());
    expectRejected(minter, guardNext(), ton("0.5"), resolveBody(0), EXIT_OWNER);
    // The old admin is still the journal's curve and gets the real result.
    val reply = resolvedReply(
        minter.sendResolveLaunchMint(guardAdmin(), 5, 0, { value: ton("0.5"), bounce: true }),
    );
    expect(reply.delivered).toEqual(true);
    expect(reply.amount).toEqual(7000);
}

get fun `test minter guards: inspection rejects a leg above 1`() {
    // Hand-made storage: MintLaunchTokens never records attempt 3, and with only attempts 1 and 2 in the
    // journal the next check rejects leg 2 with the same exit code.
    var journal = LaunchMintJournal { curve: guardAdmin() };
    journal
        .attempts
        .set(
            3,
            LaunchMintAttempt {
                queryId: 3,
                amount: 500,
                recipient: guardOther(),
                phase: LaunchMintPhase.Issued,
            }.toCell(),
        );
    val minter = guardMinterFrom({
        totalSupply: 500,
        adminAddress: guardAdmin(),
        nextAdminAddress: null,
        metadata: beginCell().endCell(),
        launchJournal: journal.toCell(),
    });
    expectRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        ton("0.3"),
        inspectionBody(2, false, 500),
        EXIT_MESSAGE,
    );
}

get fun `test minter guards: inspection rejected without a journal`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(
        minter,
        minter.getWalletAddress(guardAdmin()),
        ton("0.3"),
        inspectionBody(0, false, 7000),
        EXIT_OP,
    );
}

get fun `test minter guards: inspection rejected for an unrecorded attempt`() {
    val minter = guardMinter(guardAdmin());
    mintLaunch(minter, guardAdmin(), 1, 7000, guardAdmin());
    expectRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        ton("0.3"),
        inspectionBody(1, false, 500),
        EXIT_MESSAGE,
    );
}

get fun `test minter guards: inspection rejected from anyone but the recipient wallet`() {
    val minter = launchedMinter();
    expectRejected(
        minter,
        guardAttacker(),
        ton("0.3"),
        inspectionBody(0, false, 7000),
        EXIT_WALLET,
    );
    expectRejected(
        minter,
        minter.getWalletAddress(guardOther()),
        ton("0.3"),
        inspectionBody(0, false, 7000),
        EXIT_WALLET,
    );
}

get fun `test minter guards: inspection rejects a delivery of another amount`() {
    val minter = launchedMinter();
    expectRejected(
        minter,
        minter.getWalletAddress(guardAdmin()),
        ton("0.3"),
        inspectionBody(0, true, 6999),
        EXIT_MESSAGE,
    );
}

get fun `test minter guards: inspection rejects a delivery of a failed attempt`() {
    val minter = launchedMinter();
    val wallet = minter.getWalletAddress(guardAdmin());
    expectAccepted(minter, wallet, ton("0.3"), inspectionBody(0, false, 7000));
    expectRejected(minter, wallet, ton("0.3"), inspectionBody(0, true, 7000), EXIT_MESSAGE);
}

get fun `test minter guards: repeated failed inspection releases the supply once`() {
    val minter = launchedMinter();
    val wallet = minter.getWalletAddress(guardOther());
    expectAccepted(minter, wallet, ton("0.3"), inspectionBody(1, false, 500));
    // The 7000 left would allow a second release, so only the phase check prevents it.
    expect(minter.getJettonData().totalSupply).toEqual(7000);
    val before = dataHash(minter);
    expectAccepted(minter, wallet, ton("0.3"), inspectionBody(1, false, 500));
    expect(dataHash(minter)).toEqual(before);
}

get fun `test minter guards: settlement probe rejects legs other than 3`() {
    val minter = guardMinter(guardAdmin());
    val probe = fun(leg: uint3): cell {
        return ProbeLaunchSettlement {
            queryId: 1,
            leg,
        }.toCell();
    };
    expectRejected(minter, guardAdmin(), ton("0.3"), probe(2), EXIT_MESSAGE);
    expectRejected(minter, guardAdmin(), ton("0.3"), probe(4), EXIT_MESSAGE);
}

// Burn notifications

get fun `test minter guards: burn notification rejected from anyone but the burner's wallet`() {
    val minter = launchedMinter();
    val burn = BurnNotificationForMinter {
        queryId: 3,
        jettonAmount: 100,
        burnInitiator: guardOther(),
        sendExcessesTo: guardAttacker(),
    }.toCell();
    expectRejected(minter, guardAttacker(), ton("0.2"), burn, EXIT_WALLET);
    expectRejected(
        minter,
        minter.getWalletAddress(guardAttacker()),
        ton("0.2"),
        burn,
        EXIT_WALLET,
    );
}

get fun `test minter guards: burn lowers the supply and returns excesses only when asked`() {
    val minter = launchedMinter();
    val owner = guardOther();
    val wallet = JettonWalletV2.fromAddress(minter.getWalletAddress(owner));
    val burn = wallet.sendAskToBurn(
        owner,
        4,
        200,
        guardAttacker(),
        null,
        { value: ton("0.3"), bounce: true },
    );
    expect(
        burn,
    ).toHaveSuccessfulTx<ReturnExcessesBack>({ from: minter.address, to: guardAttacker() });
    expect(minter.getJettonData().totalSupply).toEqual(7300);
    val quiet = wallet.sendAskToBurn(
        owner,
        5,
        300,
        null,
        null,
        { value: ton("0.3"), bounce: true },
    );
    expect(
        quiet,
    ).toHaveSuccessfulTx<BurnNotificationForMinter>({ from: wallet.address, to: minter.address });
    expect(quiet.findTransaction<ReturnExcessesBack>() == null).toEqual(true);
    expect(minter.getJettonData().totalSupply).toEqual(7000);
}

fun trackedBurnBody(amount: coins): cell {
    return BurnNotificationTracked {
        queryId: 8,
        jettonAmount: amount,
        burnInitiator: guardOther(),
    }.toCell();
}

get fun `test minter guards: tracked burn rejected from anyone but the burner's wallet`() {
    val minter = launchedMinter();
    expectRejected(minter, guardAttacker(), ton("0.2"), trackedBurnBody(100), EXIT_WALLET);
    expectRejected(
        minter,
        minter.getWalletAddress(guardAttacker()),
        ton("0.2"),
        trackedBurnBody(100),
        EXIT_WALLET,
    );
}

get fun `test minter guards: tracked burn rejects a zero amount`() {
    val minter = launchedMinter();
    val wallet = minter.getWalletAddress(guardOther());
    expectRejected(minter, wallet, ton("0.2"), trackedBurnBody(0), EXIT_BALANCE);
}

get fun `test minter guards: tracked burn rejects more than the supply`() {
    val minter = launchedMinter();
    val wallet = minter.getWalletAddress(guardOther());
    expectRejected(minter, wallet, ton("0.2"), trackedBurnBody(7501), EXIT_BALANCE);
    expectAccepted(minter, wallet, ton("0.2"), trackedBurnBody(7500));
    expect(minter.getJettonData().totalSupply).toEqual(0);
}

// MintCurveWallet and MintNewJettons

fun curveWalletBody(id: uint64, amount: coins, tonAmount: coins): cell {
    return MintCurveWallet {
        queryId: id,
        jettonAmount: amount,
        tonAmount,
    }.toCell();
}

get fun `test minter guards: curve wallet mint rejects a sender that is not the admin`() {
    val minter = guardMinter(guardAdmin());
    val body = curveWalletBody(1, 1000, ton("0.3"));
    expectRejected(minter, guardAttacker(), ton("0.5"), body, EXIT_OWNER);
}

get fun `test minter guards: curve wallet mint rejects a masterchain admin`() {
    val admin = randomAddress("guard-mc-admin", -1);
    val minter = guardMinter(admin);
    expectRejected(
        minter,
        admin,
        ton("0.5"),
        curveWalletBody(1, 1000, ton("0.3")),
        EXIT_WORKCHAIN,
    );
}

get fun `test minter guards: curve wallet mint rejects a zero amount`() {
    val minter = guardMinter(guardAdmin());
    val body = curveWalletBody(1, 0, ton("0.3"));
    expectRejected(minter, guardAdmin(), ton("0.5"), body, EXIT_MESSAGE);
}

get fun `test minter guards: curve wallet mint rejects a query id other than 1`() {
    val minter = guardMinter(guardAdmin());
    val body = curveWalletBody(2, 1000, ton("0.3"));
    expectRejected(minter, guardAdmin(), ton("0.5"), body, EXIT_MESSAGE);
}

get fun `test minter guards: curve wallet mint rejects a wallet budget that is too small`() {
    val minter = guardMinter(guardAdmin());
    // Covers the 0.05 forward amount but none of the fees on top of it.
    val body = curveWalletBody(1, 1000, ton("0.05"));
    expectRejected(minter, guardAdmin(), ton("0.5"), body, EXIT_GAS);
}

get fun `test minter guards: curve wallet mint rolled back when its message cannot be funded`() {
    val admin = guardAdmin();
    val minter = guardMinter(admin);
    val before = dataHash(minter);
    // Everything above the 0.01 reserve, which leaves nothing for the gas and forward fees.
    val balance = testing.getAccountState(minter.address)!.storage.balance.grams;
    val body = curveWalletBody(1, 1000, balance + ton("0.5") - ton("0.01"));
    val r = stepIn(admin, minter, ton("0.5"), body);
    expect(exitOf(r)).toEqual(0);
    expect(actionResultOf(r)).toEqual(RESULT_NOT_ENOUGH_TON);
    expect(dataHash(minter)).toEqual(before);
    // The only outgoing message is the bounce that returns the TON to the admin.
    expect(r.outMessages.size()).toEqual(1);
    val returned = TlbMessageRelaxed<RemainingBitsAndRefs>.fromCell(r.outMessages.atCell(0));
    expect(returned.info.bounced).toEqual(true);
    expect(returned.info.dest == admin).toEqual(true);
    // The same mint with a wallet budget that the minter can pay goes through.
    minter.sendMintCurveWallet(admin, 1, 1000, ton("0.3"), { value: ton("0.5"), bounce: true });
    expect(minter.getJettonData().totalSupply).toEqual(1000);
    val wallet = JettonWalletV2.fromAddress(minter.getWalletAddress(admin));
    expect(wallet.getWalletData().jettonBalance).toEqual(1000);
}

fun mintNewBody(recipient: address): cell {
    return MintNewJettons {
        queryId: 1,
        mintRecipient: recipient,
        tonAmount: ton("0.2"),
        internalTransferMsg: InternalTransferStep {
            queryId: 1,
            jettonAmount: 1000,
            transferInitiator: null,
            sendExcessesTo: null,
            forwardTonAmount: 0,
            forwardPayload: beginCell().storeUint(0, 1).toSlice(),
        }.toCell(),
    }.toCell();
}

get fun `test minter guards: mint new jettons rejects a sender that is not the admin`() {
    val minter = guardMinter(guardAdmin());
    expectRejected(
        minter,
        guardAttacker(),
        ton("0.3"),
        mintNewBody(guardAttacker()),
        EXIT_OWNER,
    );
}

get fun `test minter guards: mint new jettons rejects a masterchain recipient`() {
    val minter = guardMinter(guardAdmin());
    val recipient = randomAddress("guard-mc-recipient", -1);
    expectRejected(minter, guardAdmin(), ton("0.3"), mintNewBody(recipient), EXIT_WORKCHAIN);
    expectAccepted(minter, guardAdmin(), ton("0.3"), mintNewBody(guardOther()));
    expect(minter.getJettonData().totalSupply).toEqual(1000);
}

// RequestWalletAddress

get fun `test minter guards: wallet address request answers null only for a masterchain owner`() {
    val minter = guardMinter(guardAdmin());
    val asker = guardAttacker();
    val before = dataHash(minter);
    val known = minter
        .sendRequestWalletAddress(
            asker,
            1,
            guardOther(),
            false,
            { value: ton("0.1"), bounce: true },
        )
        .findTransaction<ResponseWalletAddress>({ from: minter.address, to: asker })!
        .loadBody<ResponseWalletAddress>();
    expect(known.jettonWalletAddress! == minter.getWalletAddress(guardOther())).toEqual(true);
    val owner = randomAddress("guard-mc-owner", -1);
    val none = minter
        .sendRequestWalletAddress(asker, 2, owner, true, { value: ton("0.1"), bounce: true })
        .findTransaction<ResponseWalletAddress>({ from: minter.address, to: asker })!
        .loadBody<ResponseWalletAddress>();
    expect(none.jettonWalletAddress == null).toEqual(true);
    expect(none.ownerAddress!.load() == owner).toEqual(true);
    expect(dataHash(minter)).toEqual(before);
}

// Admin and metadata

get fun `test minter guards: change admin rejects a sender that is not the admin`() {
    val minter = guardMinter(guardAdmin());
    val body = ChangeMinterAdmin {
        queryId: 1,
        newAdminAddress: guardAttacker(),
    }.toCell();
    expectRejected(minter, guardAttacker(), ton("0.05"), body, EXIT_OWNER);
}

get fun `test minter guards: claim admin rejects anyone but the pending admin`() {
    val minter = guardMinter(guardAdmin());
    minter.sendChangeMinterAdmin(guardAdmin(), 1, guardNext(), { value: ton("0.05") });
    expect(minter.getNextAdminAddress()! == guardNext()).toEqual(true);
    val claim = ClaimMinterAdmin { queryId: 2 }.toCell();
    expectRejected(minter, guardAttacker(), ton("0.05"), claim, EXIT_OWNER);
    expectRejected(minter, guardAdmin(), ton("0.05"), claim, EXIT_OWNER);
    // The pending admin takes over and the old one loses its rights.
    expectAccepted(minter, guardNext(), ton("0.05"), claim);
    expect(minter.getJettonData().adminAddress! == guardNext()).toEqual(true);
    expect(minter.getNextAdminAddress() == null).toEqual(true);
    val change = ChangeMinterAdmin {
        queryId: 3,
        newAdminAddress: guardAdmin(),
    }.toCell();
    expectRejected(minter, guardAdmin(), ton("0.05"), change, EXIT_OWNER);
}

get fun `test minter guards: claim admin rejected when no admin is pending`() {
    val minter = guardMinter(guardAdmin());
    // Comparing the sender with a null address fails the type check (7) before NotOwner (73) is thrown.
    expectRejected(
        minter,
        guardAttacker(),
        ton("0.05"),
        ClaimMinterAdmin { queryId: 2 }.toCell(),
        EXIT_NULL_ADMIN,
    );
}

get fun `test minter guards: drop admin rejects less than 0.01 TON`() {
    val minter = guardMinter(guardAdmin());
    val drop = DropMinterAdmin { queryId: 1 }.toCell();
    expectRejected(minter, guardAdmin(), ton("0.01") - 1, drop, EXIT_GAS);
    expectAccepted(minter, guardAdmin(), ton("0.01"), drop);
    expect(minter.getJettonData().adminAddress == null).toEqual(true);
}

get fun `test minter guards: drop admin rejects a sender that is not the admin`() {
    val minter = guardMinter(guardAdmin());
    val drop = DropMinterAdmin { queryId: 1 }.toCell();
    expectRejected(minter, guardAttacker(), ton("0.05"), drop, EXIT_OWNER);
}

get fun `test minter guards: drop admin rejected while only a pending admin is stored`() {
    // Hand-made storage: the minter's own handlers never leave a pending admin without a current one.
    val minter = guardMinterFrom({
        totalSupply: 0,
        adminAddress: null,
        nextAdminAddress: guardNext(),
        metadata: beginCell().endCell(),
    });
    val drop = DropMinterAdmin { queryId: 1 }.toCell();
    expectRejected(minter, guardAttacker(), ton("0.05"), drop, EXIT_OP);
}

get fun `test minter guards: drop admin clears the pending admin and ends all admin rights`() {
    val minter = guardMinter(guardAdmin());
    minter.sendChangeMinterAdmin(guardAdmin(), 1, guardNext(), { value: ton("0.05") });
    expect(minter.getNextAdminAddress()! == guardNext()).toEqual(true);
    val drop = DropMinterAdmin { queryId: 2 }.toCell();
    expectAccepted(minter, guardAdmin(), ton("0.05"), drop);
    expect(minter.getJettonData().adminAddress == null).toEqual(true);
    // Neither the nominated nor the former admin can act on a minter without an admin.
    expectRejected(
        minter,
        guardNext(),
        ton("0.05"),
        ClaimMinterAdmin { queryId: 3 }.toCell(),
        EXIT_NULL_ADMIN,
    );
    expectRejected(
        minter,
        guardAdmin(),
        ton("1"),
        launchBody(2, 500, guardOther()),
        EXIT_NULL_ADMIN,
    );
    expect(minter.getNextAdminAddress() == null).toEqual(true);
}

get fun `test minter guards: change metadata rejects a sender that is not the admin`() {
    val minter = guardMinter(guardAdmin());
    val metadata = beginCell().storeUint(7, 32).endCell();
    val body = ChangeMinterMetadata {
        queryId: 1,
        newMetadata: metadata,
    }.toCell();
    expectRejected(minter, guardAttacker(), ton("0.05"), body, EXIT_OWNER);
    expectAccepted(minter, guardAdmin(), ton("0.05"), body);
    expect((minter.getJettonData().jettonContent as cell).hash()).toEqual(metadata.hash());
}

get fun `test minter guards: unknown opcode rejected`() {
    val minter = guardMinter(guardAdmin());
    val body = beginCell().storeUint(0x12345678, 32).storeUint(0, 64).endCell();
    expectRejected(minter, guardAdmin(), ton("0.1"), body, EXIT_UNKNOWN_OP);
}
