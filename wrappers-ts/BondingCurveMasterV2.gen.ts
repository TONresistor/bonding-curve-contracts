// AUTO-GENERATED, do not edit
// It's a TypeScript wrapper for a BondingCurveMasterV2 contract in Tolk.
/* eslint-disable */

import * as c from '@ton/core';
import { beginCell, ContractProvider, Sender, SendMode } from '@ton/core';

// ————————————————————————————————————————————
//   predefined types and functions
//

type StoreCallback<T> = (obj: T, b: c.Builder) => void
type LoadCallback<T> = (s: c.Slice) => T

export type CellRef<T> = {
    ref: T
}

function makeCellFrom<T>(self: T, storeFn_T: StoreCallback<T>): c.Cell {
    let b = beginCell();
    storeFn_T(self, b);
    return b.endCell();
}

function loadAndCheckPrefix32(s: c.Slice, expected: number, structName: string): void {
    let prefix = s.loadUint(32);
    if (prefix !== expected) {
        throw new Error(`Incorrect prefix for '${structName}': expected 0x${expected.toString(16).padStart(8, '0')}, got 0x${prefix.toString(16).padStart(8, '0')}`);
    }
}

function lookupPrefix(s: c.Slice, expected: number, prefixLen: number): boolean {
    return s.remainingBits >= prefixLen && s.preloadUint(prefixLen) === expected;
}

function throwNonePrefixMatch(fieldPath: string): never {
    throw new Error(`Incorrect prefix for '${fieldPath}': none of variants matched`);
}

function storeCellRef<T>(cell: CellRef<T>, b: c.Builder, storeFn_T: StoreCallback<T>): void {
    let b_ref = c.beginCell();
    storeFn_T(cell.ref, b_ref);
    b.storeRef(b_ref.endCell());
}

function loadCellRef<T>(s: c.Slice, loadFn_T: LoadCallback<T>): CellRef<T> {
    let s_ref = s.loadRef().beginParse();
    return { ref: loadFn_T(s_ref) };
}

function storeTolkNullable<T>(v: T | null, b: c.Builder, storeFn_T: StoreCallback<T>): void {
    if (v === null) {
        b.storeUint(0, 1);
    } else {
        b.storeUint(1, 1);
        storeFn_T(v, b);
    }
}

// ————————————————————————————————————————————
//   parse get methods result from a TVM stack
//

class StackReader {
    constructor(private tuple: c.TupleItem[]) {
    }

    static fromGetMethod(expectedN: number, getMethodResult: { stack: c.TupleReader }): StackReader {
        let tuple = [] as c.TupleItem[];
        while (getMethodResult.stack.remaining) {
            tuple.push(getMethodResult.stack.pop());
        }
        if (tuple.length !== expectedN) {
            throw new Error(`expected ${expectedN} stack width, got ${tuple.length}`);
        }
        return new StackReader(tuple);
    }

    private popExpecting<ItemT>(itemType: string): ItemT {
        const item = this.tuple.shift();
        if (item?.type === itemType) {
            return item as ItemT;
        }
        throw new Error(`not '${itemType}' on a stack`);
    }

    private popCellLike(): c.Cell {
        const item = this.tuple.shift();
        if (item && (item.type === 'cell' || item.type === 'slice' || item.type === 'builder')) {
            return item.cell;
        }
        throw new Error(`not cell/slice on a stack`);
    }

    readBigInt(): bigint {
        return this.popExpecting<c.TupleItemInt>('int').value;
    }

    readBoolean(): boolean {
        return this.popExpecting<c.TupleItemInt>('int').value !== 0n;
    }

    readCell(): c.Cell {
        return this.popCellLike();
    }

    readSlice(): c.Slice {
        return this.popCellLike().beginParse();
    }

    readNullable<T>(readFn_T: (r: StackReader) => T): T | null {
        if (this.tuple[0].type === 'null') {
            this.tuple.shift();
            return null;
        }
        return readFn_T(this);
    }
}

// ————————————————————————————————————————————
//   auto-generated serializers to/from cells
//

type coins = bigint

type uint2 = bigint
type uint3 = bigint
type uint16 = bigint
type uint64 = bigint
type uint256 = bigint

/**
 > struct (0xa0a0b082) LaunchConfirmed {
 >     queryId: uint64
 > }
 */
export interface LaunchConfirmed {
    readonly $: 'LaunchConfirmed'
    queryId: uint64
}

