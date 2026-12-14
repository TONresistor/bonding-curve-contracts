import "@stdlib/gas-payments"
import "wallet-fees"
// Derived from the pinned reference in ../v1/JettonWallet.upstream.json.
import "wallet-messages"
import "wallet-storage"
import "../v1/errors"
import "../v1/fees-management"
import "../v1/jetton-utils"
import "../v1/messages"
import "../v1/sharding"
import "../v1/storage"

contract JettonWalletV2 {
    author: "The Tolk Team; bonding-curve-contracts"
    version: "2.1.0"
    description: "Reference-derived jetton wallet with authenticated V2 delivery receipts"
    incomingMessages: AllowedMessageToWallet
    storage: WalletStorageV2
}

type AllowedMessageToWallet =
    | AskToTransfer
    | AskToTransferTracked
    | AskToBurn
    | AskToBurnTracked
    | InternalTransferStep
    | InternalTransferTracked
    | InternalCurveMint
    | InternalLaunchMint
    | ProbeLaunchSettlement
    | InspectLaunchMint
    | ProbeMigrationJettonRefund
    | TopUpTons

type BounceOpToHandle =
    | InternalTransferStep
    | InternalTransferTracked
    | BurnNotificationForMinter
    | BurnNotificationTracked

fun onBouncedMessage(in: InMessageBounced) {
    in.bouncedBody.skipBouncedPrefix();

    val msg = lazy BounceOpToHandle.fromSlice(in.bouncedBody);
    var restoreAmount: coins = 0;
    var tracked = false;
    var burn = false;
    var id: uint64 = 0;
    match (msg) {
        InternalTransferStep => {
            restoreAmount = msg.jettonAmount;
        }
        InternalTransferTracked => {
            restoreAmount = msg.jettonAmount;
            tracked = true;
            id = msg.queryId;
        }
        BurnNotificationForMinter => {
            restoreAmount = msg.jettonAmount;
        }
        BurnNotificationTracked => {
            restoreAmount = msg.jettonAmount;
            burn = true;
            id = msg.queryId;
        }
    }

    var storage = lazy WalletStorageV2.load();
    storage.jettonBalance += restoreAmount;
    if (tracked && storage.isCurveWallet()) {
        val pending = storage.refund();
        if (!pending.received && pending.queryId == id && pending.amount == restoreAmount) {
            storage.setRefund({ pool: null, queryId: 0, amount: 0 });
        }
    }
    storage.save();
    if (burn) {
        assert (in.senderAddress == storage.minterAddress) throw ERROR_NOT_VALID_WALLET;
        createMessage({ bounce: false, dest: storage.ownerAddress, value: 0, body: BurnFailed {
                queryId: id,
                amount: restoreAmount,
            } }).send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
    }
    if (tracked) {
        createMessage({
            bounce: false,
            dest: storage.ownerAddress,
            value: 0,
            body: TransferFailed {
                queryId: id,
                amount: restoreAmount,
            },
        }).send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
    }
}

