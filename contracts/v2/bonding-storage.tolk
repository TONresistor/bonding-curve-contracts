import "fee-storage"

enum LaunchSettlementPhase: uint8 {
    WaitingMints = 0
    WaitingServices = 1
    Ready = 2
    Finalizing = 3
    Complete = 4
    Cancelled = 5
}

struct LaunchSettlement {
    queryId: uint64
    preExistingBalance: coins
    phase: LaunchSettlementPhase
    factoryConfirmed: bool = false
    confirmInFlight: bool = false
    dropInFlight: bool = false
    retainedBufferLimit: coins = 0
    recoveryId: uint64 = 0
    recoveryPending: uint5 = 0
    mintResolving: uint2 = 0
}

struct LaunchSettlementReply {
    settlement: LaunchSettlement?
    curveReceived: bool
    devReceived: bool
    adminDropped: bool
    minimumRetryValue: coins
    retainedBuffer: coins
}

struct CreationQuote {
    minimumCreateValue: coins
    protocolFee: coins
    migrationPrefund: coins
    operatingReserves: coins
    executionBudget: coins
}

struct MigrationProgress {
    nativeQueryId: uint64
    jettonQueryId: uint64
    tonAmount: coins
    jettonAmount: coins
    nativeRetry: bool
    jettonRetry: bool
    depositGeneration: uint64 = 1
    closingDeposit: bool = false
    refundCheckId: uint64 = 0
    pendingNativeRefund: bool = false
    pendingJettonRefund: bool = false
    pendingDepositClose: bool = false
}

const CURVE_STATE_MIGRATION_RETRY: uint8 = 6
const CURVE_STATE_AWAITING_LIQUIDITY: uint8 = 7

struct LaunchOptions {
    supply: coins
    creatorFeeBps: uint16
    devBuyAmount: coins
    minDevTokens: coins
    graduationThreshold: coins = ton("2000")
    soldSupplyBps: uint16 = 8333
    minBuyBps: uint16 = 0 // Reserved in the wire format; new launches require zero.
    maxBuyBps: uint16 = 0
    beneficiaries: Cell<FeeBeneficiaries>? = null
    buybackBurn: bool = false
}

struct LaunchProgress {
    protocolTreasury: address?
    curveReceived: bool
    devReceived: bool
    devTokens: coins
    creatorAccrued: coins
}

const CURVE_STATE_CANCELLED: uint8 = 5

const CURVE_STATE_INITIALIZING: uint8 = 0
const CURVE_STATE_TRADING: uint8 = 1
const CURVE_STATE_GRADUATING: uint8 = 2
const CURVE_STATE_MIGRATED: uint8 = 3
const CURVE_STATE_FROZEN: uint8 = 4

enum LaunchStatus: uint8 {
    Initializing = 0
    Trading = 1
    Migrating = 2
    Migrated = 3
    Cancelled = 4
}

fun launchStatus(state: uint8): LaunchStatus {
    if (state == CURVE_STATE_INITIALIZING) {
        return LaunchStatus.Initializing;
    }
    if (state == CURVE_STATE_TRADING) {
        return LaunchStatus.Trading;
    }
    if (state == CURVE_STATE_MIGRATED) {
        return LaunchStatus.Migrated;
    }
    if (state == CURVE_STATE_CANCELLED) {
        return LaunchStatus.Cancelled;
    }
    assert (
        state == CURVE_STATE_FROZEN || state == CURVE_STATE_GRADUATING ||
        state == CURVE_STATE_MIGRATION_RETRY ||
        state == CURVE_STATE_AWAITING_LIQUIDITY
    ) throw 49;
    return LaunchStatus.Migrating;
}

struct MasterStorage {
    admin: address
    nextAdmin: address?
    treasury: address
    totalLaunches: uint64
    feesBalance: coins
    launches: map<uint256, uint2> = []
}

fun MasterStorage.load(): MasterStorage {
    return MasterStorage.fromCell(contract.getData());
}

fun MasterStorage.save(self) {
    contract.setData(self.toCell());
}

struct LaunchConfig {
    master: address
    creator: address
    salt: uint64
    curveSupply: coins
    dexReserveSupply: coins
    graduationThreshold: coins
    options: Cell<LaunchOptions>
}

struct BondingCurveStorage {
    state: uint8
    jettonMinter: address?
    virtualTonReserve: coins
    realTonReserve: coins
    curveJettonBalance: coins
    feeAccrued: coins
    migrationReserve: coins
    config: Cell<LaunchConfig>

    dropAdminPending: bool

    // Unused compatibility field; always zero.
    pendingBuyTonInNet: coins
    progress: Cell<LaunchProgress>
    migration: Cell<MigrationProgress>? = null
    settlement: Cell<LaunchSettlement>? = null
}

fun BondingCurveStorage.load(): BondingCurveStorage {
    return BondingCurveStorage.fromCell(contract.getData());
}

fun BondingCurveStorage.save(self) {
    contract.setData(self.toCell());
}

struct MasterDataReply {
    admin: address
    nextAdmin: address?
    treasury: address
    totalLaunches: uint64
    feesBalance: coins
}

struct BondingCurveDataReply {
    state: uint8
    creator: address
    salt: uint64
    jettonMinter: address?
    virtualTonReserve: coins
    realTonReserve: coins
    curveJettonBalance: coins
    curveSupply: coins
    dexReserveSupply: coins
    graduationThreshold: coins
    feeAccrued: coins
    migrationReserve: coins
    dropAdminPending: bool
    // Unused compatibility field; always zero.
    pendingBuyTonInNet: coins
}

struct FeeRatesReply {
    curveProtocolBps: int
    curveCreatorBps: int
    poolBaseFeeBps: int
    poolCreatorAllocationBps: int
    // Parts per billion of trade input, rounded down; actual trades round in asset units.
    poolProtocolPpb: int
    poolCreatorPpb: int
    poolLpPpb: int
    dedustPpb: int
}

struct LaunchPreview {
    minimumCreateValue: coins
    migrationPrefund: coins
    minBuyTokens: coins
    maxBuyTokens: coins
    virtualTonReserve: coins
    graduationThreshold: coins
    soldTokens: coins
    poolTon: coins
    poolTokens: coins
    remainingTokens: coins
    initialPriceNanoPerBillion: int
    graduationPriceNanoPerBillion: int
}
