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