fun onInternalMessage(in: InMessage) {
    val msg = lazy AllowedMessageToWallet.fromSlice(in.body);

    match (msg) {
        ProbeMigrationJettonRefund => {
            val storage = lazy WalletStorageV2.load();
            assert (in.senderAddress == storage.ownerAddress) throw ERROR_NOT_OWNER;
            val refund = storage.refund();
            if (
                refund.received && msg.queryId == refund.queryId &&
                msg.depositGeneration == refund.depositGeneration
            ) {
                createMessage({ bounce: false, dest: storage.ownerAddress, value: 0, body: MigrationJettonRefund {
                        queryId: refund.queryId,
                        depositGeneration: refund.depositGeneration,
                        amount: refund.amount,
                        closingDeposit: refund.closingDeposit,
                    } }).send(
                    SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE | SEND_MODE_BOUNCE_ON_ACTION_FAIL,
                );
            }
        }
        InspectLaunchMint => {
            var storage = WalletStorageV2.load();
            assert (
                in.senderAddress == storage.minterAddress && msg.leg <= 1
            ) throw ERROR_NOT_VALID_WALLET;
            val cached = storage.launchReceipt();
            var delivered = false;
            var amount: coins = 0;
            if (cached != null) {
                val receipt = cached!.load();
                delivered = receipt.queryId == msg.leg + 1 && receipt.curve == msg.curve;
                amount = receipt.amount;
            }
            reserveToncoinsOnBalance(
                max(contract.getOriginalBalance() - in.valueCoins, 0),
                RESERVE_MODE_EXACT_AMOUNT | RESERVE_MODE_BOUNCE_ON_ACTION_FAIL,
            );
            createMessage({ bounce: false, dest: in.senderAddress, value: 0, body: LaunchMintInspection {
                    queryId: msg.queryId,
                    leg: msg.leg,
                    delivered,
                    amount,
                } }).send(SEND_MODE_CARRY_ALL_BALANCE | SEND_MODE_BOUNCE_ON_ACTION_FAIL);
        }
        ProbeLaunchSettlement => {
            assert (msg.leg <= 1) throw Errors.InvalidMessage;
            val storage = WalletStorageV2.load();
            val cached = storage.launchReceipt();
            if (cached != null) {
                val receipt = cached!.load();
                assert (receipt.curve == in.senderAddress) throw ERROR_NOT_OWNER;
                replyLaunchSettlement(
                    in.senderAddress,
                    msg.queryId,
                    msg.leg,
                    receipt.queryId == msg.leg + 1,
                    receipt.amount,
                    in.valueCoins,
                    0,
                );
            } else {
                replyLaunchSettlement(
                    in.senderAddress,
                    msg.queryId,
                    msg.leg,
                    false,
                    0,
                    in.valueCoins,
                    0,
                );
            }
        }
        InternalLaunchMint => {
            var storage = WalletStorageV2.load();
            assert (in.senderAddress == storage.minterAddress) throw ERROR_NOT_VALID_WALLET;
            assert (msg.jettonAmount > 0) throw Errors.InvalidMessage;
            assert (msg.queryId == (msg.protect ? 1 : 2)) throw Errors.InvalidMessage;
            assert (storage.launchReceipt() == null) throw Errors.InvalidOp;
            if (msg.protect) {
                assert (
                    storage.ownerAddress == msg.curve && !storage.isCurveWallet()
                ) throw Errors.InvalidOp;
                storage.protection = beginCell().storeBool(true).toSlice();
            }
            storage.jettonBalance += msg.jettonAmount;
            storage.setLaunchReceipt({ queryId: msg.queryId, amount: msg.jettonAmount, curve: msg.curve });
            storage.save();
            val prior = max(contract.getOriginalBalance() - in.valueCoins, 0);
            reserveToncoinsOnBalance(
                max(prior, walletStorageReserve()),
                RESERVE_MODE_EXACT_AMOUNT | RESERVE_MODE_BOUNCE_ON_ACTION_FAIL,
            );
            createMessage({ bounce: false, dest: msg.curve, value: 0, body: MintDelivered {
                    queryId: msg.queryId,
                    amount: msg.jettonAmount,
                } }).send(SEND_MODE_CARRY_ALL_BALANCE | SEND_MODE_BOUNCE_ON_ACTION_FAIL);
        }
        InternalCurveMint => {
            receiveTokens(
                in.senderAddress,
                in.valueCoins,
                InternalTransferStep {
                    queryId: msg.queryId,
                    jettonAmount: msg.jettonAmount,
                    transferInitiator: null,
                    sendExcessesTo: null,
                    forwardTonAmount: ton("0.05"),
                    forwardPayload: beginCell().storeUint(0, 1).toSlice(),
                },
                false,
                true,
                in.originalForwardFee,
            );
        }
        InternalTransferStep => {
            receiveTokens(
                in.senderAddress,
                in.valueCoins,
                msg,
                false,
                false,
                in.originalForwardFee,
            );
        }
        InternalTransferTracked => {
            receiveTokens(
                in.senderAddress,
                in.valueCoins,
                InternalTransferStep {
                    queryId: msg.queryId,
                    jettonAmount: msg.jettonAmount,
                    transferInitiator: msg.transferInitiator,
                    sendExcessesTo: msg.sendExcessesTo,
                    forwardTonAmount: msg.forwardTonAmount,
                    forwardPayload: msg.forwardPayload,
                },
                true,
                false,
                in.originalForwardFee,
            );
        }

        AskToTransfer => {
            msg.forwardPayload.checkIsCorrectTlbEither();
            assert (
                msg.transferRecipient.getWorkchain() == MY_WORKCHAIN
            ) throw ERROR_WRONG_WORKCHAIN;
            checkWalletTransferBudget(
                in.valueCoins,
                msg.forwardTonAmount,
                in.originalForwardFee,
            );

            var storage = lazy WalletStorageV2.load();
            assert (in.senderAddress == storage.ownerAddress) throw ERROR_NOT_OWNER;
            assert (storage.jettonBalance >= msg.jettonAmount) throw ERROR_BALANCE_ERROR;
            storage.jettonBalance -= msg.jettonAmount;
            storage.save();

            val deployMsg = createMessage({
                bounce: BounceMode.Only256BitsOfBody,
                dest: calcDeployedJettonWallet(
                    msg.transferRecipient,
                    storage.minterAddress,
                    contract.getCode(),
                ),
                value: 0,
                body: InternalTransferStep {
                    queryId: msg.queryId,
                    jettonAmount: msg.jettonAmount,
                    transferInitiator: storage.ownerAddress,
                    sendExcessesTo: msg.sendExcessesTo,
                    forwardTonAmount: msg.forwardTonAmount,
                    forwardPayload: msg.forwardPayload,
                },
            });
            deployMsg.send(
                SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE | SEND_MODE_BOUNCE_ON_ACTION_FAIL,
            );
        }

        AskToTransferTracked => {
            msg.forwardPayload.checkIsCorrectTlbEither();
            assert (
                msg.transferRecipient.getWorkchain() == MY_WORKCHAIN
            ) throw ERROR_WRONG_WORKCHAIN;
            checkWalletTransferBudget(
                in.valueCoins,
                msg.forwardTonAmount + ton("0.01"),
                in.originalForwardFee,
            );

            var storage = lazy WalletStorageV2.load();
            assert (in.senderAddress == storage.ownerAddress) throw ERROR_NOT_OWNER;
            assert (storage.jettonBalance >= msg.jettonAmount) throw ERROR_BALANCE_ERROR;
            storage.jettonBalance -= msg.jettonAmount;
            if (storage.isCurveWallet()) {
                val generation = migrationRefundGeneration(msg.customPayload);
                assert (generation != null) throw Errors.InvalidMessage;
                storage.setRefund({ pool: msg.transferRecipient, queryId: msg.queryId, amount: msg.jettonAmount, depositGeneration: generation! });
            }
            storage.save();

            val deployMsg = createMessage({
                bounce: BounceMode.Only256BitsOfBody,
                dest: calcDeployedJettonWallet(
                    msg.transferRecipient,
                    storage.minterAddress,
                    contract.getCode(),
                ),
                value: 0,
                body: InternalTransferTracked {
                    queryId: msg.queryId,
                    jettonAmount: msg.jettonAmount,
                    transferInitiator: storage.ownerAddress,
                    sendExcessesTo: msg.sendExcessesTo,
                    forwardTonAmount: msg.forwardTonAmount,
                    forwardPayload: msg.forwardPayload,
                },
            });
            deployMsg.send(
                SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE | SEND_MODE_BOUNCE_ON_ACTION_FAIL,
            );
        }

        AskToBurnTracked => {
            checkWalletBurnBudget(in.valueCoins);
            var storage = WalletStorageV2.load();
            assert (in.senderAddress == storage.ownerAddress) throw ERROR_NOT_OWNER;
            assert (
                msg.jettonAmount > 0 && storage.jettonBalance >= msg.jettonAmount
            ) throw ERROR_BALANCE_ERROR;
            storage.jettonBalance -= msg.jettonAmount;
            storage.save();
            createMessage({ bounce: true, dest: storage.minterAddress, value: 0, body: BurnNotificationTracked {
                    queryId: msg.queryId,
                    jettonAmount: msg.jettonAmount,
                    burnInitiator: storage.ownerAddress,
                } }).send(
                SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE | SEND_MODE_BOUNCE_ON_ACTION_FAIL,
            );
        }
        AskToBurn => {
            checkWalletBurnBudget(in.valueCoins);

            var storage = lazy WalletStorageV2.load();
            assert (in.senderAddress == storage.ownerAddress) throw ERROR_NOT_OWNER;
            assert (storage.jettonBalance >= msg.jettonAmount) throw ERROR_BALANCE_ERROR;
            storage.jettonBalance -= msg.jettonAmount;
            storage.save();

            val notifyMinterMsg = createMessage({
                bounce: BounceMode.Only256BitsOfBody,
                dest: storage.minterAddress,
                value: 0,
                body: BurnNotificationForMinter {
                    queryId: msg.queryId,
                    jettonAmount: msg.jettonAmount,
                    burnInitiator: storage.ownerAddress,
                    sendExcessesTo: msg.sendExcessesTo,
                },
            });
            notifyMinterMsg.send(
                SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE | SEND_MODE_BOUNCE_ON_ACTION_FAIL,
            );
        }

        TopUpTons => {}

        else => throw 0xFFFF,
    }
}

