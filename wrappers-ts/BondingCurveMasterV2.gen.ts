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
