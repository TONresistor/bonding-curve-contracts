import "@stdlib/exotic-cells"
import "bonding-messages"
import "bonding-storage"
import "wallet-messages"

const DEDUST_POOL_V2_LIBRARY_HASH: uint256 = 0x6045e67b617e73486aac445cfcad0dbead6d315ccc8f4aede3f2e23ad14da4b0

const DEDUST_CPMM_V2_OP_INIT: uint32 = 0xde8402ce

const DEDUST_CPMM_V2_OP_PAY_NATIVE: uint32 = 0xa5a7cbf8

const DEDUST_CPMM_V2_OP_PAY_JETTON: uint32 = 0xcbc33949

const DEDUST_CPMM_V2_OP_DEPOSIT_PAYLOAD: uint32 = 0xc9a015da

const DEDUST_ASSET_NATIVE: uint4 = 0b0000
const DEDUST_ASSET_JETTON: uint4 = 0b0001

const DEDUST_POOL_BASE_FEE_BPS: uint16 = 100

const DEDUST_POOL_CREATOR_FEE_BPS: uint16 = 100

const DEDUST_LOCKED_LP_SHARE_BPS: uint16 = 10000

const DEDUST_CPMM_V2_PAY_NATIVE_GAS: coins = ton("0.15")

const DEDUST_CPMM_V2_JETTON_TRANSFER_VALUE: coins = ton("0.25")

const DEDUST_CPMM_V2_JETTON_FORWARD_TON: coins = ton("0.2")

const DEDUST_GRADUATE_GAS_BUDGET: coins = ton("0.8")

// Minimum a caller attaches to ClaimLockedLpFees; all of it funds the pool's claim round trip.
const LOCKED_LP_FEE_CLAIM_VALUE: coins = grams("0.3")

fun buildNativeAsset(): slice {
    return beginCell().storeUint(DEDUST_ASSET_NATIVE, 4).toSlice();
}

fun buildJettonAsset(minterAddr: address): slice {
    val (wc, hash) = minterAddr.getWorkchainAndHash();
    return beginCell()
        .storeUint(DEDUST_ASSET_JETTON, 4)
        .storeInt(wc, 8)
        .storeUint(hash, 256)
        .toSlice();
}

fun buildEmptyExtendedPayoutConfig(excessesTo: address): cell {
    return beginCell()
        .storeUint(0, 2)
        .storeCoins(0)
        .storeMaybeRef(null)
        .storeBool(false)
        .storeUint(0, 2)
        .storeCoins(0)
        .storeMaybeRef(null)
        .storeBool(false)
        .storeAddress(excessesTo)
        .endCell();
}

// BasicPayoutConfig: both assets go to destination with no extra gas or payload.
fun buildBasicPayoutConfig(destination: address, excessesTo: address): cell {
    return beginCell()
        .storeAddress(destination)
        .storeCoins(0)
        .storeMaybeRef(null)
        .storeBool(false)
        .storeAddress(excessesTo)
        .endCell();
}

fun buildDepositPayload(amountX: coins, amountY: coins): Cell<DedustDepositPayload> {
    val p: DedustDepositPayload = {
        amountX,
        amountY,
        minimalLiquidity: 0,
        lockedLiquidityShare: DEDUST_LOCKED_LP_SHARE_BPS,
    };
    return p.toCell();
}

const DEFAULT_POOL_CONTROLLER: address = address("UQAzZk-YE-C_2TaxMzNi71upLfwLYBWRpWCK6M1vhbAOtJ5S")

const DEDUST_FEE_IN_BOTH: uint2 = 0b00

// DedustV2CpmmActivationInitiator: only a deposit initiated by this address opens deposits.
const DEDUST_ACTIVATION_INITIATOR: uint8 = 2

fun buildCpmmV2PoolCode(): cell {
    return beginCell()
        .storeInt(ExoticCellType.LibraryReference, 8)
        .storeUint(DEDUST_POOL_V2_LIBRARY_HASH, 256)
        .endCellSpecial();
}

// Deposits stay closed until the curve's own deposit lands, so nobody can seed the pool at
// another price between our InitPool and our deposit legs. Swaps need no gate: an empty pool
// rejects them (ZeroLiquidity), and an initiator swap gate would only open on a curve swap.
fun buildCpmmV2PoolConfig(
    jettonMinter: address,
    creator: address,
    creatorBps: int,
    curve: address,
): cell {
    val depositActivation = beginCell()
        .storeUint(DEDUST_ACTIVATION_INITIATOR, 8)
        .storeAddress(curve)
        .endCell();
    val (_, minterHash) = jettonMinter.getWorkchainAndHash();
    var resolvers: map<uint256, address> = [];
    resolvers.set(minterHash, curve);
    return beginCell()
        .storeUint(0, 2)
        .storeAddress(jettonMinter)
        .storeAddress(creator)
        .storeUint(poolBaseFeeBps(creatorBps), 16)
        .storeUint(5000, 16)
        .storeMaybeRef(depositActivation)
        .storeBool(false)
        .storeUint(DEDUST_FEE_IN_BOTH, 2)
        .storeDict(resolvers.toLowLevelDict())
        .storeBool(false)
        .endCell();
}