get fun get_wallet_data(): JettonWalletDataReply {
    val storage = lazy WalletStorageV2.load();

    return {
        jettonBalance: storage.jettonBalance,
        ownerAddress: storage.ownerAddress,
        minterAddress: storage.minterAddress,
        jettonWalletCode: contract.getCode(),
    };
}

fun receiveTokens(
    sender: address,
    value: coins,
    msg: InternalTransferStep,
    tracked: bool,
    protect: bool = false,
    fwdFee: coins = 0,
) {
    var storage = lazy WalletStorageV2.load();
    if (protect) {
        assert (sender == storage.minterAddress) throw ERROR_NOT_VALID_WALLET;
        assert (!storage.isCurveWallet()) throw Errors.InvalidOp;
        val receipt = storage.launchReceipt();
        storage.protection = beginCell().storeBool(true).toSlice();
        if (receipt != null) {
            storage.setLaunchReceipt(receipt!.load());
        }
    }
    if (sender != storage.minterAddress) {
        assert (
            sender ==
            calcAddressOfJettonWallet(
                msg.transferInitiator!,
                storage.minterAddress,
                contract.getCode(),
            )
        ) throw ERROR_NOT_VALID_WALLET;
    }
    var pending = storage.isCurveWallet()
        ? storage.refund()
        : CurveWalletRefund {
            pool: null,
            queryId: 0,
            amount: 0,
        };
    // DeDust may return a rejected leg without funding a sell notification.
    val fromPendingPool = !pending.received && pending.pool != null &&
        msg.transferInitiator != null &&
        msg.transferInitiator == pending.pool;
    val (contextual, late, generation) = storage.isCurveWallet() && fromPendingPool
        ? migrationPayoutContext(msg.forwardPayload)
        : (false, false, null as uint64?);
    val sameGeneration = generation != null && generation == pending.depositGeneration;
    val poolRefund = fromPendingPool && msg.jettonAmount == pending.amount &&
        (contextual
            ? sameGeneration && (late || msg.queryId == pending.queryId)
            : msg.queryId == pending.queryId);
    if (contextual && fromPendingPool) {
        assert (poolRefund) throw Errors.NotEnoughGas;
    }
    if (storage.isCurveWallet() && sender != storage.minterAddress && !poolRefund) {
        assert (
            msg.forwardTonAmount >= minimumCurveSellNotification(fwdFee)
        ) throw Errors.NotEnoughGas;
    }
    storage.jettonBalance += msg.jettonAmount;
    if (poolRefund) {
        pending.received = true;
        pending.closingDeposit = late;
        storage.setRefund(pending);
    }
    storage.save();
    val initiator = protect ? storage.ownerAddress : msg.transferInitiator;
    val excessesTo = protect ? storage.ownerAddress : msg.sendExcessesTo;

    if (poolRefund) {
        createMessage({ bounce: false, dest: storage.ownerAddress, value: ton("0.01"), body: MigrationJettonRefund {
                queryId: pending.queryId,
                depositGeneration: pending.depositGeneration,
                amount: msg.jettonAmount,
                closingDeposit: late,
            } }).send(SEND_MODE_PAY_FEES_SEPARATELY | SEND_MODE_BOUNCE_ON_ACTION_FAIL);
    } else if (msg.forwardTonAmount != 0) {
        val notifyOwnerMsg = createMessage({
            bounce: BounceMode.NoBounce,
            dest: storage.ownerAddress,
            value: msg.forwardTonAmount,
            body: TransferNotificationForRecipient {
                queryId: msg.queryId,
                jettonAmount: msg.jettonAmount,
                transferInitiator: initiator,
                forwardPayload: msg.forwardPayload,
            },
        });
        notifyOwnerMsg.send(
            SEND_MODE_PAY_FEES_SEPARATELY | SEND_MODE_BOUNCE_ON_ACTION_FAIL,
        );
    }

    if ((tracked || sender == storage.minterAddress) && initiator != null && msg.jettonAmount > 0) {
        if (tracked) {
            createMessage({
                bounce: false,
                dest: initiator!,
                value: ton("0.01"),
                body: TransferDelivered {
                    queryId: msg.queryId,
                    amount: msg.jettonAmount,
                },
            }).send(SEND_MODE_PAY_FEES_SEPARATELY | SEND_MODE_BOUNCE_ON_ACTION_FAIL);
        } else {
            createMessage({
                bounce: false,
                dest: initiator!,
                value: ton("0.01"),
                body: MintDelivered {
                    queryId: msg.queryId,
                    amount: msg.jettonAmount,
                },
            }).send(SEND_MODE_PAY_FEES_SEPARATELY | SEND_MODE_BOUNCE_ON_ACTION_FAIL);
        }
    }
    if (excessesTo != null) {
        val toLeaveOnBalance = contract.getOriginalBalance() - value +
            contract.getStorageDuePayment();
        reserveGramsOnBalance(
            max(toLeaveOnBalance, walletStorageReserve()),
            RESERVE_MODE_AT_MOST,
        );

        val excessesMsg = createMessage({
            bounce: BounceMode.NoBounce,
            dest: excessesTo,
            value: 0,
            body: ReturnExcessesBack { queryId: msg.queryId },
        });
        // Storage is reserved before forwarding the remaining balance.
        excessesMsg.send(SEND_MODE_CARRY_ALL_BALANCE | SEND_MODE_IGNORE_ERRORS);
    }
}

get fun get_min_sell_notification(): coins {
    return WalletStorageV2.load().isCurveWallet() ? minimumCurveSellNotification() : 0;
}