export const LaunchConfirmed = {
    PREFIX: 0xa0a0b082,

    create(args: {
        queryId: uint64
    }): LaunchConfirmed {
        return {
            $: 'LaunchConfirmed',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchConfirmed {
        loadAndCheckPrefix32(s, 0xa0a0b082, 'LaunchConfirmed');
        return {
            $: 'LaunchConfirmed',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: LaunchConfirmed, b: c.Builder): void {
        b.storeUint(0xa0a0b082, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: LaunchConfirmed): c.Cell {
        return makeCellFrom<LaunchConfirmed>(self, LaunchConfirmed.store);
    }
}

/**
 > struct (0xa0a0b084) FinalizeLaunch {
 >     queryId: uint64
 > }
 */
export interface FinalizeLaunch {
    readonly $: 'FinalizeLaunch'
    queryId: uint64
}

export const FinalizeLaunch = {
    PREFIX: 0xa0a0b084,

    create(args: {
        queryId: uint64
    }): FinalizeLaunch {
        return {
            $: 'FinalizeLaunch',
            ...args
        }
    },
    fromSlice(s: c.Slice): FinalizeLaunch {
        loadAndCheckPrefix32(s, 0xa0a0b084, 'FinalizeLaunch');
        return {
            $: 'FinalizeLaunch',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: FinalizeLaunch, b: c.Builder): void {
        b.storeUint(0xa0a0b084, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: FinalizeLaunch): c.Cell {
        return makeCellFrom<FinalizeLaunch>(self, FinalizeLaunch.store);
    }
}

/**
 > struct (0xa0a0b001) CreateLaunch {
 >     queryId: uint64
 >     metadata: cell
 >     salt: uint64
 >     options: Cell<LaunchOptions>
 > }
 */
export interface CreateLaunch {
    readonly $: 'CreateLaunch'
    queryId: uint64
    metadata: c.Cell
    salt: uint64
    options: CellRef<LaunchOptions>
}

export const CreateLaunch = {
    PREFIX: 0xa0a0b001,

    create(args: {
        queryId: uint64
        metadata: c.Cell
        salt: uint64
        options: CellRef<LaunchOptions>
    }): CreateLaunch {
        return {
            $: 'CreateLaunch',
            ...args
        }
    },
    fromSlice(s: c.Slice): CreateLaunch {
        loadAndCheckPrefix32(s, 0xa0a0b001, 'CreateLaunch');
        return {
            $: 'CreateLaunch',
            queryId: s.loadUintBig(64),
            metadata: s.loadRef(),
            salt: s.loadUintBig(64),
            options: loadCellRef<LaunchOptions>(s, LaunchOptions.fromSlice),
        }
    },
    store(self: CreateLaunch, b: c.Builder): void {
        b.storeUint(0xa0a0b001, 32);
        b.storeUint(self.queryId, 64);
        b.storeRef(self.metadata);
        b.storeUint(self.salt, 64);
        storeCellRef<LaunchOptions>(self.options, b, LaunchOptions.store);
    },
    toCell(self: CreateLaunch): c.Cell {
        return makeCellFrom<CreateLaunch>(self, CreateLaunch.store);
    }
}

/**
 > struct (0xa0a0a002) ChangeMasterAdmin {
 >     queryId: uint64
 >     newAdmin: address
 > }
 */
export interface ChangeMasterAdmin {
    readonly $: 'ChangeMasterAdmin'
    queryId: uint64
    newAdmin: c.Address
}

export const ChangeMasterAdmin = {
    PREFIX: 0xa0a0a002,

    create(args: {
        queryId: uint64
        newAdmin: c.Address
    }): ChangeMasterAdmin {
        return {
            $: 'ChangeMasterAdmin',
            ...args
        }
    },
    fromSlice(s: c.Slice): ChangeMasterAdmin {
        loadAndCheckPrefix32(s, 0xa0a0a002, 'ChangeMasterAdmin');
        return {
            $: 'ChangeMasterAdmin',
            queryId: s.loadUintBig(64),
            newAdmin: s.loadAddress(),
        }
    },
    store(self: ChangeMasterAdmin, b: c.Builder): void {
        b.storeUint(0xa0a0a002, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.newAdmin);
    },
    toCell(self: ChangeMasterAdmin): c.Cell {
        return makeCellFrom<ChangeMasterAdmin>(self, ChangeMasterAdmin.store);
    }
}

/**
 > struct (0xa0a0a003) ClaimMasterAdmin {
 >     queryId: uint64
 > }
 */
export interface ClaimMasterAdmin {
    readonly $: 'ClaimMasterAdmin'
    queryId: uint64
}

export const ClaimMasterAdmin = {
    PREFIX: 0xa0a0a003,

    create(args: {
        queryId: uint64
    }): ClaimMasterAdmin {
        return {
            $: 'ClaimMasterAdmin',
            ...args
        }
    },
    fromSlice(s: c.Slice): ClaimMasterAdmin {
        loadAndCheckPrefix32(s, 0xa0a0a003, 'ClaimMasterAdmin');
        return {
            $: 'ClaimMasterAdmin',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: ClaimMasterAdmin, b: c.Builder): void {
        b.storeUint(0xa0a0a003, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: ClaimMasterAdmin): c.Cell {
        return makeCellFrom<ClaimMasterAdmin>(self, ClaimMasterAdmin.store);
    }
}

/**
 > struct (0xa0a0a004) ChangeTreasury {
 >     queryId: uint64
 >     newTreasury: address
 > }
 */
export interface ChangeTreasury {
    readonly $: 'ChangeTreasury'
    queryId: uint64
    newTreasury: c.Address
}

export const ChangeTreasury = {
    PREFIX: 0xa0a0a004,

    create(args: {
        queryId: uint64
        newTreasury: c.Address
    }): ChangeTreasury {
        return {
            $: 'ChangeTreasury',
            ...args
        }
    },
    fromSlice(s: c.Slice): ChangeTreasury {
        loadAndCheckPrefix32(s, 0xa0a0a004, 'ChangeTreasury');
        return {
            $: 'ChangeTreasury',
            queryId: s.loadUintBig(64),
            newTreasury: s.loadAddress(),
        }
    },
    store(self: ChangeTreasury, b: c.Builder): void {
        b.storeUint(0xa0a0a004, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.newTreasury);
    },
    toCell(self: ChangeTreasury): c.Cell {
        return makeCellFrom<ChangeTreasury>(self, ChangeTreasury.store);
    }
}

/**
 > struct (0xa0a0a005) WithdrawProtocolFees {
 >     queryId: uint64
 >     amount: coins
 > }
 */
export interface WithdrawProtocolFees {
    readonly $: 'WithdrawProtocolFees'
    queryId: uint64
    amount: coins
}

export const WithdrawProtocolFees = {
    PREFIX: 0xa0a0a005,

    create(args: {
        queryId: uint64
        amount: coins
    }): WithdrawProtocolFees {
        return {
            $: 'WithdrawProtocolFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): WithdrawProtocolFees {
        loadAndCheckPrefix32(s, 0xa0a0a005, 'WithdrawProtocolFees');
        return {
            $: 'WithdrawProtocolFees',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
        }
    },
    store(self: WithdrawProtocolFees, b: c.Builder): void {
        b.storeUint(0xa0a0a005, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
    },
    toCell(self: WithdrawProtocolFees): c.Cell {
        return makeCellFrom<WithdrawProtocolFees>(self, WithdrawProtocolFees.store);
    }
}

/**
 > struct (0xa0a0b006) DepositProtocolFees {
 >     queryId: uint64
 >     amount: coins
 >     creator: address
 >     salt: uint64
 >     options: Cell<LaunchOptions>
 > }
 */
export interface DepositProtocolFees {
    readonly $: 'DepositProtocolFees'
    queryId: uint64
    amount: coins
    creator: c.Address
    salt: uint64
    options: CellRef<LaunchOptions>
}

export const DepositProtocolFees = {
    PREFIX: 0xa0a0b006,

    create(args: {
        queryId: uint64
        amount: coins
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }): DepositProtocolFees {
        return {
            $: 'DepositProtocolFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): DepositProtocolFees {
        loadAndCheckPrefix32(s, 0xa0a0b006, 'DepositProtocolFees');
        return {
            $: 'DepositProtocolFees',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            options: loadCellRef<LaunchOptions>(s, LaunchOptions.fromSlice),
        }
    },
    store(self: DepositProtocolFees, b: c.Builder): void {
        b.storeUint(0xa0a0b006, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        storeCellRef<LaunchOptions>(self.options, b, LaunchOptions.store);
    },
    toCell(self: DepositProtocolFees): c.Cell {
        return makeCellFrom<DepositProtocolFees>(self, DepositProtocolFees.store);
    }
}

/**
 > struct (0xa0a0a014) ReinitializeCurve {
 >     queryId: uint64
 >     creator: address
 >     salt: uint64
 >     metadata: cell
 >     options: Cell<LaunchOptions>
 > }
 */
export interface ReinitializeCurve {
    readonly $: 'ReinitializeCurve'
    queryId: uint64
    creator: c.Address
    salt: uint64
    metadata: c.Cell
    options: CellRef<LaunchOptions>
}

export const ReinitializeCurve = {
    PREFIX: 0xa0a0a014,

    create(args: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        metadata: c.Cell
        options: CellRef<LaunchOptions>
    }): ReinitializeCurve {
        return {
            $: 'ReinitializeCurve',
            ...args
        }
    },
    fromSlice(s: c.Slice): ReinitializeCurve {
        loadAndCheckPrefix32(s, 0xa0a0a014, 'ReinitializeCurve');
        return {
            $: 'ReinitializeCurve',
            queryId: s.loadUintBig(64),
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            metadata: s.loadRef(),
            options: loadCellRef<LaunchOptions>(s, LaunchOptions.fromSlice),
        }
    },
    store(self: ReinitializeCurve, b: c.Builder): void {
        b.storeUint(0xa0a0a014, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        b.storeRef(self.metadata);
        storeCellRef<LaunchOptions>(self.options, b, LaunchOptions.store);
    },
    toCell(self: ReinitializeCurve): c.Cell {
        return makeCellFrom<ReinitializeCurve>(self, ReinitializeCurve.store);
    }
}

/**
 > struct (0xa0a0a015) TreasuryPayout {
 >     queryId: uint64
 >     amount: coins
 > }
 */
export interface TreasuryPayout {
    readonly $: 'TreasuryPayout'
    queryId: uint64
    amount: coins
}

export const TreasuryPayout = {
    PREFIX: 0xa0a0a015,

    create(args: {
        queryId: uint64
        amount: coins
    }): TreasuryPayout {
        return {
            $: 'TreasuryPayout',
            ...args
        }
    },
    fromSlice(s: c.Slice): TreasuryPayout {
        loadAndCheckPrefix32(s, 0xa0a0a015, 'TreasuryPayout');
        return {
            $: 'TreasuryPayout',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
        }
    },
    store(self: TreasuryPayout, b: c.Builder): void {
        b.storeUint(0xa0a0a015, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
    },
    toCell(self: TreasuryPayout): c.Cell {
        return makeCellFrom<TreasuryPayout>(self, TreasuryPayout.store);
    }
}

/**
 > struct (0xa0a0a010) InitializeCurve {
 >     queryId: uint64
 >     jettonMinter: address
 >     refundTo: address?
 >     protocolTreasury: address
 > }
 */
export interface InitializeCurve {
    readonly $: 'InitializeCurve'
    queryId: uint64
    jettonMinter: c.Address
    refundTo: c.Address | null
    protocolTreasury: c.Address
}

export const InitializeCurve = {
    PREFIX: 0xa0a0a010,

    create(args: {
        queryId: uint64
        jettonMinter: c.Address
        refundTo: c.Address | null
        protocolTreasury: c.Address
    }): InitializeCurve {
        return {
            $: 'InitializeCurve',
            ...args
        }
    },
    fromSlice(s: c.Slice): InitializeCurve {
        loadAndCheckPrefix32(s, 0xa0a0a010, 'InitializeCurve');
        return {
            $: 'InitializeCurve',
            queryId: s.loadUintBig(64),
            jettonMinter: s.loadAddress(),
            refundTo: s.loadMaybeAddress(),
            protocolTreasury: s.loadAddress(),
        }
    },
    store(self: InitializeCurve, b: c.Builder): void {
        b.storeUint(0xa0a0a010, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.jettonMinter);
        b.storeAddress(self.refundTo);
        b.storeAddress(self.protocolTreasury);
    },
    toCell(self: InitializeCurve): c.Cell {
        return makeCellFrom<InitializeCurve>(self, InitializeCurve.store);
    }
}

/**
 > struct (0xa0a0a012) Graduate {
 >     queryId: uint64
 > }
 */
export interface Graduate {
    readonly $: 'Graduate'
    queryId: uint64
}

export const Graduate = {
    PREFIX: 0xa0a0a012,

    create(args: {
        queryId: uint64
    }): Graduate {
        return {
            $: 'Graduate',
            ...args
        }
    },
    fromSlice(s: c.Slice): Graduate {
        loadAndCheckPrefix32(s, 0xa0a0a012, 'Graduate');
        return {
            $: 'Graduate',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: Graduate, b: c.Builder): void {
        b.storeUint(0xa0a0a012, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: Graduate): c.Cell {
        return makeCellFrom<Graduate>(self, Graduate.store);
    }
}

/**
 > struct LaunchInitializedEvent {
 >     status: LaunchStatus
 >     realTonReserve: coins
 >     curveJettonBalance: coins
 > }
 */
export interface LaunchInitializedEvent {
    readonly $: 'LaunchInitializedEvent'
    status: LaunchStatus
    realTonReserve: coins
    curveJettonBalance: coins
}

export const LaunchInitializedEvent = {
    create(args: {
        status: LaunchStatus
        realTonReserve: coins
        curveJettonBalance: coins
    }): LaunchInitializedEvent {
        return {
            $: 'LaunchInitializedEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchInitializedEvent {
        return {
            $: 'LaunchInitializedEvent',
            status: LaunchStatus.fromSlice(s),
            realTonReserve: s.loadCoins(),
            curveJettonBalance: s.loadCoins(),
        }
    },
    store(self: LaunchInitializedEvent, b: c.Builder): void {
        LaunchStatus.store(self.status, b);
        b.storeCoins(self.realTonReserve);
        b.storeCoins(self.curveJettonBalance);
    },
    toCell(self: LaunchInitializedEvent): c.Cell {
        return makeCellFrom<LaunchInitializedEvent>(self, LaunchInitializedEvent.store);
    }
}

/**
 > struct LaunchCreatedEvent {
 >     creator: address
 >     salt: uint64
 >     curveAddress: address
 >     minterAddress: address
 >     virtualTonReserve: coins
 > }
 */
export interface LaunchCreatedEvent {
    readonly $: 'LaunchCreatedEvent'
    creator: c.Address
    salt: uint64
    curveAddress: c.Address
    minterAddress: c.Address
    virtualTonReserve: coins
}

export const LaunchCreatedEvent = {
    create(args: {
        creator: c.Address
        salt: uint64
        curveAddress: c.Address
        minterAddress: c.Address
        virtualTonReserve: coins
    }): LaunchCreatedEvent {
        return {
            $: 'LaunchCreatedEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchCreatedEvent {
        return {
            $: 'LaunchCreatedEvent',
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            curveAddress: s.loadAddress(),
            minterAddress: s.loadAddress(),
            virtualTonReserve: s.loadCoins(),
        }
    },
    store(self: LaunchCreatedEvent, b: c.Builder): void {
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        b.storeAddress(self.curveAddress);
        b.storeAddress(self.minterAddress);
        b.storeCoins(self.virtualTonReserve);
    },
    toCell(self: LaunchCreatedEvent): c.Cell {
        return makeCellFrom<LaunchCreatedEvent>(self, LaunchCreatedEvent.store);
    }
}

/**
 > struct LaunchRolledBackEvent {
 >     refundTo: address
 >     curveAddress: address
 >     refundSent: bool
 >     refundAmount: coins
 > }
 */
export interface LaunchRolledBackEvent {
    readonly $: 'LaunchRolledBackEvent'
    refundTo: c.Address
    curveAddress: c.Address
    refundSent: boolean
    refundAmount: coins
}

export const LaunchRolledBackEvent = {
    create(args: {
        refundTo: c.Address
        curveAddress: c.Address
        refundSent: boolean
        refundAmount: coins
    }): LaunchRolledBackEvent {
        return {
            $: 'LaunchRolledBackEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchRolledBackEvent {
        return {
            $: 'LaunchRolledBackEvent',
            refundTo: s.loadAddress(),
            curveAddress: s.loadAddress(),
            refundSent: s.loadBoolean(),
            refundAmount: s.loadCoins(),
        }
    },
    store(self: LaunchRolledBackEvent, b: c.Builder): void {
        b.storeAddress(self.refundTo);
        b.storeAddress(self.curveAddress);
        b.storeBit(self.refundSent);
        b.storeCoins(self.refundAmount);
    },
    toCell(self: LaunchRolledBackEvent): c.Cell {
        return makeCellFrom<LaunchRolledBackEvent>(self, LaunchRolledBackEvent.store);
    }
}

/**
 > struct (0xa0a0b032) CancelLaunchFees {
 >     queryId: uint64
 >     creator: address
 >     salt: uint64
 >     options: Cell<LaunchOptions>
 > }
 */
export interface CancelLaunchFees {
    readonly $: 'CancelLaunchFees'
    queryId: uint64
    creator: c.Address
    salt: uint64
    options: CellRef<LaunchOptions>
}

export const CancelLaunchFees = {
    PREFIX: 0xa0a0b032,

    create(args: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }): CancelLaunchFees {
        return {
            $: 'CancelLaunchFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): CancelLaunchFees {
        loadAndCheckPrefix32(s, 0xa0a0b032, 'CancelLaunchFees');
        return {
            $: 'CancelLaunchFees',
            queryId: s.loadUintBig(64),
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            options: loadCellRef<LaunchOptions>(s, LaunchOptions.fromSlice),
        }
    },
    store(self: CancelLaunchFees, b: c.Builder): void {
        b.storeUint(0xa0a0b032, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        storeCellRef<LaunchOptions>(self.options, b, LaunchOptions.store);
    },
    toCell(self: CancelLaunchFees): c.Cell {
        return makeCellFrom<CancelLaunchFees>(self, CancelLaunchFees.store);
    }
}

/**
 > struct (0xa0a0b033) ConfirmLaunch {
 >     queryId: uint64
 >     creator: address
 >     salt: uint64
 >     options: Cell<LaunchOptions>
 > }
 */
export interface ConfirmLaunch {
    readonly $: 'ConfirmLaunch'
    queryId: uint64
    creator: c.Address
    salt: uint64
    options: CellRef<LaunchOptions>
}

export const ConfirmLaunch = {
    PREFIX: 0xa0a0b033,

    create(args: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }): ConfirmLaunch {
        return {
            $: 'ConfirmLaunch',
            ...args
        }
    },
    fromSlice(s: c.Slice): ConfirmLaunch {
        loadAndCheckPrefix32(s, 0xa0a0b033, 'ConfirmLaunch');
        return {
            $: 'ConfirmLaunch',
            queryId: s.loadUintBig(64),
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            options: loadCellRef<LaunchOptions>(s, LaunchOptions.fromSlice),
        }
    },
    store(self: ConfirmLaunch, b: c.Builder): void {
        b.storeUint(0xa0a0b033, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        storeCellRef<LaunchOptions>(self.options, b, LaunchOptions.store);
    },
    toCell(self: ConfirmLaunch): c.Cell {
        return makeCellFrom<ConfirmLaunch>(self, ConfirmLaunch.store);
    }
}

/**
 > struct CreationQuote {
 >     minimumCreateValue: coins
 >     protocolFee: coins
 >     migrationPrefund: coins
 >     operatingReserves: coins
 >     executionBudget: coins
 > }
 */
export interface CreationQuote {
    readonly $: 'CreationQuote'
    minimumCreateValue: coins
    protocolFee: coins
    migrationPrefund: coins
    operatingReserves: coins
    executionBudget: coins
}

export const CreationQuote = {
    create(args: {
        minimumCreateValue: coins
        protocolFee: coins
        migrationPrefund: coins
        operatingReserves: coins
        executionBudget: coins
    }): CreationQuote {
        return {
            $: 'CreationQuote',
            ...args
        }
    },
    fromSlice(s: c.Slice): CreationQuote {
        return {
            $: 'CreationQuote',
            minimumCreateValue: s.loadCoins(),
            protocolFee: s.loadCoins(),
            migrationPrefund: s.loadCoins(),
            operatingReserves: s.loadCoins(),
            executionBudget: s.loadCoins(),
        }
    },
    store(self: CreationQuote, b: c.Builder): void {
        b.storeCoins(self.minimumCreateValue);
        b.storeCoins(self.protocolFee);
        b.storeCoins(self.migrationPrefund);
        b.storeCoins(self.operatingReserves);
        b.storeCoins(self.executionBudget);
    },
    toCell(self: CreationQuote): c.Cell {
        return makeCellFrom<CreationQuote>(self, CreationQuote.store);
    }
}

/**
 > struct LaunchOptions {
 >     supply: coins
 >     creatorFeeBps: uint16
 >     devBuyAmount: coins
 >     minDevTokens: coins
 >     graduationThreshold: coins
 >     soldSupplyBps: uint16
 >     minBuyBps: uint16
 >     maxBuyBps: uint16
 >     beneficiaries: Cell<FeeBeneficiaries>?
 >     buybackBurn: bool
 > }
 */
export interface LaunchOptions {
    readonly $: 'LaunchOptions'
    supply: coins
    creatorFeeBps: uint16
    devBuyAmount: coins
    minDevTokens: coins
    graduationThreshold: coins /* = 2000000000000 as coins */
    soldSupplyBps: uint16 /* = 8333 */
    minBuyBps: uint16 /* = 0 */
    maxBuyBps: uint16 /* = 0 */
    beneficiaries: CellRef<FeeBeneficiaries> | null /* = null */
    buybackBurn: boolean /* = false */
}

export const LaunchOptions = {
    create(args: {
        supply: coins
        creatorFeeBps: uint16
        devBuyAmount: coins
        minDevTokens: coins
        graduationThreshold?: coins /* = 2000000000000 as coins */
        soldSupplyBps?: uint16 /* = 8333 */
        minBuyBps?: uint16 /* = 0 */
        maxBuyBps?: uint16 /* = 0 */
        beneficiaries?: CellRef<FeeBeneficiaries> | null /* = null */
        buybackBurn?: boolean /* = false */
    }): LaunchOptions {
        return {
            $: 'LaunchOptions',
            graduationThreshold: 2000000000000n,
            soldSupplyBps: 8333n,
            minBuyBps: 0n,
            maxBuyBps: 0n,
            beneficiaries: null,
            buybackBurn: false,
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchOptions {
        return {
            $: 'LaunchOptions',
            supply: s.loadCoins(),
            creatorFeeBps: s.loadUintBig(16),
            devBuyAmount: s.loadCoins(),
            minDevTokens: s.loadCoins(),
            graduationThreshold: s.loadCoins(),
            soldSupplyBps: s.loadUintBig(16),
            minBuyBps: s.loadUintBig(16),
            maxBuyBps: s.loadUintBig(16),
            beneficiaries: s.loadBoolean() ? loadCellRef<FeeBeneficiaries>(s, FeeBeneficiaries.fromSlice) : null,
            buybackBurn: s.loadBoolean(),
        }
    },
    store(self: LaunchOptions, b: c.Builder): void {
        b.storeCoins(self.supply);
        b.storeUint(self.creatorFeeBps, 16);
        b.storeCoins(self.devBuyAmount);
        b.storeCoins(self.minDevTokens);
        b.storeCoins(self.graduationThreshold);
        b.storeUint(self.soldSupplyBps, 16);
        b.storeUint(self.minBuyBps, 16);
        b.storeUint(self.maxBuyBps, 16);
        storeTolkNullable<CellRef<FeeBeneficiaries>>(self.beneficiaries, b,
            (v,b) => storeCellRef<FeeBeneficiaries>(v, b, FeeBeneficiaries.store)
        );
        b.storeBit(self.buybackBurn);
    },
    toCell(self: LaunchOptions): c.Cell {
        return makeCellFrom<LaunchOptions>(self, LaunchOptions.store);
    }
}

/**
 > enum LaunchStatus { 5 variants }
 */
export type LaunchStatus = bigint

export const LaunchStatus = {
    Initializing: 0n,
    Trading: 1n,
    Migrating: 2n,
    Migrated: 3n,
    Cancelled: 4n,

    fromSlice(s: c.Slice): LaunchStatus {
        return s.loadUintBig(8);
    },
    store(self: LaunchStatus, b: c.Builder): void {
        b.storeUint(self, 8);
    },
    toCell(self: LaunchStatus): c.Cell {
        return makeCellFrom<LaunchStatus>(self, LaunchStatus.store);
    }
}

/**
 > struct MasterStorage {
 >     admin: address
 >     nextAdmin: address?
 >     treasury: address
 >     totalLaunches: uint64
 >     feesBalance: coins
 >     launches: map<uint256, uint2>
 > }
 */
export interface MasterStorage {
    readonly $: 'MasterStorage'
    admin: c.Address
    nextAdmin: c.Address | null
    treasury: c.Address
    totalLaunches: uint64
    feesBalance: coins
    launches: c.Dictionary<uint256, uint2> /* = [] as map<uint256, uint2> */
}

export const MasterStorage = {
    create(args: {
        admin: c.Address
        nextAdmin: c.Address | null
        treasury: c.Address
        totalLaunches: uint64
        feesBalance: coins
        launches: c.Dictionary<uint256, uint2> /* = [] as map<uint256, uint2> */
    }): MasterStorage {
        return {
            $: 'MasterStorage',
            ...args
        }
    },
    fromSlice(s: c.Slice): MasterStorage {
        return {
            $: 'MasterStorage',
            admin: s.loadAddress(),
            nextAdmin: s.loadMaybeAddress(),
            treasury: s.loadAddress(),
            totalLaunches: s.loadUintBig(64),
            feesBalance: s.loadCoins(),
            launches: c.Dictionary.load<uint256, uint2>(c.Dictionary.Keys.BigUint(256), c.Dictionary.Values.BigUint(2), s),
        }
    },
    store(self: MasterStorage, b: c.Builder): void {
        b.storeAddress(self.admin);
        b.storeAddress(self.nextAdmin);
        b.storeAddress(self.treasury);
        b.storeUint(self.totalLaunches, 64);
        b.storeCoins(self.feesBalance);
        b.storeDict<uint256, uint2>(self.launches, c.Dictionary.Keys.BigUint(256), c.Dictionary.Values.BigUint(2));
    },
    toCell(self: MasterStorage): c.Cell {
        return makeCellFrom<MasterStorage>(self, MasterStorage.store);
    }
}

/**
 > struct MasterDataReply {
 >     admin: address
 >     nextAdmin: address?
 >     treasury: address
 >     totalLaunches: uint64
 >     feesBalance: coins
 > }
 */
export interface MasterDataReply {
    readonly $: 'MasterDataReply'
    admin: c.Address
    nextAdmin: c.Address | null
    treasury: c.Address
    totalLaunches: uint64
    feesBalance: coins
}

export const MasterDataReply = {
    create(args: {
        admin: c.Address
        nextAdmin: c.Address | null
        treasury: c.Address
        totalLaunches: uint64
        feesBalance: coins
    }): MasterDataReply {
        return {
            $: 'MasterDataReply',
            ...args
        }
    },
    fromSlice(s: c.Slice): MasterDataReply {
        return {
            $: 'MasterDataReply',
            admin: s.loadAddress(),
            nextAdmin: s.loadMaybeAddress(),
            treasury: s.loadAddress(),
            totalLaunches: s.loadUintBig(64),
            feesBalance: s.loadCoins(),
        }
    },
    store(self: MasterDataReply, b: c.Builder): void {
        b.storeAddress(self.admin);
        b.storeAddress(self.nextAdmin);
        b.storeAddress(self.treasury);
        b.storeUint(self.totalLaunches, 64);
        b.storeCoins(self.feesBalance);
    },
    toCell(self: MasterDataReply): c.Cell {
        return makeCellFrom<MasterDataReply>(self, MasterDataReply.store);
    }
}

/**
 > struct LaunchPreview {
 >     minimumCreateValue: coins
 >     migrationPrefund: coins
 >     minBuyTokens: coins
 >     maxBuyTokens: coins
 >     virtualTonReserve: coins
 >     graduationThreshold: coins
 >     soldTokens: coins
 >     poolTon: coins
 >     poolTokens: coins
 >     remainingTokens: coins
 >     initialPriceNanoPerBillion: int
 >     graduationPriceNanoPerBillion: int
 > }
 */
export interface LaunchPreview {
    readonly $: 'LaunchPreview'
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
    initialPriceNanoPerBillion: bigint
    graduationPriceNanoPerBillion: bigint
}

export const LaunchPreview = {
    create(args: {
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
        initialPriceNanoPerBillion: bigint
        graduationPriceNanoPerBillion: bigint
    }): LaunchPreview {
        return {
            $: 'LaunchPreview',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchPreview {
        throw new Error(`Can't unpack 'LaunchPreview' from cell, because 'LaunchPreview.initialPriceNanoPerBillion' is 'int' (not int32/uint64/etc.)`);
    },
    store(self: LaunchPreview, b: c.Builder): void {
        throw new Error(`Can't pack 'LaunchPreview' to cell, because 'self.initialPriceNanoPerBillion' is 'int' (not int32/uint64/etc.)`);
    },
    toCell(self: LaunchPreview): c.Cell {
        return makeCellFrom<LaunchPreview>(self, LaunchPreview.store);
    }
}

/**
 > struct (0xa0a0b085) ProbeLaunchSettlement {
 >     queryId: uint64
 >     leg: uint3
 > }
 */
export interface ProbeLaunchSettlement {
    readonly $: 'ProbeLaunchSettlement'
    queryId: uint64
    leg: uint3
}

export const ProbeLaunchSettlement = {
    PREFIX: 0xa0a0b085,

    create(args: {
        queryId: uint64
        leg: uint3
    }): ProbeLaunchSettlement {
        return {
            $: 'ProbeLaunchSettlement',
            ...args
        }
    },
    fromSlice(s: c.Slice): ProbeLaunchSettlement {
        loadAndCheckPrefix32(s, 0xa0a0b085, 'ProbeLaunchSettlement');
        return {
            $: 'ProbeLaunchSettlement',
            queryId: s.loadUintBig(64),
            leg: s.loadUintBig(3),
        }
    },
    store(self: ProbeLaunchSettlement, b: c.Builder): void {
        b.storeUint(0xa0a0b085, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.leg, 3);
    },
    toCell(self: ProbeLaunchSettlement): c.Cell {
        return makeCellFrom<ProbeLaunchSettlement>(self, ProbeLaunchSettlement.store);
    }
}

/**
 > struct (0xa0a0b086) LaunchSettlementState {
 >     queryId: uint64
 >     leg: uint3
 >     completed: bool
 >     amount: coins
 > }
 */
export interface LaunchSettlementState {
    readonly $: 'LaunchSettlementState'
    queryId: uint64
    leg: uint3
    completed: boolean
    amount: coins
}

export const LaunchSettlementState = {
    PREFIX: 0xa0a0b086,

    create(args: {
        queryId: uint64
        leg: uint3
        completed: boolean
        amount: coins
    }): LaunchSettlementState {
        return {
            $: 'LaunchSettlementState',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchSettlementState {
        loadAndCheckPrefix32(s, 0xa0a0b086, 'LaunchSettlementState');
        return {
            $: 'LaunchSettlementState',
            queryId: s.loadUintBig(64),
            leg: s.loadUintBig(3),
            completed: s.loadBoolean(),
            amount: s.loadCoins(),
        }
    },
    store(self: LaunchSettlementState, b: c.Builder): void {
        b.storeUint(0xa0a0b086, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.leg, 3);
        b.storeBit(self.completed);
        b.storeCoins(self.amount);
    },
    toCell(self: LaunchSettlementState): c.Cell {
        return makeCellFrom<LaunchSettlementState>(self, LaunchSettlementState.store);
    }
}

/**
 > struct (0xa0a0b080) MintLaunchTokens {
 >     queryId: uint64
 >     jettonAmount: coins
 >     mintRecipient: address
 > }
 */
export interface MintLaunchTokens {
    readonly $: 'MintLaunchTokens'
    queryId: uint64
    jettonAmount: coins
    mintRecipient: c.Address
}

export const MintLaunchTokens = {
    PREFIX: 0xa0a0b080,

    create(args: {
        queryId: uint64
        jettonAmount: coins
        mintRecipient: c.Address
    }): MintLaunchTokens {
        return {
            $: 'MintLaunchTokens',
            ...args
        }
    },
    fromSlice(s: c.Slice): MintLaunchTokens {
        loadAndCheckPrefix32(s, 0xa0a0b080, 'MintLaunchTokens');
        return {
            $: 'MintLaunchTokens',
            queryId: s.loadUintBig(64),
            jettonAmount: s.loadCoins(),
            mintRecipient: s.loadAddress(),
        }
    },
    store(self: MintLaunchTokens, b: c.Builder): void {
        b.storeUint(0xa0a0b080, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.jettonAmount);
        b.storeAddress(self.mintRecipient);
    },
    toCell(self: MintLaunchTokens): c.Cell {
        return makeCellFrom<MintLaunchTokens>(self, MintLaunchTokens.store);
    }
}

/**
 > struct (0xa0a0b081) InternalLaunchMint {
 >     queryId: uint64
 >     jettonAmount: coins
 >     curve: address
 >     protect: bool
 > }
 */
export interface InternalLaunchMint {
    readonly $: 'InternalLaunchMint'
    queryId: uint64
    jettonAmount: coins
    curve: c.Address
    protect: boolean
}

export const InternalLaunchMint = {
    PREFIX: 0xa0a0b081,

    create(args: {
        queryId: uint64
        jettonAmount: coins
        curve: c.Address
        protect: boolean
    }): InternalLaunchMint {
        return {
            $: 'InternalLaunchMint',
            ...args
        }
    },
    fromSlice(s: c.Slice): InternalLaunchMint {
        loadAndCheckPrefix32(s, 0xa0a0b081, 'InternalLaunchMint');
        return {
            $: 'InternalLaunchMint',
            queryId: s.loadUintBig(64),
            jettonAmount: s.loadCoins(),
            curve: s.loadAddress(),
            protect: s.loadBoolean(),
        }
    },
    store(self: InternalLaunchMint, b: c.Builder): void {
        b.storeUint(0xa0a0b081, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.jettonAmount);
        b.storeAddress(self.curve);
        b.storeBit(self.protect);
    },
    toCell(self: InternalLaunchMint): c.Cell {
        return makeCellFrom<InternalLaunchMint>(self, InternalLaunchMint.store);
    }
}

/**
 > struct (0xa0a0b050) MintDelivered {
 >     queryId: uint64
 >     amount: coins
 > }
 */
export interface MintDelivered {
    readonly $: 'MintDelivered'
    queryId: uint64
    amount: coins
}

export const MintDelivered = {
    PREFIX: 0xa0a0b050,

    create(args: {
        queryId: uint64
        amount: coins
    }): MintDelivered {
        return {
            $: 'MintDelivered',
            ...args
        }
    },
    fromSlice(s: c.Slice): MintDelivered {
        loadAndCheckPrefix32(s, 0xa0a0b050, 'MintDelivered');
        return {
            $: 'MintDelivered',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
        }
    },
    store(self: MintDelivered, b: c.Builder): void {
        b.storeUint(0xa0a0b050, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
    },
    toCell(self: MintDelivered): c.Cell {
        return makeCellFrom<MintDelivered>(self, MintDelivered.store);
    }
}

/**
 > struct (0xa0a0b05b) MinterAdminDropped {
 >     queryId: uint64
 > }
 */
export interface MinterAdminDropped {
    readonly $: 'MinterAdminDropped'
    queryId: uint64
}

export const MinterAdminDropped = {
    PREFIX: 0xa0a0b05b,

    create(args: {
        queryId: uint64
    }): MinterAdminDropped {
        return {
            $: 'MinterAdminDropped',
            ...args
        }
    },
    fromSlice(s: c.Slice): MinterAdminDropped {
        loadAndCheckPrefix32(s, 0xa0a0b05b, 'MinterAdminDropped');
        return {
            $: 'MinterAdminDropped',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: MinterAdminDropped, b: c.Builder): void {
        b.storeUint(0xa0a0b05b, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: MinterAdminDropped): c.Cell {
        return makeCellFrom<MinterAdminDropped>(self, MinterAdminDropped.store);
    }
}

/**
 > struct (0xd53276db) ReturnExcessesBack {
 >     queryId: uint64
 > }
 */
export interface ReturnExcessesBack {
    readonly $: 'ReturnExcessesBack'
    queryId: uint64
}

export const ReturnExcessesBack = {
    PREFIX: 0xd53276db,

    create(args: {
        queryId: uint64
    }): ReturnExcessesBack {
        return {
            $: 'ReturnExcessesBack',
            ...args
        }
    },
    fromSlice(s: c.Slice): ReturnExcessesBack {
        loadAndCheckPrefix32(s, 0xd53276db, 'ReturnExcessesBack');
        return {
            $: 'ReturnExcessesBack',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: ReturnExcessesBack, b: c.Builder): void {
        b.storeUint(0xd53276db, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: ReturnExcessesBack): c.Cell {
        return makeCellFrom<ReturnExcessesBack>(self, ReturnExcessesBack.store);
    }
}

/**
 > struct (0x7431f221) DropMinterAdmin {
 >     queryId: uint64
 > }
 */
export interface DropMinterAdmin {
    readonly $: 'DropMinterAdmin'
    queryId: uint64
}

export const DropMinterAdmin = {
    PREFIX: 0x7431f221,

    create(args: {
        queryId: uint64
    }): DropMinterAdmin {
        return {
            $: 'DropMinterAdmin',
            ...args
        }
    },
    fromSlice(s: c.Slice): DropMinterAdmin {
        loadAndCheckPrefix32(s, 0x7431f221, 'DropMinterAdmin');
        return {
            $: 'DropMinterAdmin',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: DropMinterAdmin, b: c.Builder): void {
        b.storeUint(0x7431f221, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: DropMinterAdmin): c.Cell {
        return makeCellFrom<DropMinterAdmin>(self, DropMinterAdmin.store);
    }
}

/**
 > struct (0xd372158c) TopUpTons {
 > }
 */
export interface TopUpTons {
    readonly $: 'TopUpTons'
}

export const TopUpTons = {
    PREFIX: 0xd372158c,

    create(): TopUpTons {
        return {
            $: 'TopUpTons',
        }
    },
    fromSlice(s: c.Slice): TopUpTons {
        loadAndCheckPrefix32(s, 0xd372158c, 'TopUpTons');
        return {
            $: 'TopUpTons',
        }
    },
    store(self: TopUpTons, b: c.Builder): void {
        b.storeUint(0xd372158c, 32);
    },
    toCell(self: TopUpTons): c.Cell {
        return makeCellFrom<TopUpTons>(self, TopUpTons.store);
    }
}

/**
 > struct FeeBeneficiaries {
 >     shares: map<address, uint16>
 > }
 */
export interface FeeBeneficiaries {
    readonly $: 'FeeBeneficiaries'
    shares: c.Dictionary<c.Address, uint16>
}

export const FeeBeneficiaries = {
    create(args: {
        shares: c.Dictionary<c.Address, uint16>
    }): FeeBeneficiaries {
        return {
            $: 'FeeBeneficiaries',
            ...args
        }
    },
    fromSlice(s: c.Slice): FeeBeneficiaries {
        return {
            $: 'FeeBeneficiaries',
            shares: c.Dictionary.load<c.Address, uint16>(c.Dictionary.Keys.Address(), c.Dictionary.Values.BigUint(16), s),
        }
    },
    store(self: FeeBeneficiaries, b: c.Builder): void {
        b.storeDict<c.Address, uint16>(self.shares, c.Dictionary.Keys.Address(), c.Dictionary.Values.BigUint(16));
    },
    toCell(self: FeeBeneficiaries): c.Cell {
        return makeCellFrom<FeeBeneficiaries>(self, FeeBeneficiaries.store);
    }
}

// ————————————————————————————————————————————
//    class BondingCurveMasterV2
//

interface ExtraSendOptions {
    bounce?: boolean                    // default: false
    sendMode?: SendMode                 // default: SendMode.PAY_GAS_SEPARATELY
    extraCurrencies?: c.ExtraCurrency   // default: empty dict
}

interface DeployedAddrOptions {
    workchain?: number                  // default: 0 (basechain)
    toShard?: { fixedPrefixLength: number; closeTo: c.Address }
    overrideContractCode?: c.Cell
}

function calculateDeployedAddress(code: c.Cell, data: c.Cell, options: DeployedAddrOptions): c.Address {
    const stateInitCell = beginCell().store(c.storeStateInit({
        code,
        data,
        splitDepth: options.toShard?.fixedPrefixLength,
        special: null,
        libraries: null,
    })).endCell();

    let addrHash = stateInitCell.hash();
    if (options.toShard) {
        const shardDepth = options.toShard.fixedPrefixLength;
        addrHash = beginCell()
            .storeBits(new c.BitString(options.toShard.closeTo.hash, 0, shardDepth))
            .storeBits(new c.BitString(stateInitCell.hash(), shardDepth, 256 - shardDepth))
            .endCell()
            .beginParse().loadBuffer(32);
    }

    return new c.Address(options.workchain ?? 0, addrHash);
}

export class BondingCurveMasterV2 implements c.Contract {
    static CodeCell = c.Cell.fromBase64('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');

    static Errors = {
        'Errors.BalanceError': 47,
        'Errors.NotEnoughGas': 48,
        'Errors.InvalidMessage': 49,
        'Errors.InvalidOp': 72,
        'Errors.NotOwner': 73,
        'Errors.NotValidWallet': 74,
        'Errors.WrongWorkchain': 333,
    }

    readonly address: c.Address
    readonly init: { code: c.Cell, data: c.Cell } | undefined

    protected constructor(address: c.Address, init?: { code: c.Cell, data: c.Cell }) {
        this.address = address;
        this.init = init;
    }

    static fromAddress(address: c.Address) {
        return new BondingCurveMasterV2(address);
    }

    static fromStorage(emptyStorage: {
        admin: c.Address
        nextAdmin: c.Address | null
        treasury: c.Address
        totalLaunches: uint64
        feesBalance: coins
        launches: c.Dictionary<uint256, uint2> /* = [] as map<uint256, uint2> */
    }, deployedOptions?: DeployedAddrOptions) {
        const initialState = {
            code: deployedOptions?.overrideContractCode ?? BondingCurveMasterV2.CodeCell,
            data: MasterStorage.toCell(MasterStorage.create(emptyStorage)),
        };
        const address = calculateDeployedAddress(initialState.code, initialState.data, deployedOptions ?? {});
        return new BondingCurveMasterV2(address, initialState);
    }

    static createCellOfCreateLaunch(body: {
        queryId: uint64
        metadata: c.Cell
        salt: uint64
        options: CellRef<LaunchOptions>
    }) {
        return CreateLaunch.toCell(CreateLaunch.create(body));
    }

    static createCellOfConfirmLaunch(body: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }) {
        return ConfirmLaunch.toCell(ConfirmLaunch.create(body));
    }

    static createCellOfCancelLaunchFees(body: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }) {
        return CancelLaunchFees.toCell(CancelLaunchFees.create(body));
    }

    static createCellOfChangeMasterAdmin(body: {
        queryId: uint64
        newAdmin: c.Address
    }) {
        return ChangeMasterAdmin.toCell(ChangeMasterAdmin.create(body));
    }

    static createCellOfClaimMasterAdmin(body: {
        queryId: uint64
    }) {
        return ClaimMasterAdmin.toCell(ClaimMasterAdmin.create(body));
    }

    static createCellOfChangeTreasury(body: {
        queryId: uint64
        newTreasury: c.Address
    }) {
        return ChangeTreasury.toCell(ChangeTreasury.create(body));
    }

    static createCellOfWithdrawProtocolFees(body: {
        queryId: uint64
        amount: coins
    }) {
        return WithdrawProtocolFees.toCell(WithdrawProtocolFees.create(body));
    }

    static createCellOfDepositProtocolFees(body: {
        queryId: uint64
        amount: coins
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }) {
        return DepositProtocolFees.toCell(DepositProtocolFees.create(body));
    }

    static createCellOfReinitializeCurve(body: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        metadata: c.Cell
        options: CellRef<LaunchOptions>
    }) {
        return ReinitializeCurve.toCell(ReinitializeCurve.create(body));
    }

    static createCellOfTopUpTons(body: {
    }) {
        return TopUpTons.toCell(TopUpTons.create());
    }

    static createCellOfProbeLaunchSettlement(body: {
        queryId: uint64
        leg: uint3
    }) {
        return ProbeLaunchSettlement.toCell(ProbeLaunchSettlement.create(body));
    }

    async sendDeploy(provider: ContractProvider, via: Sender, msgValue: coins, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: c.Cell.EMPTY,
            ...extraOptions
        });
    }

    async sendCreateLaunch(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        metadata: c.Cell
        salt: uint64
        options: CellRef<LaunchOptions>
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: CreateLaunch.toCell(CreateLaunch.create(body)),
            ...extraOptions
        });
    }

    async sendConfirmLaunch(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ConfirmLaunch.toCell(ConfirmLaunch.create(body)),
            ...extraOptions
        });
    }

    async sendCancelLaunchFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: CancelLaunchFees.toCell(CancelLaunchFees.create(body)),
            ...extraOptions
        });
    }

    async sendChangeMasterAdmin(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        newAdmin: c.Address
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ChangeMasterAdmin.toCell(ChangeMasterAdmin.create(body)),
            ...extraOptions
        });
    }

    async sendClaimMasterAdmin(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ClaimMasterAdmin.toCell(ClaimMasterAdmin.create(body)),
            ...extraOptions
        });
    }

    async sendChangeTreasury(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        newTreasury: c.Address
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ChangeTreasury.toCell(ChangeTreasury.create(body)),
            ...extraOptions
        });
    }

    async sendWithdrawProtocolFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        amount: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: WithdrawProtocolFees.toCell(WithdrawProtocolFees.create(body)),
            ...extraOptions
        });
    }

    async sendDepositProtocolFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        amount: coins
        creator: c.Address
        salt: uint64
        options: CellRef<LaunchOptions>
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: DepositProtocolFees.toCell(DepositProtocolFees.create(body)),
            ...extraOptions
        });
    }

    async sendReinitializeCurve(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        creator: c.Address
        salt: uint64
        metadata: c.Cell
        options: CellRef<LaunchOptions>
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ReinitializeCurve.toCell(ReinitializeCurve.create(body)),
            ...extraOptions
        });
    }

    async sendTopUpTons(provider: ContractProvider, via: Sender, msgValue: coins, body: {
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: TopUpTons.toCell(TopUpTons.create()),
            ...extraOptions
        });
    }

    async sendProbeLaunchSettlement(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        leg: uint3
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ProbeLaunchSettlement.toCell(ProbeLaunchSettlement.create(body)),
            ...extraOptions
        });
    }

    async getMasterData(provider: ContractProvider): Promise<MasterDataReply> {
        const r = StackReader.fromGetMethod(5, await provider.get('get_master_data', []));
        return ({
            $: 'MasterDataReply',
            admin: r.readSlice().loadAddress(),
            nextAdmin: r.readNullable<c.Address>(
                (r) => r.readSlice().loadAddress()
            ),
            treasury: r.readSlice().loadAddress(),
            totalLaunches: r.readBigInt(),
            feesBalance: r.readBigInt(),
        });
    }

    async getLaunchAddress(provider: ContractProvider, creator: c.Address, salt: uint64, options: CellRef<LaunchOptions>): Promise<c.Address> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_launch_address', [
            { type: 'slice', cell: makeCellFrom<c.Address>(creator,
                (v,b) => b.storeAddress(v)
            ) },
            { type: 'int', value: salt },
            { type: 'cell', cell: LaunchOptions.toCell(options.ref) },
        ]));
        return r.readSlice().loadAddress();
    }

    async getStorageReserve(provider: ContractProvider): Promise<coins> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_storage_reserve', []));
        return r.readBigInt();
    }

    async getLaunchPreview(provider: ContractProvider, options: CellRef<LaunchOptions>): Promise<LaunchPreview> {
        const r = StackReader.fromGetMethod(12, await provider.get('get_launch_preview', [
            { type: 'cell', cell: LaunchOptions.toCell(options.ref) },
        ]));
        return ({
            $: 'LaunchPreview',
            minimumCreateValue: r.readBigInt(),
            migrationPrefund: r.readBigInt(),
            minBuyTokens: r.readBigInt(),
            maxBuyTokens: r.readBigInt(),
            virtualTonReserve: r.readBigInt(),
            graduationThreshold: r.readBigInt(),
            soldTokens: r.readBigInt(),
            poolTon: r.readBigInt(),
            poolTokens: r.readBigInt(),
            remainingTokens: r.readBigInt(),
            initialPriceNanoPerBillion: r.readBigInt(),
            graduationPriceNanoPerBillion: r.readBigInt(),
        });
    }

    async getVersion(provider: ContractProvider): Promise<bigint> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_version', []));
        return r.readBigInt();
    }

    async getCreateLaunchQuote(provider: ContractProvider, creator: c.Address, request: CellRef<CreateLaunch>): Promise<CreationQuote> {
        const r = StackReader.fromGetMethod(5, await provider.get('get_create_launch_quote', [
            { type: 'slice', cell: makeCellFrom<c.Address>(creator,
                (v,b) => b.storeAddress(v)
            ) },
            { type: 'cell', cell: CreateLaunch.toCell(request.ref) },
        ]));
        return ({
            $: 'CreationQuote',
            minimumCreateValue: r.readBigInt(),
            protocolFee: r.readBigInt(),
            migrationPrefund: r.readBigInt(),
            operatingReserves: r.readBigInt(),
            executionBudget: r.readBigInt(),
        });
    }
}