fun buildCpmmV2PoolFees(): cell {
    return beginCell()
        .storeCoins(0)
        .storeCoins(0)
        .storeCoins(0)
        .storeCoins(0)
        .storeUint(0, 5)
        .storeUint(0, 5)
        .endCell();
}

fun buildCpmmV2PoolExtra(): cell {
    return beginCell()
        .storeAddress(DEFAULT_POOL_CONTROLLER)
        .storeBool(false)
        .storeBool(false)
        .storeBool(false)
        .endCell();
}

fun buildCpmmV2PoolStorage(
    jettonMinter: address,
    creator: address,
    creatorBps: int,
    curve: address,
): cell {
    return beginCell()
        .storeRef(buildCpmmV2PoolConfig(jettonMinter, creator, creatorBps, curve))
        .storeRef(buildCpmmV2PoolFees())
        .storeRef(buildCpmmV2PoolExtra())
        .storeBool(false)
        .storeUint(0, 2)
        .storeBool(false)
        .storeBool(false)
        .storeCoins(0)
        .storeCoins(0)
        .storeCoins(0)
        .endCell();
}

fun calcDeployedCpmmV2Pool(
    jettonMinter: address,
    creator: address,
    creatorBps: int,
    curve: address,
): AutoDeployAddress {
    return {
        workchain: 0,
        stateInit: {
            code: buildCpmmV2PoolCode(),
            data: buildCpmmV2PoolStorage(jettonMinter, creator, creatorBps, curve),
        },
    };
}

// Fee is inclusive: total rate = base / (10000 + base). DeDust takes 20%;
// split the remaining 80% equally between LPs and our creator/protocol collector.
fun poolBaseFeeBps(creatorBps: int): int {
    val target = 2 * (creatorBps + 10);
    return (10000 * target + 8000 - target - 1) / (8000 - target);
}

fun effectiveFeeRates(creatorBps: int): FeeRatesReply {
    val base = poolBaseFeeBps(creatorBps);
    val combined = base * 400000000 / (10000 + base);
    val protocol = combined * 10 / (creatorBps + 10);
    return {
        curveProtocolBps: 100,
        curveCreatorBps: creatorBps,
        poolBaseFeeBps: base,
        poolCreatorAllocationBps: 5000,
        poolProtocolPpb: protocol,
        poolCreatorPpb: combined - protocol,
        poolLpPpb: combined,
        dedustPpb: base * 200000000 / (10000 + base),
    };
}

// Position layout and shard placement match the pinned DeDust library.
fun calcMigrationPosition(pool: address, owner: address): address {
    val code = beginCell()
        .storeInt(ExoticCellType.LibraryReference, 8)
        .storeUint(0xdd82f24db614798ee7c579f8b3f07f0645d06d65cede368d80d0d74b180d2dd6, 256)
        .endCellSpecial();
    val fees = beginCell().storeUint(0, 26).endCell();
    val data = beginCell()
        .storeAddress(pool)
        .storeAddress(owner)
        .storeCoins(0)
        .storeCoins(0)
        .storeRef(fees)
        .storeMaybeRef(null)
        .endCell();
    val position: AutoDeployAddress = {
        workchain: 0,
        stateInit: { code, data },
        toShard: { fixedPrefixLength: 8, closeTo: pool },
    };
    return position.calculateAddress();
}

fun buildMigrationPayoutConfig(excessesTo: address, depositGeneration: uint64 = 0): cell {
    val context: cell? = depositGeneration == 0
        ? null
        : MigrationDepositRefundContext { depositGeneration }.toCell() as cell;
    // Notify the curve after liquidity is credited.
    return beginCell()
        .storeUint(0, 2)
        .storeCoins(ton("0.03"))
        .storeMaybeRef(null)
        .storeBool(false)
        .storeUint(0, 2)
        .storeCoins(0)
        .storeMaybeRef(context)
        .storeBool(context != null)
        .storeAddress(excessesTo)
        .endCell();
}

fun migrationMinimumLiquidity(x: coins, y: coins): coins {
    val product = x * y;
    var result = product;
    var next = (product + 1) / 2;
    while (next < result) {
        result = next;
        next = (product / next + next) / 2;
    }
    return result;
}
