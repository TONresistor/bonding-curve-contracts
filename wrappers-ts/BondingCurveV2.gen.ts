// AUTO-GENERATED, do not edit
// It's a TypeScript wrapper for a BondingCurveV2 contract in Tolk.
/* eslint-disable */

import * as c from '@ton/core';
import { beginCell, ContractProvider, Sender, SendMode } from '@ton/core';

// ————————————————————————————————————————————
//   predefined types and functions
//

type RemainingBitsAndRefs = c.Slice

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

function formatPrefix(prefixNum: number, prefixLen: number): string {
    return prefixLen % 4 ? `0b${prefixNum.toString(2).padStart(prefixLen, '0')}` : `0x${prefixNum.toString(16).padStart(prefixLen / 4, '0')}`;
}

function loadAndCheckPrefix(s: c.Slice, expected: number, prefixLen: number, structName: string): void {
    let prefix = s.loadUint(prefixLen);
    if (prefix !== expected) {
        throw new Error(`Incorrect prefix for '${structName}': expected ${formatPrefix(expected, prefixLen)}, got ${formatPrefix(prefix, prefixLen)}`);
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

function storeTolkRemaining(v: RemainingBitsAndRefs, b: c.Builder): void {
    b.storeSlice(v);
}

function loadTolkRemaining(s: c.Slice): RemainingBitsAndRefs {
    let rest = s.clone();
    s.loadBits(s.remainingBits);
    while (s.remainingRefs) {
        s.loadRef();
    }
    return rest;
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

    readWideNullable<T>(stackW: number, readFn_T: (r: StackReader) => T): T | null {
        const slotTypeId = this.tuple[stackW - 1];
        if (slotTypeId?.type !== 'int') {
            throw new Error(`not 'int' on a stack`);
        }
        if (slotTypeId.value === 0n) {
            this.tuple = this.tuple.slice(stackW);
            return null;
        }
        const valueT = readFn_T(this);
        this.tuple.shift();
        return valueT;
    }

    readCellRef<T>(loadFn_T: LoadCallback<T>): CellRef<T> {
        return { ref: loadFn_T(this.readCell().beginParse()) };
    }
}

// ————————————————————————————————————————————
//   auto-generated serializers to/from cells
//

type coins = bigint

type int32 = bigint

type uint2 = bigint
type uint3 = bigint
type uint5 = bigint
type uint8 = bigint
type uint16 = bigint
type uint64 = bigint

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
 > struct (0xa0a0b083) RetryLaunchSettlement {
 >     queryId: uint64
 > }
 */
export interface RetryLaunchSettlement {
    readonly $: 'RetryLaunchSettlement'
    queryId: uint64
}

export const RetryLaunchSettlement = {
    PREFIX: 0xa0a0b083,

    create(args: {
        queryId: uint64
    }): RetryLaunchSettlement {
        return {
            $: 'RetryLaunchSettlement',
            ...args
        }
    },
    fromSlice(s: c.Slice): RetryLaunchSettlement {
        loadAndCheckPrefix32(s, 0xa0a0b083, 'RetryLaunchSettlement');
        return {
            $: 'RetryLaunchSettlement',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: RetryLaunchSettlement, b: c.Builder): void {
        b.storeUint(0xa0a0b083, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: RetryLaunchSettlement): c.Cell {
        return makeCellFrom<RetryLaunchSettlement>(self, RetryLaunchSettlement.store);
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
 > struct (0xa0a0a011) BuyJettons {
 >     queryId: uint64
 >     minJettonsOut: coins
 > }
 */
export interface BuyJettons {
    readonly $: 'BuyJettons'
    queryId: uint64
    minJettonsOut: coins
}

export const BuyJettons = {
    PREFIX: 0xa0a0a011,

    create(args: {
        queryId: uint64
        minJettonsOut: coins
    }): BuyJettons {
        return {
            $: 'BuyJettons',
            ...args
        }
    },
    fromSlice(s: c.Slice): BuyJettons {
        loadAndCheckPrefix32(s, 0xa0a0a011, 'BuyJettons');
        return {
            $: 'BuyJettons',
            queryId: s.loadUintBig(64),
            minJettonsOut: s.loadCoins(),
        }
    },
    store(self: BuyJettons, b: c.Builder): void {
        b.storeUint(0xa0a0a011, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.minJettonsOut);
    },
    toCell(self: BuyJettons): c.Cell {
        return makeCellFrom<BuyJettons>(self, BuyJettons.store);
    }
}

/**
 > struct (0xa0a0a013) FlushFees {
 >     queryId: uint64
 > }
 */
export interface FlushFees {
    readonly $: 'FlushFees'
    queryId: uint64
}

export const FlushFees = {
    PREFIX: 0xa0a0a013,

    create(args: {
        queryId: uint64
    }): FlushFees {
        return {
            $: 'FlushFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): FlushFees {
        loadAndCheckPrefix32(s, 0xa0a0a013, 'FlushFees');
        return {
            $: 'FlushFees',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: FlushFees, b: c.Builder): void {
        b.storeUint(0xa0a0a013, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: FlushFees): c.Cell {
        return makeCellFrom<FlushFees>(self, FlushFees.store);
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
 > struct (0xce185bd7) InitPoolResultMessage {
 >     queryId: uint64
 >     exitCode: int32
 >     customPayload: cell?
 > }
 */
export interface InitPoolResultMessage {
    readonly $: 'InitPoolResultMessage'
    queryId: uint64
    exitCode: int32
    customPayload: c.Cell | null
}

export const InitPoolResultMessage = {
    PREFIX: 0xce185bd7,

    create(args: {
        queryId: uint64
        exitCode: int32
        customPayload: c.Cell | null
    }): InitPoolResultMessage {
        return {
            $: 'InitPoolResultMessage',
            ...args
        }
    },
    fromSlice(s: c.Slice): InitPoolResultMessage {
        loadAndCheckPrefix32(s, 0xce185bd7, 'InitPoolResultMessage');
        return {
            $: 'InitPoolResultMessage',
            queryId: s.loadUintBig(64),
            exitCode: s.loadIntBig(32),
            customPayload: s.loadBoolean() ? s.loadRef() : null,
        }
    },
    store(self: InitPoolResultMessage, b: c.Builder): void {
        b.storeUint(0xce185bd7, 32);
        b.storeUint(self.queryId, 64);
        b.storeInt(self.exitCode, 32);
        storeTolkNullable<c.Cell>(self.customPayload, b,
            (v,b) => b.storeRef(v)
        );
    },
    toCell(self: InitPoolResultMessage): c.Cell {
        return makeCellFrom<InitPoolResultMessage>(self, InitPoolResultMessage.store);
    }
}

/**
 > struct (0x00d8d379) ProvideMigrationPoolState {
 >     queryId: uint64
 >     includeConfig: bool
 >     includeFees: bool
 >     includeCodeHash: bool
 >     includeRewards: bool
 > }
 */
export interface ProvideMigrationPoolState {
    readonly $: 'ProvideMigrationPoolState'
    queryId: uint64
    includeConfig: boolean /* = false */
    includeFees: boolean /* = false */
    includeCodeHash: boolean /* = false */
    includeRewards: boolean /* = false */
}

export const ProvideMigrationPoolState = {
    PREFIX: 0x00d8d379,

    create(args: {
        queryId: uint64
        includeConfig?: boolean /* = false */
        includeFees?: boolean /* = false */
        includeCodeHash?: boolean /* = false */
        includeRewards?: boolean /* = false */
    }): ProvideMigrationPoolState {
        return {
            $: 'ProvideMigrationPoolState',
            includeConfig: false,
            includeFees: false,
            includeCodeHash: false,
            includeRewards: false,
            ...args
        }
    },
    fromSlice(s: c.Slice): ProvideMigrationPoolState {
        loadAndCheckPrefix32(s, 0x00d8d379, 'ProvideMigrationPoolState');
        return {
            $: 'ProvideMigrationPoolState',
            queryId: s.loadUintBig(64),
            includeConfig: s.loadBoolean(),
            includeFees: s.loadBoolean(),
            includeCodeHash: s.loadBoolean(),
            includeRewards: s.loadBoolean(),
        }
    },
    store(self: ProvideMigrationPoolState, b: c.Builder): void {
        b.storeUint(0x00d8d379, 32);
        b.storeUint(self.queryId, 64);
        b.storeBit(self.includeConfig);
        b.storeBit(self.includeFees);
        b.storeBit(self.includeCodeHash);
        b.storeBit(self.includeRewards);
    },
    toCell(self: ProvideMigrationPoolState): c.Cell {
        return makeCellFrom<ProvideMigrationPoolState>(self, ProvideMigrationPoolState.store);
    }
}

/**
 > struct (0b00) MigrationPoolUninitialized {
 > }
 */
export interface MigrationPoolUninitialized {
    readonly $: 'MigrationPoolUninitialized'
}

export const MigrationPoolUninitialized = {
    PREFIX: 0b00,

    create(): MigrationPoolUninitialized {
        return {
            $: 'MigrationPoolUninitialized',
        }
    },
    fromSlice(s: c.Slice): MigrationPoolUninitialized {
        loadAndCheckPrefix(s, 0b00, 2, 'MigrationPoolUninitialized');
        return {
            $: 'MigrationPoolUninitialized',
        }
    },
    store(self: MigrationPoolUninitialized, b: c.Builder): void {
        b.storeUint(0b00, 2);
    },
    toCell(self: MigrationPoolUninitialized): c.Cell {
        return makeCellFrom<MigrationPoolUninitialized>(self, MigrationPoolUninitialized.store);
    }
}

/**
 > struct (0b01) MigrationPoolInitializing {
 >     initiatorAddress: address
 > }
 */
export interface MigrationPoolInitializing {
    readonly $: 'MigrationPoolInitializing'
    initiatorAddress: c.Address
}

export const MigrationPoolInitializing = {
    PREFIX: 0b01,

    create(args: {
        initiatorAddress: c.Address
    }): MigrationPoolInitializing {
        return {
            $: 'MigrationPoolInitializing',
            ...args
        }
    },
    fromSlice(s: c.Slice): MigrationPoolInitializing {
        loadAndCheckPrefix(s, 0b01, 2, 'MigrationPoolInitializing');
        return {
            $: 'MigrationPoolInitializing',
            initiatorAddress: s.loadAddress(),
        }
    },
    store(self: MigrationPoolInitializing, b: c.Builder): void {
        b.storeUint(0b01, 2);
        b.storeAddress(self.initiatorAddress);
    },
    toCell(self: MigrationPoolInitializing): c.Cell {
        return makeCellFrom<MigrationPoolInitializing>(self, MigrationPoolInitializing.store);
    }
}

/**
 > struct (0b10) MigrationPoolInitialized {
 > }
 */
export interface MigrationPoolInitialized {
    readonly $: 'MigrationPoolInitialized'
}

export const MigrationPoolInitialized = {
    PREFIX: 0b10,

    create(): MigrationPoolInitialized {
        return {
            $: 'MigrationPoolInitialized',
        }
    },
    fromSlice(s: c.Slice): MigrationPoolInitialized {
        loadAndCheckPrefix(s, 0b10, 2, 'MigrationPoolInitialized');
        return {
            $: 'MigrationPoolInitialized',
        }
    },
    store(self: MigrationPoolInitialized, b: c.Builder): void {
        b.storeUint(0b10, 2);
    },
    toCell(self: MigrationPoolInitialized): c.Cell {
        return makeCellFrom<MigrationPoolInitialized>(self, MigrationPoolInitialized.store);
    }
}

/**
 > type MigrationPoolStatus = MigrationPoolUninitialized | MigrationPoolInitializing | MigrationPoolInitialized
 */
export type MigrationPoolStatus =
    | MigrationPoolUninitialized
    | MigrationPoolInitializing
    | MigrationPoolInitialized

export const MigrationPoolStatus = {
    fromSlice(s: c.Slice): MigrationPoolStatus {
        return lookupPrefix(s, 0b00, 2) ? MigrationPoolUninitialized.fromSlice(s) :
            lookupPrefix(s, 0b01, 2) ? MigrationPoolInitializing.fromSlice(s) :
            lookupPrefix(s, 0b10, 2) ? MigrationPoolInitialized.fromSlice(s) :
            throwNonePrefixMatch('MigrationPoolStatus');
    },
    store(self: MigrationPoolStatus, b: c.Builder): void {
        switch (self.$) {
            case 'MigrationPoolUninitialized':
                MigrationPoolUninitialized.store(self, b);
                break;
            case 'MigrationPoolInitializing':
                MigrationPoolInitializing.store(self, b);
                break;
            case 'MigrationPoolInitialized':
                MigrationPoolInitialized.store(self, b);
                break;
        }
    },
    toCell(self: MigrationPoolStatus): c.Cell {
        return makeCellFrom<MigrationPoolStatus>(self, MigrationPoolStatus.store);
    }
}

/**
 > struct (0x870a9579) TakeMigrationPoolState {
 >     queryId: uint64
 >     status: MigrationPoolStatus
 >     depositActive: bool
 >     swapActive: bool
 >     liquidity: coins
 >     reserveX: coins
 >     reserveY: coins
 >     rest: RemainingBitsAndRefs
 > }
 */
export interface TakeMigrationPoolState {
    readonly $: 'TakeMigrationPoolState'
    queryId: uint64
    status: MigrationPoolStatus
    depositActive: boolean
    swapActive: boolean
    liquidity: coins
    reserveX: coins
    reserveY: coins
    rest: RemainingBitsAndRefs
}

export const TakeMigrationPoolState = {
    PREFIX: 0x870a9579,

    create(args: {
        queryId: uint64
        status: MigrationPoolStatus
        depositActive: boolean
        swapActive: boolean
        liquidity: coins
        reserveX: coins
        reserveY: coins
        rest: RemainingBitsAndRefs
    }): TakeMigrationPoolState {
        return {
            $: 'TakeMigrationPoolState',
            ...args
        }
    },
    fromSlice(s: c.Slice): TakeMigrationPoolState {
        loadAndCheckPrefix32(s, 0x870a9579, 'TakeMigrationPoolState');
        return {
            $: 'TakeMigrationPoolState',
            queryId: s.loadUintBig(64),
            status: MigrationPoolStatus.fromSlice(s),
            depositActive: s.loadBoolean(),
            swapActive: s.loadBoolean(),
            liquidity: s.loadCoins(),
            reserveX: s.loadCoins(),
            reserveY: s.loadCoins(),
            rest: loadTolkRemaining(s),
        }
    },
    store(self: TakeMigrationPoolState, b: c.Builder): void {
        b.storeUint(0x870a9579, 32);
        b.storeUint(self.queryId, 64);
        MigrationPoolStatus.store(self.status, b);
        b.storeBit(self.depositActive);
        b.storeBit(self.swapActive);
        b.storeCoins(self.liquidity);
        b.storeCoins(self.reserveX);
        b.storeCoins(self.reserveY);
        storeTolkRemaining(self.rest, b);
    },
    toCell(self: TakeMigrationPoolState): c.Cell {
        return makeCellFrom<TakeMigrationPoolState>(self, TakeMigrationPoolState.store);
    }
}

/**
 > struct (0x3216ca09) MigrationNativeRefund {
 >     queryId: uint64
 >     amount: coins
 >     code: int32
 >     payload: cell?
 > }
 */
export interface MigrationNativeRefund {
    readonly $: 'MigrationNativeRefund'
    queryId: uint64
    amount: coins
    code: int32
    payload: c.Cell | null
}

export const MigrationNativeRefund = {
    PREFIX: 0x3216ca09,

    create(args: {
        queryId: uint64
        amount: coins
        code: int32
        payload: c.Cell | null
    }): MigrationNativeRefund {
        return {
            $: 'MigrationNativeRefund',
            ...args
        }
    },
    fromSlice(s: c.Slice): MigrationNativeRefund {
        loadAndCheckPrefix32(s, 0x3216ca09, 'MigrationNativeRefund');
        return {
            $: 'MigrationNativeRefund',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
            code: s.loadIntBig(32),
            payload: s.loadBoolean() ? s.loadRef() : null,
        }
    },
    store(self: MigrationNativeRefund, b: c.Builder): void {
        b.storeUint(0x3216ca09, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
        b.storeInt(self.code, 32);
        storeTolkNullable<c.Cell>(self.payload, b,
            (v,b) => b.storeRef(v)
        );
    },
    toCell(self: MigrationNativeRefund): c.Cell {
        return makeCellFrom<MigrationNativeRefund>(self, MigrationNativeRefund.store);
    }
}

/**
 > struct (0xde8402ce) DedustInit {
 >     queryId: uint64
 >     customPayload: cell?
 > }
 */
export interface DedustInit {
    readonly $: 'DedustInit'
    queryId: uint64
    customPayload: c.Cell | null
}

export const DedustInit = {
    PREFIX: 0xde8402ce,

    create(args: {
        queryId: uint64
        customPayload: c.Cell | null
    }): DedustInit {
        return {
            $: 'DedustInit',
            ...args
        }
    },
    fromSlice(s: c.Slice): DedustInit {
        loadAndCheckPrefix32(s, 0xde8402ce, 'DedustInit');
        return {
            $: 'DedustInit',
            queryId: s.loadUintBig(64),
            customPayload: s.loadBoolean() ? s.loadRef() : null,
        }
    },
    store(self: DedustInit, b: c.Builder): void {
        b.storeUint(0xde8402ce, 32);
        b.storeUint(self.queryId, 64);
        storeTolkNullable<c.Cell>(self.customPayload, b,
            (v,b) => b.storeRef(v)
        );
    },
    toCell(self: DedustInit): c.Cell {
        return makeCellFrom<DedustInit>(self, DedustInit.store);
    }
}

/**
 > struct (0xc9a015da) DedustDepositPayload {
 >     amountX: coins
 >     amountY: coins
 >     minimalLiquidity: coins
 >     lockedLiquidityShare: uint16
 > }
 */
export interface DedustDepositPayload {
    readonly $: 'DedustDepositPayload'
    amountX: coins
    amountY: coins
    minimalLiquidity: coins
    lockedLiquidityShare: uint16
}

export const DedustDepositPayload = {
    PREFIX: 0xc9a015da,

    create(args: {
        amountX: coins
        amountY: coins
        minimalLiquidity: coins
        lockedLiquidityShare: uint16
    }): DedustDepositPayload {
        return {
            $: 'DedustDepositPayload',
            ...args
        }
    },
    fromSlice(s: c.Slice): DedustDepositPayload {
        loadAndCheckPrefix32(s, 0xc9a015da, 'DedustDepositPayload');
        return {
            $: 'DedustDepositPayload',
            amountX: s.loadCoins(),
            amountY: s.loadCoins(),
            minimalLiquidity: s.loadCoins(),
            lockedLiquidityShare: s.loadUintBig(16),
        }
    },
    store(self: DedustDepositPayload, b: c.Builder): void {
        b.storeUint(0xc9a015da, 32);
        b.storeCoins(self.amountX);
        b.storeCoins(self.amountY);
        b.storeCoins(self.minimalLiquidity);
        b.storeUint(self.lockedLiquidityShare, 16);
    },
    toCell(self: DedustDepositPayload): c.Cell {
        return makeCellFrom<DedustDepositPayload>(self, DedustDepositPayload.store);
    }
}

/**
 > struct (0xa5a7cbf8) DedustPayNative {
 >     queryId: uint64
 >     amount: coins
 >     paymentPayload: Cell<DedustDepositPayload>
 >     payoutConfig: cell
 > }
 */
export interface DedustPayNative {
    readonly $: 'DedustPayNative'
    queryId: uint64
    amount: coins
    paymentPayload: CellRef<DedustDepositPayload>
    payoutConfig: c.Cell
}

export const DedustPayNative = {
    PREFIX: 0xa5a7cbf8,

    create(args: {
        queryId: uint64
        amount: coins
        paymentPayload: CellRef<DedustDepositPayload>
        payoutConfig: c.Cell
    }): DedustPayNative {
        return {
            $: 'DedustPayNative',
            ...args
        }
    },
    fromSlice(s: c.Slice): DedustPayNative {
        loadAndCheckPrefix32(s, 0xa5a7cbf8, 'DedustPayNative');
        return {
            $: 'DedustPayNative',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
            paymentPayload: loadCellRef<DedustDepositPayload>(s, DedustDepositPayload.fromSlice),
            payoutConfig: s.loadRef(),
        }
    },
    store(self: DedustPayNative, b: c.Builder): void {
        b.storeUint(0xa5a7cbf8, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
        storeCellRef<DedustDepositPayload>(self.paymentPayload, b, DedustDepositPayload.store);
        b.storeRef(self.payoutConfig);
    },
    toCell(self: DedustPayNative): c.Cell {
        return makeCellFrom<DedustPayNative>(self, DedustPayNative.store);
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
 > struct BuyEvent {
 >     buyer: address
 >     tonInNet: coins
 >     jettonsOut: coins
 >     feeTon: coins
 >     realTonReserve: coins
 >     curveJettonBalance: coins
 >     tonInGross: coins
 >     migrationStarted: bool
 > }
 */
export interface BuyEvent {
    readonly $: 'BuyEvent'
    buyer: c.Address
    tonInNet: coins
    jettonsOut: coins
    feeTon: coins
    realTonReserve: coins
    curveJettonBalance: coins
    tonInGross: coins
    migrationStarted: boolean
}

export const BuyEvent = {
    create(args: {
        buyer: c.Address
        tonInNet: coins
        jettonsOut: coins
        feeTon: coins
        realTonReserve: coins
        curveJettonBalance: coins
        tonInGross: coins
        migrationStarted: boolean
    }): BuyEvent {
        return {
            $: 'BuyEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): BuyEvent {
        return {
            $: 'BuyEvent',
            buyer: s.loadAddress(),
            tonInNet: s.loadCoins(),
            jettonsOut: s.loadCoins(),
            feeTon: s.loadCoins(),
            realTonReserve: s.loadCoins(),
            curveJettonBalance: s.loadCoins(),
            tonInGross: s.loadCoins(),
            migrationStarted: s.loadBoolean(),
        }
    },
    store(self: BuyEvent, b: c.Builder): void {
        b.storeAddress(self.buyer);
        b.storeCoins(self.tonInNet);
        b.storeCoins(self.jettonsOut);
        b.storeCoins(self.feeTon);
        b.storeCoins(self.realTonReserve);
        b.storeCoins(self.curveJettonBalance);
        b.storeCoins(self.tonInGross);
        b.storeBit(self.migrationStarted);
    },
    toCell(self: BuyEvent): c.Cell {
        return makeCellFrom<BuyEvent>(self, BuyEvent.store);
    }
}

/**
 > struct SellEvent {
 >     seller: address
 >     jettonsIn: coins
 >     tonOutNet: coins
 >     feeTon: coins
 >     realTonReserve: coins
 >     curveJettonBalance: coins
 >     tonOutGross: coins
 > }
 */
export interface SellEvent {
    readonly $: 'SellEvent'
    seller: c.Address
    jettonsIn: coins
    tonOutNet: coins
    feeTon: coins
    realTonReserve: coins
    curveJettonBalance: coins
    tonOutGross: coins
}

export const SellEvent = {
    create(args: {
        seller: c.Address
        jettonsIn: coins
        tonOutNet: coins
        feeTon: coins
        realTonReserve: coins
        curveJettonBalance: coins
        tonOutGross: coins
    }): SellEvent {
        return {
            $: 'SellEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): SellEvent {
        return {
            $: 'SellEvent',
            seller: s.loadAddress(),
            jettonsIn: s.loadCoins(),
            tonOutNet: s.loadCoins(),
            feeTon: s.loadCoins(),
            realTonReserve: s.loadCoins(),
            curveJettonBalance: s.loadCoins(),
            tonOutGross: s.loadCoins(),
        }
    },
    store(self: SellEvent, b: c.Builder): void {
        b.storeAddress(self.seller);
        b.storeCoins(self.jettonsIn);
        b.storeCoins(self.tonOutNet);
        b.storeCoins(self.feeTon);
        b.storeCoins(self.realTonReserve);
        b.storeCoins(self.curveJettonBalance);
        b.storeCoins(self.tonOutGross);
    },
    toCell(self: SellEvent): c.Cell {
        return makeCellFrom<SellEvent>(self, SellEvent.store);
    }
}

/**
 > struct GraduateEvent {
 >     poolAddress: address
 >     poolSeedTon: coins
 >     poolSeedJettons: coins
 >     migrationFee: coins
 >     strandedJettons: coins
 > }
 */
export interface GraduateEvent {
    readonly $: 'GraduateEvent'
    poolAddress: c.Address
    poolSeedTon: coins
    poolSeedJettons: coins
    migrationFee: coins
    strandedJettons: coins
}

export const GraduateEvent = {
    create(args: {
        poolAddress: c.Address
        poolSeedTon: coins
        poolSeedJettons: coins
        migrationFee: coins
        strandedJettons: coins
    }): GraduateEvent {
        return {
            $: 'GraduateEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): GraduateEvent {
        return {
            $: 'GraduateEvent',
            poolAddress: s.loadAddress(),
            poolSeedTon: s.loadCoins(),
            poolSeedJettons: s.loadCoins(),
            migrationFee: s.loadCoins(),
            strandedJettons: s.loadCoins(),
        }
    },
    store(self: GraduateEvent, b: c.Builder): void {
        b.storeAddress(self.poolAddress);
        b.storeCoins(self.poolSeedTon);
        b.storeCoins(self.poolSeedJettons);
        b.storeCoins(self.migrationFee);
        b.storeCoins(self.strandedJettons);
    },
    toCell(self: GraduateEvent): c.Cell {
        return makeCellFrom<GraduateEvent>(self, GraduateEvent.store);
    }
}

/**
 > struct SlippageParseFailedEvent {
 >     seller: address
 >     jettonAmount: coins
 > }
 */
export interface SlippageParseFailedEvent {
    readonly $: 'SlippageParseFailedEvent'
    seller: c.Address
    jettonAmount: coins
}

export const SlippageParseFailedEvent = {
    create(args: {
        seller: c.Address
        jettonAmount: coins
    }): SlippageParseFailedEvent {
        return {
            $: 'SlippageParseFailedEvent',
            ...args
        }
    },
    fromSlice(s: c.Slice): SlippageParseFailedEvent {
        return {
            $: 'SlippageParseFailedEvent',
            seller: s.loadAddress(),
            jettonAmount: s.loadCoins(),
        }
    },
    store(self: SlippageParseFailedEvent, b: c.Builder): void {
        b.storeAddress(self.seller);
        b.storeCoins(self.jettonAmount);
    },
    toCell(self: SlippageParseFailedEvent): c.Cell {
        return makeCellFrom<SlippageParseFailedEvent>(self, SlippageParseFailedEvent.store);
    }
}

/**
 > struct (0xa0a0b030) LaunchMintFailed {
 >     queryId: uint64
 > }
 */
export interface LaunchMintFailed {
    readonly $: 'LaunchMintFailed'
    queryId: uint64
}

export const LaunchMintFailed = {
    PREFIX: 0xa0a0b030,

    create(args: {
        queryId: uint64
    }): LaunchMintFailed {
        return {
            $: 'LaunchMintFailed',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchMintFailed {
        loadAndCheckPrefix32(s, 0xa0a0b030, 'LaunchMintFailed');
        return {
            $: 'LaunchMintFailed',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: LaunchMintFailed, b: c.Builder): void {
        b.storeUint(0xa0a0b030, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: LaunchMintFailed): c.Cell {
        return makeCellFrom<LaunchMintFailed>(self, LaunchMintFailed.store);
    }
}

/**
 > struct (0xa0a0b031) ClaimCurveCreatorFees {
 >     queryId: uint64
 > }
 */
export interface ClaimCurveCreatorFees {
    readonly $: 'ClaimCurveCreatorFees'
    queryId: uint64
}

export const ClaimCurveCreatorFees = {
    PREFIX: 0xa0a0b031,

    create(args: {
        queryId: uint64
    }): ClaimCurveCreatorFees {
        return {
            $: 'ClaimCurveCreatorFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): ClaimCurveCreatorFees {
        loadAndCheckPrefix32(s, 0xa0a0b031, 'ClaimCurveCreatorFees');
        return {
            $: 'ClaimCurveCreatorFees',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: ClaimCurveCreatorFees, b: c.Builder): void {
        b.storeUint(0xa0a0b031, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: ClaimCurveCreatorFees): c.Cell {
        return makeCellFrom<ClaimCurveCreatorFees>(self, ClaimCurveCreatorFees.store);
    }
}

/**
 > struct (0xa0a0b034) FlushCreatorFees {
 >     queryId: uint64
 > }
 */
export interface FlushCreatorFees {
    readonly $: 'FlushCreatorFees'
    queryId: uint64
}

export const FlushCreatorFees = {
    PREFIX: 0xa0a0b034,

    create(args: {
        queryId: uint64
    }): FlushCreatorFees {
        return {
            $: 'FlushCreatorFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): FlushCreatorFees {
        loadAndCheckPrefix32(s, 0xa0a0b034, 'FlushCreatorFees');
        return {
            $: 'FlushCreatorFees',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: FlushCreatorFees, b: c.Builder): void {
        b.storeUint(0xa0a0b034, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: FlushCreatorFees): c.Cell {
        return makeCellFrom<FlushCreatorFees>(self, FlushCreatorFees.store);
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
 > struct (0xa0a0b060) RetryMigration {
 >     queryId: uint64
 > }
 */
export interface RetryMigration {
    readonly $: 'RetryMigration'
    queryId: uint64
}

export const RetryMigration = {
    PREFIX: 0xa0a0b060,

    create(args: {
        queryId: uint64
    }): RetryMigration {
        return {
            $: 'RetryMigration',
            ...args
        }
    },
    fromSlice(s: c.Slice): RetryMigration {
        loadAndCheckPrefix32(s, 0xa0a0b060, 'RetryMigration');
        return {
            $: 'RetryMigration',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: RetryMigration, b: c.Builder): void {
        b.storeUint(0xa0a0b060, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: RetryMigration): c.Cell {
        return makeCellFrom<RetryMigration>(self, RetryMigration.store);
    }
}

/**
 > struct (0xa0a0b061) ConfirmMigration {
 >     queryId: uint64
 > }
 */
export interface ConfirmMigration {
    readonly $: 'ConfirmMigration'
    queryId: uint64
}

export const ConfirmMigration = {
    PREFIX: 0xa0a0b061,

    create(args: {
        queryId: uint64
    }): ConfirmMigration {
        return {
            $: 'ConfirmMigration',
            ...args
        }
    },
    fromSlice(s: c.Slice): ConfirmMigration {
        loadAndCheckPrefix32(s, 0xa0a0b061, 'ConfirmMigration');
        return {
            $: 'ConfirmMigration',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: ConfirmMigration, b: c.Builder): void {
        b.storeUint(0xa0a0b061, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: ConfirmMigration): c.Cell {
        return makeCellFrom<ConfirmMigration>(self, ConfirmMigration.store);
    }
}

/**
 > struct (0x63554160) DepositNotification {
 >     queryId: uint64
 >     liquidity: coins
 >     lockedLiquidity: coins
 >     payload: cell?
 > }
 */
export interface DepositNotification {
    readonly $: 'DepositNotification'
    queryId: uint64
    liquidity: coins
    lockedLiquidity: coins
    payload: c.Cell | null
}

export const DepositNotification = {
    PREFIX: 0x63554160,

    create(args: {
        queryId: uint64
        liquidity: coins
        lockedLiquidity: coins
        payload: c.Cell | null
    }): DepositNotification {
        return {
            $: 'DepositNotification',
            ...args
        }
    },
    fromSlice(s: c.Slice): DepositNotification {
        loadAndCheckPrefix32(s, 0x63554160, 'DepositNotification');
        return {
            $: 'DepositNotification',
            queryId: s.loadUintBig(64),
            liquidity: s.loadCoins(),
            lockedLiquidity: s.loadCoins(),
            payload: s.loadBoolean() ? s.loadRef() : null,
        }
    },
    store(self: DepositNotification, b: c.Builder): void {
        b.storeUint(0x63554160, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.liquidity);
        b.storeCoins(self.lockedLiquidity);
        storeTolkNullable<c.Cell>(self.payload, b,
            (v,b) => b.storeRef(v)
        );
    },
    toCell(self: DepositNotification): c.Cell {
        return makeCellFrom<DepositNotification>(self, DepositNotification.store);
    }
}

/**
 > struct (0x9e0c2428) ProvidePositionState {
 >     queryId: uint64
 >     includePoolAddress: bool
 >     includeOwnerAddress: bool
 >     includeFees: bool
 >     includeRewards: bool
 > }
 */
export interface ProvidePositionState {
    readonly $: 'ProvidePositionState'
    queryId: uint64
    includePoolAddress: boolean
    includeOwnerAddress: boolean
    includeFees: boolean
    includeRewards: boolean
}

export const ProvidePositionState = {
    PREFIX: 0x9e0c2428,

    create(args: {
        queryId: uint64
        includePoolAddress: boolean
        includeOwnerAddress: boolean
        includeFees: boolean
        includeRewards: boolean
    }): ProvidePositionState {
        return {
            $: 'ProvidePositionState',
            ...args
        }
    },
    fromSlice(s: c.Slice): ProvidePositionState {
        loadAndCheckPrefix32(s, 0x9e0c2428, 'ProvidePositionState');
        return {
            $: 'ProvidePositionState',
            queryId: s.loadUintBig(64),
            includePoolAddress: s.loadBoolean(),
            includeOwnerAddress: s.loadBoolean(),
            includeFees: s.loadBoolean(),
            includeRewards: s.loadBoolean(),
        }
    },
    store(self: ProvidePositionState, b: c.Builder): void {
        b.storeUint(0x9e0c2428, 32);
        b.storeUint(self.queryId, 64);
        b.storeBit(self.includePoolAddress);
        b.storeBit(self.includeOwnerAddress);
        b.storeBit(self.includeFees);
        b.storeBit(self.includeRewards);
    },
    toCell(self: ProvidePositionState): c.Cell {
        return makeCellFrom<ProvidePositionState>(self, ProvidePositionState.store);
    }
}

/**
 > struct (0x52e659c0) TakePositionState {
 >     queryId: uint64
 >     liquidity: coins
 >     lockedLiquidity: coins
 >     rest: RemainingBitsAndRefs
 > }
 */
export interface TakePositionState {
    readonly $: 'TakePositionState'
    queryId: uint64
    liquidity: coins
    lockedLiquidity: coins
    rest: RemainingBitsAndRefs
}

export const TakePositionState = {
    PREFIX: 0x52e659c0,

    create(args: {
        queryId: uint64
        liquidity: coins
        lockedLiquidity: coins
        rest: RemainingBitsAndRefs
    }): TakePositionState {
        return {
            $: 'TakePositionState',
            ...args
        }
    },
    fromSlice(s: c.Slice): TakePositionState {
        loadAndCheckPrefix32(s, 0x52e659c0, 'TakePositionState');
        return {
            $: 'TakePositionState',
            queryId: s.loadUintBig(64),
            liquidity: s.loadCoins(),
            lockedLiquidity: s.loadCoins(),
            rest: loadTolkRemaining(s),
        }
    },
    store(self: TakePositionState, b: c.Builder): void {
        b.storeUint(0x52e659c0, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.liquidity);
        b.storeCoins(self.lockedLiquidity);
        storeTolkRemaining(self.rest, b);
    },
    toCell(self: TakePositionState): c.Cell {
        return makeCellFrom<TakePositionState>(self, TakePositionState.store);
    }
}

/**
 > enum LaunchSettlementPhase { 6 variants }
 */
export type LaunchSettlementPhase = bigint

export const LaunchSettlementPhase = {
    WaitingMints: 0n,
    WaitingServices: 1n,
    Ready: 2n,
    Finalizing: 3n,
    Complete: 4n,
    Cancelled: 5n,

    fromSlice(s: c.Slice): LaunchSettlementPhase {
        return s.loadUintBig(8);
    },
    store(self: LaunchSettlementPhase, b: c.Builder): void {
        b.storeUint(self, 8);
    },
    toCell(self: LaunchSettlementPhase): c.Cell {
        return makeCellFrom<LaunchSettlementPhase>(self, LaunchSettlementPhase.store);
    }
}

/**
 > struct LaunchSettlement {
 >     queryId: uint64
 >     preExistingBalance: coins
 >     phase: LaunchSettlementPhase
 >     factoryConfirmed: bool
 >     confirmInFlight: bool
 >     dropInFlight: bool
 >     retainedBufferLimit: coins
 >     recoveryId: uint64
 >     recoveryPending: uint5
 >     mintResolving: uint2
 > }
 */
export interface LaunchSettlement {
    readonly $: 'LaunchSettlement'
    queryId: uint64
    preExistingBalance: coins
    phase: LaunchSettlementPhase
    factoryConfirmed: boolean /* = false */
    confirmInFlight: boolean /* = false */
    dropInFlight: boolean /* = false */
    retainedBufferLimit: coins /* = 0 */
    recoveryId: uint64 /* = 0 */
    recoveryPending: uint5 /* = 0 */
    mintResolving: uint2 /* = 0 */
}

export const LaunchSettlement = {
    create(args: {
        queryId: uint64
        preExistingBalance: coins
        phase: LaunchSettlementPhase
        factoryConfirmed?: boolean /* = false */
        confirmInFlight?: boolean /* = false */
        dropInFlight?: boolean /* = false */
        retainedBufferLimit?: coins /* = 0 */
        recoveryId?: uint64 /* = 0 */
        recoveryPending?: uint5 /* = 0 */
        mintResolving?: uint2 /* = 0 */
    }): LaunchSettlement {
        return {
            $: 'LaunchSettlement',
            factoryConfirmed: false,
            confirmInFlight: false,
            dropInFlight: false,
            retainedBufferLimit: 0n,
            recoveryId: 0n,
            recoveryPending: 0n,
            mintResolving: 0n,
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchSettlement {
        return {
            $: 'LaunchSettlement',
            queryId: s.loadUintBig(64),
            preExistingBalance: s.loadCoins(),
            phase: LaunchSettlementPhase.fromSlice(s),
            factoryConfirmed: s.loadBoolean(),
            confirmInFlight: s.loadBoolean(),
            dropInFlight: s.loadBoolean(),
            retainedBufferLimit: s.loadCoins(),
            recoveryId: s.loadUintBig(64),
            recoveryPending: s.loadUintBig(5),
            mintResolving: s.loadUintBig(2),
        }
    },
    store(self: LaunchSettlement, b: c.Builder): void {
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.preExistingBalance);
        LaunchSettlementPhase.store(self.phase, b);
        b.storeBit(self.factoryConfirmed);
        b.storeBit(self.confirmInFlight);
        b.storeBit(self.dropInFlight);
        b.storeCoins(self.retainedBufferLimit);
        b.storeUint(self.recoveryId, 64);
        b.storeUint(self.recoveryPending, 5);
        b.storeUint(self.mintResolving, 2);
    },
    toCell(self: LaunchSettlement): c.Cell {
        return makeCellFrom<LaunchSettlement>(self, LaunchSettlement.store);
    }
}

/**
 > struct LaunchSettlementReply {
 >     settlement: LaunchSettlement?
 >     curveReceived: bool
 >     devReceived: bool
 >     adminDropped: bool
 >     minimumRetryValue: coins
 >     retainedBuffer: coins
 > }
 */
export interface LaunchSettlementReply {
    readonly $: 'LaunchSettlementReply'
    settlement: LaunchSettlement | null
    curveReceived: boolean
    devReceived: boolean
    adminDropped: boolean
    minimumRetryValue: coins
    retainedBuffer: coins
}

export const LaunchSettlementReply = {
    create(args: {
        settlement: LaunchSettlement | null
        curveReceived: boolean
        devReceived: boolean
        adminDropped: boolean
        minimumRetryValue: coins
        retainedBuffer: coins
    }): LaunchSettlementReply {
        return {
            $: 'LaunchSettlementReply',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchSettlementReply {
        return {
            $: 'LaunchSettlementReply',
            settlement: s.loadBoolean() ? LaunchSettlement.fromSlice(s) : null,
            curveReceived: s.loadBoolean(),
            devReceived: s.loadBoolean(),
            adminDropped: s.loadBoolean(),
            minimumRetryValue: s.loadCoins(),
            retainedBuffer: s.loadCoins(),
        }
    },
    store(self: LaunchSettlementReply, b: c.Builder): void {
        storeTolkNullable<LaunchSettlement>(self.settlement, b, LaunchSettlement.store);
        b.storeBit(self.curveReceived);
        b.storeBit(self.devReceived);
        b.storeBit(self.adminDropped);
        b.storeCoins(self.minimumRetryValue);
        b.storeCoins(self.retainedBuffer);
    },
    toCell(self: LaunchSettlementReply): c.Cell {
        return makeCellFrom<LaunchSettlementReply>(self, LaunchSettlementReply.store);
    }
}

/**
 > struct MigrationProgress {
 >     nativeQueryId: uint64
 >     jettonQueryId: uint64
 >     tonAmount: coins
 >     jettonAmount: coins
 >     nativeRetry: bool
 >     jettonRetry: bool
 >     depositGeneration: uint64
 >     closingDeposit: bool
 >     refundCheckId: uint64
 >     pendingNativeRefund: bool
 >     pendingJettonRefund: bool
 >     pendingDepositClose: bool
 > }
 */
export interface MigrationProgress {
    readonly $: 'MigrationProgress'
    nativeQueryId: uint64
    jettonQueryId: uint64
    tonAmount: coins
    jettonAmount: coins
    nativeRetry: boolean
    jettonRetry: boolean
    depositGeneration: uint64 /* = 1 */
    closingDeposit: boolean /* = false */
    refundCheckId: uint64 /* = 0 */
    pendingNativeRefund: boolean /* = false */
    pendingJettonRefund: boolean /* = false */
    pendingDepositClose: boolean /* = false */
}

export const MigrationProgress = {
    create(args: {
        nativeQueryId: uint64
        jettonQueryId: uint64
        tonAmount: coins
        jettonAmount: coins
        nativeRetry: boolean
        jettonRetry: boolean
        depositGeneration?: uint64 /* = 1 */
        closingDeposit?: boolean /* = false */
        refundCheckId?: uint64 /* = 0 */
        pendingNativeRefund?: boolean /* = false */
        pendingJettonRefund?: boolean /* = false */
        pendingDepositClose?: boolean /* = false */
    }): MigrationProgress {
        return {
            $: 'MigrationProgress',
            depositGeneration: 1n,
            closingDeposit: false,
            refundCheckId: 0n,
            pendingNativeRefund: false,
            pendingJettonRefund: false,
            pendingDepositClose: false,
            ...args
        }
    },
    fromSlice(s: c.Slice): MigrationProgress {
        return {
            $: 'MigrationProgress',
            nativeQueryId: s.loadUintBig(64),
            jettonQueryId: s.loadUintBig(64),
            tonAmount: s.loadCoins(),
            jettonAmount: s.loadCoins(),
            nativeRetry: s.loadBoolean(),
            jettonRetry: s.loadBoolean(),
            depositGeneration: s.loadUintBig(64),
            closingDeposit: s.loadBoolean(),
            refundCheckId: s.loadUintBig(64),
            pendingNativeRefund: s.loadBoolean(),
            pendingJettonRefund: s.loadBoolean(),
            pendingDepositClose: s.loadBoolean(),
        }
    },
    store(self: MigrationProgress, b: c.Builder): void {
        b.storeUint(self.nativeQueryId, 64);
        b.storeUint(self.jettonQueryId, 64);
        b.storeCoins(self.tonAmount);
        b.storeCoins(self.jettonAmount);
        b.storeBit(self.nativeRetry);
        b.storeBit(self.jettonRetry);
        b.storeUint(self.depositGeneration, 64);
        b.storeBit(self.closingDeposit);
        b.storeUint(self.refundCheckId, 64);
        b.storeBit(self.pendingNativeRefund);
        b.storeBit(self.pendingJettonRefund);
        b.storeBit(self.pendingDepositClose);
    },
    toCell(self: MigrationProgress): c.Cell {
        return makeCellFrom<MigrationProgress>(self, MigrationProgress.store);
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
 > struct LaunchProgress {
 >     protocolTreasury: address?
 >     curveReceived: bool
 >     devReceived: bool
 >     devTokens: coins
 >     creatorAccrued: coins
 > }
 */
export interface LaunchProgress {
    readonly $: 'LaunchProgress'
    protocolTreasury: c.Address | null
    curveReceived: boolean
    devReceived: boolean
    devTokens: coins
    creatorAccrued: coins
}

export const LaunchProgress = {
    create(args: {
        protocolTreasury: c.Address | null
        curveReceived: boolean
        devReceived: boolean
        devTokens: coins
        creatorAccrued: coins
    }): LaunchProgress {
        return {
            $: 'LaunchProgress',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchProgress {
        return {
            $: 'LaunchProgress',
            protocolTreasury: s.loadMaybeAddress(),
            curveReceived: s.loadBoolean(),
            devReceived: s.loadBoolean(),
            devTokens: s.loadCoins(),
            creatorAccrued: s.loadCoins(),
        }
    },
    store(self: LaunchProgress, b: c.Builder): void {
        b.storeAddress(self.protocolTreasury);
        b.storeBit(self.curveReceived);
        b.storeBit(self.devReceived);
        b.storeCoins(self.devTokens);
        b.storeCoins(self.creatorAccrued);
    },
    toCell(self: LaunchProgress): c.Cell {
        return makeCellFrom<LaunchProgress>(self, LaunchProgress.store);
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
 > struct LaunchConfig {
 >     master: address
 >     creator: address
 >     salt: uint64
 >     curveSupply: coins
 >     dexReserveSupply: coins
 >     graduationThreshold: coins
 >     options: Cell<LaunchOptions>
 > }
 */
export interface LaunchConfig {
    readonly $: 'LaunchConfig'
    master: c.Address
    creator: c.Address
    salt: uint64
    curveSupply: coins
    dexReserveSupply: coins
    graduationThreshold: coins
    options: CellRef<LaunchOptions>
}

export const LaunchConfig = {
    create(args: {
        master: c.Address
        creator: c.Address
        salt: uint64
        curveSupply: coins
        dexReserveSupply: coins
        graduationThreshold: coins
        options: CellRef<LaunchOptions>
    }): LaunchConfig {
        return {
            $: 'LaunchConfig',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchConfig {
        return {
            $: 'LaunchConfig',
            master: s.loadAddress(),
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            curveSupply: s.loadCoins(),
            dexReserveSupply: s.loadCoins(),
            graduationThreshold: s.loadCoins(),
            options: loadCellRef<LaunchOptions>(s, LaunchOptions.fromSlice),
        }
    },
    store(self: LaunchConfig, b: c.Builder): void {
        b.storeAddress(self.master);
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        b.storeCoins(self.curveSupply);
        b.storeCoins(self.dexReserveSupply);
        b.storeCoins(self.graduationThreshold);
        storeCellRef<LaunchOptions>(self.options, b, LaunchOptions.store);
    },
    toCell(self: LaunchConfig): c.Cell {
        return makeCellFrom<LaunchConfig>(self, LaunchConfig.store);
    }
}

/**
 > struct BondingCurveStorage {
 >     state: uint8
 >     jettonMinter: address?
 >     virtualTonReserve: coins
 >     realTonReserve: coins
 >     curveJettonBalance: coins
 >     feeAccrued: coins
 >     migrationReserve: coins
 >     config: Cell<LaunchConfig>
 >     dropAdminPending: bool
 >     pendingBuyTonInNet: coins
 >     progress: Cell<LaunchProgress>
 >     migration: Cell<MigrationProgress>?
 >     settlement: Cell<LaunchSettlement>?
 > }
 */
export interface BondingCurveStorage {
    readonly $: 'BondingCurveStorage'
    state: uint8
    jettonMinter: c.Address | null
    virtualTonReserve: coins
    realTonReserve: coins
    curveJettonBalance: coins
    feeAccrued: coins
    migrationReserve: coins
    config: CellRef<LaunchConfig>
    dropAdminPending: boolean
    pendingBuyTonInNet: coins
    progress: CellRef<LaunchProgress>
    migration: CellRef<MigrationProgress> | null /* = null */
    settlement: CellRef<LaunchSettlement> | null /* = null */
}

export const BondingCurveStorage = {
    create(args: {
        state: uint8
        jettonMinter: c.Address | null
        virtualTonReserve: coins
        realTonReserve: coins
        curveJettonBalance: coins
        feeAccrued: coins
        migrationReserve: coins
        config: CellRef<LaunchConfig>
        dropAdminPending: boolean
        pendingBuyTonInNet: coins
        progress: CellRef<LaunchProgress>
        migration?: CellRef<MigrationProgress> | null /* = null */
        settlement?: CellRef<LaunchSettlement> | null /* = null */
    }): BondingCurveStorage {
        return {
            $: 'BondingCurveStorage',
            migration: null,
            settlement: null,
            ...args
        }
    },
    fromSlice(s: c.Slice): BondingCurveStorage {
        return {
            $: 'BondingCurveStorage',
            state: s.loadUintBig(8),
            jettonMinter: s.loadMaybeAddress(),
            virtualTonReserve: s.loadCoins(),
            realTonReserve: s.loadCoins(),
            curveJettonBalance: s.loadCoins(),
            feeAccrued: s.loadCoins(),
            migrationReserve: s.loadCoins(),
            config: loadCellRef<LaunchConfig>(s, LaunchConfig.fromSlice),
            dropAdminPending: s.loadBoolean(),
            pendingBuyTonInNet: s.loadCoins(),
            progress: loadCellRef<LaunchProgress>(s, LaunchProgress.fromSlice),
            migration: s.loadBoolean() ? loadCellRef<MigrationProgress>(s, MigrationProgress.fromSlice) : null,
            settlement: s.loadBoolean() ? loadCellRef<LaunchSettlement>(s, LaunchSettlement.fromSlice) : null,
        }
    },
    store(self: BondingCurveStorage, b: c.Builder): void {
        b.storeUint(self.state, 8);
        b.storeAddress(self.jettonMinter);
        b.storeCoins(self.virtualTonReserve);
        b.storeCoins(self.realTonReserve);
        b.storeCoins(self.curveJettonBalance);
        b.storeCoins(self.feeAccrued);
        b.storeCoins(self.migrationReserve);
        storeCellRef<LaunchConfig>(self.config, b, LaunchConfig.store);
        b.storeBit(self.dropAdminPending);
        b.storeCoins(self.pendingBuyTonInNet);
        storeCellRef<LaunchProgress>(self.progress, b, LaunchProgress.store);
        storeTolkNullable<CellRef<MigrationProgress>>(self.migration, b,
            (v,b) => storeCellRef<MigrationProgress>(v, b, MigrationProgress.store)
        );
        storeTolkNullable<CellRef<LaunchSettlement>>(self.settlement, b,
            (v,b) => storeCellRef<LaunchSettlement>(v, b, LaunchSettlement.store)
        );
    },
    toCell(self: BondingCurveStorage): c.Cell {
        return makeCellFrom<BondingCurveStorage>(self, BondingCurveStorage.store);
    }
}

/**
 > struct BondingCurveDataReply {
 >     state: uint8
 >     creator: address
 >     salt: uint64
 >     jettonMinter: address?
 >     virtualTonReserve: coins
 >     realTonReserve: coins
 >     curveJettonBalance: coins
 >     curveSupply: coins
 >     dexReserveSupply: coins
 >     graduationThreshold: coins
 >     feeAccrued: coins
 >     migrationReserve: coins
 >     dropAdminPending: bool
 >     pendingBuyTonInNet: coins
 > }
 */
export interface BondingCurveDataReply {
    readonly $: 'BondingCurveDataReply'
    state: uint8
    creator: c.Address
    salt: uint64
    jettonMinter: c.Address | null
    virtualTonReserve: coins
    realTonReserve: coins
    curveJettonBalance: coins
    curveSupply: coins
    dexReserveSupply: coins
    graduationThreshold: coins
    feeAccrued: coins
    migrationReserve: coins
    dropAdminPending: boolean
    pendingBuyTonInNet: coins
}

export const BondingCurveDataReply = {
    create(args: {
        state: uint8
        creator: c.Address
        salt: uint64
        jettonMinter: c.Address | null
        virtualTonReserve: coins
        realTonReserve: coins
        curveJettonBalance: coins
        curveSupply: coins
        dexReserveSupply: coins
        graduationThreshold: coins
        feeAccrued: coins
        migrationReserve: coins
        dropAdminPending: boolean
        pendingBuyTonInNet: coins
    }): BondingCurveDataReply {
        return {
            $: 'BondingCurveDataReply',
            ...args
        }
    },
    fromSlice(s: c.Slice): BondingCurveDataReply {
        return {
            $: 'BondingCurveDataReply',
            state: s.loadUintBig(8),
            creator: s.loadAddress(),
            salt: s.loadUintBig(64),
            jettonMinter: s.loadMaybeAddress(),
            virtualTonReserve: s.loadCoins(),
            realTonReserve: s.loadCoins(),
            curveJettonBalance: s.loadCoins(),
            curveSupply: s.loadCoins(),
            dexReserveSupply: s.loadCoins(),
            graduationThreshold: s.loadCoins(),
            feeAccrued: s.loadCoins(),
            migrationReserve: s.loadCoins(),
            dropAdminPending: s.loadBoolean(),
            pendingBuyTonInNet: s.loadCoins(),
        }
    },
    store(self: BondingCurveDataReply, b: c.Builder): void {
        b.storeUint(self.state, 8);
        b.storeAddress(self.creator);
        b.storeUint(self.salt, 64);
        b.storeAddress(self.jettonMinter);
        b.storeCoins(self.virtualTonReserve);
        b.storeCoins(self.realTonReserve);
        b.storeCoins(self.curveJettonBalance);
        b.storeCoins(self.curveSupply);
        b.storeCoins(self.dexReserveSupply);
        b.storeCoins(self.graduationThreshold);
        b.storeCoins(self.feeAccrued);
        b.storeCoins(self.migrationReserve);
        b.storeBit(self.dropAdminPending);
        b.storeCoins(self.pendingBuyTonInNet);
    },
    toCell(self: BondingCurveDataReply): c.Cell {
        return makeCellFrom<BondingCurveDataReply>(self, BondingCurveDataReply.store);
    }
}

/**
 > struct FeeRatesReply {
 >     curveProtocolBps: int
 >     curveCreatorBps: int
 >     poolBaseFeeBps: int
 >     poolCreatorAllocationBps: int
 >     poolProtocolPpb: int
 >     poolCreatorPpb: int
 >     poolLpPpb: int
 >     dedustPpb: int
 > }
 */
export interface FeeRatesReply {
    readonly $: 'FeeRatesReply'
    curveProtocolBps: bigint
    curveCreatorBps: bigint
    poolBaseFeeBps: bigint
    poolCreatorAllocationBps: bigint
    poolProtocolPpb: bigint
    poolCreatorPpb: bigint
    poolLpPpb: bigint
    dedustPpb: bigint
}

export const FeeRatesReply = {
    create(args: {
        curveProtocolBps: bigint
        curveCreatorBps: bigint
        poolBaseFeeBps: bigint
        poolCreatorAllocationBps: bigint
        poolProtocolPpb: bigint
        poolCreatorPpb: bigint
        poolLpPpb: bigint
        dedustPpb: bigint
    }): FeeRatesReply {
        return {
            $: 'FeeRatesReply',
            ...args
        }
    },
    fromSlice(s: c.Slice): FeeRatesReply {
        throw new Error(`Can't unpack 'FeeRatesReply' from cell, because 'FeeRatesReply.curveProtocolBps' is 'int' (not int32/uint64/etc.)`);
    },
    store(self: FeeRatesReply, b: c.Builder): void {
        throw new Error(`Can't pack 'FeeRatesReply' to cell, because 'self.curveProtocolBps' is 'int' (not int32/uint64/etc.)`);
    },
    toCell(self: FeeRatesReply): c.Cell {
        return makeCellFrom<FeeRatesReply>(self, FeeRatesReply.store);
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
 > struct (0xa0a0b060) InitBuyback {
 >     queryId: uint64
 >     config: Cell<BuybackConfig>
 >     active: bool
 > }
 */
export interface InitBuyback {
    readonly $: 'InitBuyback'
    queryId: uint64
    config: CellRef<BuybackConfig>
    active: boolean
}

export const InitBuyback = {
    PREFIX: 0xa0a0b060,

    create(args: {
        queryId: uint64
        config: CellRef<BuybackConfig>
        active: boolean
    }): InitBuyback {
        return {
            $: 'InitBuyback',
            ...args
        }
    },
    fromSlice(s: c.Slice): InitBuyback {
        loadAndCheckPrefix32(s, 0xa0a0b060, 'InitBuyback');
        return {
            $: 'InitBuyback',
            queryId: s.loadUintBig(64),
            config: loadCellRef<BuybackConfig>(s, BuybackConfig.fromSlice),
            active: s.loadBoolean(),
        }
    },
    store(self: InitBuyback, b: c.Builder): void {
        b.storeUint(0xa0a0b060, 32);
        b.storeUint(self.queryId, 64);
        storeCellRef<BuybackConfig>(self.config, b, BuybackConfig.store);
        b.storeBit(self.active);
    },
    toCell(self: InitBuyback): c.Cell {
        return makeCellFrom<InitBuyback>(self, InitBuyback.store);
    }
}

/**
 > struct (0xa0a0b065) PrepareBuyback {
 >     queryId: uint64
 > }
 */
export interface PrepareBuyback {
    readonly $: 'PrepareBuyback'
    queryId: uint64
}

export const PrepareBuyback = {
    PREFIX: 0xa0a0b065,

    create(args: {
        queryId: uint64
    }): PrepareBuyback {
        return {
            $: 'PrepareBuyback',
            ...args
        }
    },
    fromSlice(s: c.Slice): PrepareBuyback {
        loadAndCheckPrefix32(s, 0xa0a0b065, 'PrepareBuyback');
        return {
            $: 'PrepareBuyback',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: PrepareBuyback, b: c.Builder): void {
        b.storeUint(0xa0a0b065, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: PrepareBuyback): c.Cell {
        return makeCellFrom<PrepareBuyback>(self, PrepareBuyback.store);
    }
}

/**
 > struct BuybackConfig {
 >     minter: address
 >     collector: address
 >     splitter: address
 >     creatorFeeBps: uint16
 > }
 */
export interface BuybackConfig {
    readonly $: 'BuybackConfig'
    minter: c.Address
    collector: c.Address
    splitter: c.Address
    creatorFeeBps: uint16
}

export const BuybackConfig = {
    create(args: {
        minter: c.Address
        collector: c.Address
        splitter: c.Address
        creatorFeeBps: uint16
    }): BuybackConfig {
        return {
            $: 'BuybackConfig',
            ...args
        }
    },
    fromSlice(s: c.Slice): BuybackConfig {
        return {
            $: 'BuybackConfig',
            minter: s.loadAddress(),
            collector: s.loadAddress(),
            splitter: s.loadAddress(),
            creatorFeeBps: s.loadUintBig(16),
        }
    },
    store(self: BuybackConfig, b: c.Builder): void {
        b.storeAddress(self.minter);
        b.storeAddress(self.collector);
        b.storeAddress(self.splitter);
        b.storeUint(self.creatorFeeBps, 16);
    },
    toCell(self: BuybackConfig): c.Cell {
        return makeCellFrom<BuybackConfig>(self, BuybackConfig.store);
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

/**
 > struct (0xa0a0b044) CreditCurveFees {
 >     queryId: uint64
 >     amount: coins
 > }
 */
export interface CreditCurveFees {
    readonly $: 'CreditCurveFees'
    queryId: uint64
    amount: coins
}

export const CreditCurveFees = {
    PREFIX: 0xa0a0b044,

    create(args: {
        queryId: uint64
        amount: coins
    }): CreditCurveFees {
        return {
            $: 'CreditCurveFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): CreditCurveFees {
        loadAndCheckPrefix32(s, 0xa0a0b044, 'CreditCurveFees');
        return {
            $: 'CreditCurveFees',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
        }
    },
    store(self: CreditCurveFees, b: c.Builder): void {
        b.storeUint(0xa0a0b044, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
    },
    toCell(self: CreditCurveFees): c.Cell {
        return makeCellFrom<CreditCurveFees>(self, CreditCurveFees.store);
    }
}

/**
 > struct (0xa0a0b087) ResolveLaunchMint {
 >     queryId: uint64
 >     leg: uint3
 > }
 */
export interface ResolveLaunchMint {
    readonly $: 'ResolveLaunchMint'
    queryId: uint64
    leg: uint3
}

export const ResolveLaunchMint = {
    PREFIX: 0xa0a0b087,

    create(args: {
        queryId: uint64
        leg: uint3
    }): ResolveLaunchMint {
        return {
            $: 'ResolveLaunchMint',
            ...args
        }
    },
    fromSlice(s: c.Slice): ResolveLaunchMint {
        loadAndCheckPrefix32(s, 0xa0a0b087, 'ResolveLaunchMint');
        return {
            $: 'ResolveLaunchMint',
            queryId: s.loadUintBig(64),
            leg: s.loadUintBig(3),
        }
    },
    store(self: ResolveLaunchMint, b: c.Builder): void {
        b.storeUint(0xa0a0b087, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.leg, 3);
    },
    toCell(self: ResolveLaunchMint): c.Cell {
        return makeCellFrom<ResolveLaunchMint>(self, ResolveLaunchMint.store);
    }
}

/**
 > struct (0xa0a0b088) InspectLaunchMint {
 >     queryId: uint64
 >     leg: uint3
 >     curve: address
 > }
 */
export interface InspectLaunchMint {
    readonly $: 'InspectLaunchMint'
    queryId: uint64
    leg: uint3
    curve: c.Address
}

export const InspectLaunchMint = {
    PREFIX: 0xa0a0b088,

    create(args: {
        queryId: uint64
        leg: uint3
        curve: c.Address
    }): InspectLaunchMint {
        return {
            $: 'InspectLaunchMint',
            ...args
        }
    },
    fromSlice(s: c.Slice): InspectLaunchMint {
        loadAndCheckPrefix32(s, 0xa0a0b088, 'InspectLaunchMint');
        return {
            $: 'InspectLaunchMint',
            queryId: s.loadUintBig(64),
            leg: s.loadUintBig(3),
            curve: s.loadAddress(),
        }
    },
    store(self: InspectLaunchMint, b: c.Builder): void {
        b.storeUint(0xa0a0b088, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.leg, 3);
        b.storeAddress(self.curve);
    },
    toCell(self: InspectLaunchMint): c.Cell {
        return makeCellFrom<InspectLaunchMint>(self, InspectLaunchMint.store);
    }
}

/**
 > struct (0xa0a0b089) LaunchMintInspection {
 >     queryId: uint64
 >     leg: uint3
 >     delivered: bool
 >     amount: coins
 > }
 */
export interface LaunchMintInspection {
    readonly $: 'LaunchMintInspection'
    queryId: uint64
    leg: uint3
    delivered: boolean
    amount: coins
}

export const LaunchMintInspection = {
    PREFIX: 0xa0a0b089,

    create(args: {
        queryId: uint64
        leg: uint3
        delivered: boolean
        amount: coins
    }): LaunchMintInspection {
        return {
            $: 'LaunchMintInspection',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchMintInspection {
        loadAndCheckPrefix32(s, 0xa0a0b089, 'LaunchMintInspection');
        return {
            $: 'LaunchMintInspection',
            queryId: s.loadUintBig(64),
            leg: s.loadUintBig(3),
            delivered: s.loadBoolean(),
            amount: s.loadCoins(),
        }
    },
    store(self: LaunchMintInspection, b: c.Builder): void {
        b.storeUint(0xa0a0b089, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.leg, 3);
        b.storeBit(self.delivered);
        b.storeCoins(self.amount);
    },
    toCell(self: LaunchMintInspection): c.Cell {
        return makeCellFrom<LaunchMintInspection>(self, LaunchMintInspection.store);
    }
}

/**
 > struct (0xa0a0b08a) LaunchMintResolved {
 >     queryId: uint64
 >     leg: uint3
 >     delivered: bool
 >     failed: bool
 >     amount: coins
 > }
 */
export interface LaunchMintResolved {
    readonly $: 'LaunchMintResolved'
    queryId: uint64
    leg: uint3
    delivered: boolean
    failed: boolean
    amount: coins
}

export const LaunchMintResolved = {
    PREFIX: 0xa0a0b08a,

    create(args: {
        queryId: uint64
        leg: uint3
        delivered: boolean
        failed: boolean
        amount: coins
    }): LaunchMintResolved {
        return {
            $: 'LaunchMintResolved',
            ...args
        }
    },
    fromSlice(s: c.Slice): LaunchMintResolved {
        loadAndCheckPrefix32(s, 0xa0a0b08a, 'LaunchMintResolved');
        return {
            $: 'LaunchMintResolved',
            queryId: s.loadUintBig(64),
            leg: s.loadUintBig(3),
            delivered: s.loadBoolean(),
            failed: s.loadBoolean(),
            amount: s.loadCoins(),
        }
    },
    store(self: LaunchMintResolved, b: c.Builder): void {
        b.storeUint(0xa0a0b08a, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.leg, 3);
        b.storeBit(self.delivered);
        b.storeBit(self.failed);
        b.storeCoins(self.amount);
    },
    toCell(self: LaunchMintResolved): c.Cell {
        return makeCellFrom<LaunchMintResolved>(self, LaunchMintResolved.store);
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
 > struct (0xa0a0b067) MigrationJettonRefund {
 >     queryId: uint64
 >     depositGeneration: uint64
 >     amount: coins
 >     closingDeposit: bool
 > }
 */
export interface MigrationJettonRefund {
    readonly $: 'MigrationJettonRefund'
    queryId: uint64
    depositGeneration: uint64
    amount: coins
    closingDeposit: boolean /* = true */
}

export const MigrationJettonRefund = {
    PREFIX: 0xa0a0b067,

    create(args: {
        queryId: uint64
        depositGeneration: uint64
        amount: coins
        closingDeposit?: boolean /* = true */
    }): MigrationJettonRefund {
        return {
            $: 'MigrationJettonRefund',
            closingDeposit: true,
            ...args
        }
    },
    fromSlice(s: c.Slice): MigrationJettonRefund {
        loadAndCheckPrefix32(s, 0xa0a0b067, 'MigrationJettonRefund');
        return {
            $: 'MigrationJettonRefund',
            queryId: s.loadUintBig(64),
            depositGeneration: s.loadUintBig(64),
            amount: s.loadCoins(),
            closingDeposit: s.loadBoolean(),
        }
    },
    store(self: MigrationJettonRefund, b: c.Builder): void {
        b.storeUint(0xa0a0b067, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.depositGeneration, 64);
        b.storeCoins(self.amount);
        b.storeBit(self.closingDeposit);
    },
    toCell(self: MigrationJettonRefund): c.Cell {
        return makeCellFrom<MigrationJettonRefund>(self, MigrationJettonRefund.store);
    }
}

/**
 > struct (0xa0a0b068) ProbeMigrationJettonRefund {
 >     queryId: uint64
 >     depositGeneration: uint64
 > }
 */
export interface ProbeMigrationJettonRefund {
    readonly $: 'ProbeMigrationJettonRefund'
    queryId: uint64
    depositGeneration: uint64
}

export const ProbeMigrationJettonRefund = {
    PREFIX: 0xa0a0b068,

    create(args: {
        queryId: uint64
        depositGeneration: uint64
    }): ProbeMigrationJettonRefund {
        return {
            $: 'ProbeMigrationJettonRefund',
            ...args
        }
    },
    fromSlice(s: c.Slice): ProbeMigrationJettonRefund {
        loadAndCheckPrefix32(s, 0xa0a0b068, 'ProbeMigrationJettonRefund');
        return {
            $: 'ProbeMigrationJettonRefund',
            queryId: s.loadUintBig(64),
            depositGeneration: s.loadUintBig(64),
        }
    },
    store(self: ProbeMigrationJettonRefund, b: c.Builder): void {
        b.storeUint(0xa0a0b068, 32);
        b.storeUint(self.queryId, 64);
        b.storeUint(self.depositGeneration, 64);
    },
    toCell(self: ProbeMigrationJettonRefund): c.Cell {
        return makeCellFrom<ProbeMigrationJettonRefund>(self, ProbeMigrationJettonRefund.store);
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
 > struct (0xa0a0b051) TransferDelivered {
 >     queryId: uint64
 >     amount: coins
 > }
 */
export interface TransferDelivered {
    readonly $: 'TransferDelivered'
    queryId: uint64
    amount: coins
}

export const TransferDelivered = {
    PREFIX: 0xa0a0b051,

    create(args: {
        queryId: uint64
        amount: coins
    }): TransferDelivered {
        return {
            $: 'TransferDelivered',
            ...args
        }
    },
    fromSlice(s: c.Slice): TransferDelivered {
        loadAndCheckPrefix32(s, 0xa0a0b051, 'TransferDelivered');
        return {
            $: 'TransferDelivered',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
        }
    },
    store(self: TransferDelivered, b: c.Builder): void {
        b.storeUint(0xa0a0b051, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
    },
    toCell(self: TransferDelivered): c.Cell {
        return makeCellFrom<TransferDelivered>(self, TransferDelivered.store);
    }
}

/**
 > struct (0xa0a0b052) TransferFailed {
 >     queryId: uint64
 >     amount: coins
 > }
 */
export interface TransferFailed {
    readonly $: 'TransferFailed'
    queryId: uint64
    amount: coins
}

export const TransferFailed = {
    PREFIX: 0xa0a0b052,

    create(args: {
        queryId: uint64
        amount: coins
    }): TransferFailed {
        return {
            $: 'TransferFailed',
            ...args
        }
    },
    fromSlice(s: c.Slice): TransferFailed {
        loadAndCheckPrefix32(s, 0xa0a0b052, 'TransferFailed');
        return {
            $: 'TransferFailed',
            queryId: s.loadUintBig(64),
            amount: s.loadCoins(),
        }
    },
    store(self: TransferFailed, b: c.Builder): void {
        b.storeUint(0xa0a0b052, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.amount);
    },
    toCell(self: TransferFailed): c.Cell {
        return makeCellFrom<TransferFailed>(self, TransferFailed.store);
    }
}

/**
 > struct (0xa0a0b053) AskToTransferTracked {
 >     queryId: uint64
 >     jettonAmount: coins
 >     transferRecipient: address
 >     sendExcessesTo: address?
 >     customPayload: cell?
 >     forwardTonAmount: coins
 >     forwardPayload: ForwardPayloadRemainder
 > }
 */
export interface AskToTransferTracked {
    readonly $: 'AskToTransferTracked'
    queryId: uint64
    jettonAmount: coins
    transferRecipient: c.Address
    sendExcessesTo: c.Address | null
    customPayload: c.Cell | null
    forwardTonAmount: coins
    forwardPayload: ForwardPayloadRemainder
}

export const AskToTransferTracked = {
    PREFIX: 0xa0a0b053,

    create(args: {
        queryId: uint64
        jettonAmount: coins
        transferRecipient: c.Address
        sendExcessesTo: c.Address | null
        customPayload: c.Cell | null
        forwardTonAmount: coins
        forwardPayload: ForwardPayloadRemainder
    }): AskToTransferTracked {
        return {
            $: 'AskToTransferTracked',
            ...args
        }
    },
    fromSlice(s: c.Slice): AskToTransferTracked {
        loadAndCheckPrefix32(s, 0xa0a0b053, 'AskToTransferTracked');
        return {
            $: 'AskToTransferTracked',
            queryId: s.loadUintBig(64),
            jettonAmount: s.loadCoins(),
            transferRecipient: s.loadAddress(),
            sendExcessesTo: s.loadMaybeAddress(),
            customPayload: s.loadBoolean() ? s.loadRef() : null,
            forwardTonAmount: s.loadCoins(),
            forwardPayload: ForwardPayloadRemainder.fromSlice(s),
        }
    },
    store(self: AskToTransferTracked, b: c.Builder): void {
        b.storeUint(0xa0a0b053, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.jettonAmount);
        b.storeAddress(self.transferRecipient);
        b.storeAddress(self.sendExcessesTo);
        storeTolkNullable<c.Cell>(self.customPayload, b,
            (v,b) => b.storeRef(v)
        );
        b.storeCoins(self.forwardTonAmount);
        ForwardPayloadRemainder.store(self.forwardPayload, b);
    },
    toCell(self: AskToTransferTracked): c.Cell {
        return makeCellFrom<AskToTransferTracked>(self, AskToTransferTracked.store);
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
 > type ForwardPayloadRemainder = RemainingBitsAndRefs
 */
export type ForwardPayloadRemainder = RemainingBitsAndRefs

export const ForwardPayloadRemainder = {
    fromSlice(s: c.Slice): ForwardPayloadRemainder {
        return loadTolkRemaining(s);
    },
    store(self: ForwardPayloadRemainder, b: c.Builder): void {
        storeTolkRemaining(self, b);
    },
    toCell(self: ForwardPayloadRemainder): c.Cell {
        return makeCellFrom<ForwardPayloadRemainder>(self, ForwardPayloadRemainder.store);
    }
}

/**
 > struct (0b0) PayloadInline {
 >     value: RemainingBitsAndRefs
 > }
 */
export interface PayloadInline {
    readonly $: 'PayloadInline'
    value: RemainingBitsAndRefs
}

export const PayloadInline = {
    PREFIX: 0b0,

    create(args: {
        value: RemainingBitsAndRefs
    }): PayloadInline {
        return {
            $: 'PayloadInline',
            ...args
        }
    },
    fromSlice(s: c.Slice): PayloadInline {
        loadAndCheckPrefix(s, 0b0, 1, 'PayloadInline');
        return {
            $: 'PayloadInline',
            value: loadTolkRemaining(s),
        }
    },
    store(self: PayloadInline, b: c.Builder): void {
        b.storeUint(0b0, 1);
        storeTolkRemaining(self.value, b);
    },
    toCell(self: PayloadInline): c.Cell {
        return makeCellFrom<PayloadInline>(self, PayloadInline.store);
    }
}

/**
 > struct (0b1) PayloadInRef {
 >     value: Cell<RemainingBitsAndRefs>
 > }
 */
export interface PayloadInRef {
    readonly $: 'PayloadInRef'
    value: CellRef<RemainingBitsAndRefs>
}

export const PayloadInRef = {
    PREFIX: 0b1,

    create(args: {
        value: CellRef<RemainingBitsAndRefs>
    }): PayloadInRef {
        return {
            $: 'PayloadInRef',
            ...args
        }
    },
    fromSlice(s: c.Slice): PayloadInRef {
        loadAndCheckPrefix(s, 0b1, 1, 'PayloadInRef');
        return {
            $: 'PayloadInRef',
            value: loadCellRef<RemainingBitsAndRefs>(s, loadTolkRemaining),
        }
    },
    store(self: PayloadInRef, b: c.Builder): void {
        b.storeUint(0b1, 1);
        storeCellRef<RemainingBitsAndRefs>(self.value, b, storeTolkRemaining);
    },
    toCell(self: PayloadInRef): c.Cell {
        return makeCellFrom<PayloadInRef>(self, PayloadInRef.store);
    }
}

/**
 > struct (0x0f8a7ea5) AskToTransfer {
 >     queryId: uint64
 >     jettonAmount: coins
 >     transferRecipient: address
 >     sendExcessesTo: address?
 >     customPayload: cell?
 >     forwardTonAmount: coins
 >     forwardPayload: ForwardPayloadRemainder
 > }
 */
export interface AskToTransfer {
    readonly $: 'AskToTransfer'
    queryId: uint64
    jettonAmount: coins
    transferRecipient: c.Address
    sendExcessesTo: c.Address | null
    customPayload: c.Cell | null
    forwardTonAmount: coins
    forwardPayload: PayloadInline | PayloadInRef
}

export const AskToTransfer = {
    PREFIX: 0x0f8a7ea5,

    create(args: {
        queryId: uint64
        jettonAmount: coins
        transferRecipient: c.Address
        sendExcessesTo: c.Address | null
        customPayload: c.Cell | null
        forwardTonAmount: coins
        forwardPayload: PayloadInline | PayloadInRef
    }): AskToTransfer {
        return {
            $: 'AskToTransfer',
            ...args
        }
    },
    fromSlice(s: c.Slice): AskToTransfer {
        loadAndCheckPrefix32(s, 0x0f8a7ea5, 'AskToTransfer');
        return {
            $: 'AskToTransfer',
            queryId: s.loadUintBig(64),
            jettonAmount: s.loadCoins(),
            transferRecipient: s.loadAddress(),
            sendExcessesTo: s.loadMaybeAddress(),
            customPayload: s.loadBoolean() ? s.loadRef() : null,
            forwardTonAmount: s.loadCoins(),
            forwardPayload: lookupPrefix(s, 0b0, 1) ? PayloadInline.fromSlice(s) :
                lookupPrefix(s, 0b1, 1) ? PayloadInRef.fromSlice(s) :
                throwNonePrefixMatch('AskToTransfer.forwardPayload'),
        }
    },
    store(self: AskToTransfer, b: c.Builder): void {
        b.storeUint(0x0f8a7ea5, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.jettonAmount);
        b.storeAddress(self.transferRecipient);
        b.storeAddress(self.sendExcessesTo);
        storeTolkNullable<c.Cell>(self.customPayload, b,
            (v,b) => b.storeRef(v)
        );
        b.storeCoins(self.forwardTonAmount);
        switch (self.forwardPayload.$) {
            case 'PayloadInline':
                PayloadInline.store(self.forwardPayload, b);
                break;
            case 'PayloadInRef':
                PayloadInRef.store(self.forwardPayload, b);
                break;
        }
    },
    toCell(self: AskToTransfer): c.Cell {
        return makeCellFrom<AskToTransfer>(self, AskToTransfer.store);
    }
}

/**
 > struct (0x7362d09c) TransferNotificationForRecipient {
 >     queryId: uint64
 >     jettonAmount: coins
 >     transferInitiator: address?
 >     forwardPayload: ForwardPayloadRemainder
 > }
 */
export interface TransferNotificationForRecipient {
    readonly $: 'TransferNotificationForRecipient'
    queryId: uint64
    jettonAmount: coins
    transferInitiator: c.Address | null
    forwardPayload: PayloadInline | PayloadInRef
}

export const TransferNotificationForRecipient = {
    PREFIX: 0x7362d09c,

    create(args: {
        queryId: uint64
        jettonAmount: coins
        transferInitiator: c.Address | null
        forwardPayload: PayloadInline | PayloadInRef
    }): TransferNotificationForRecipient {
        return {
            $: 'TransferNotificationForRecipient',
            ...args
        }
    },
    fromSlice(s: c.Slice): TransferNotificationForRecipient {
        loadAndCheckPrefix32(s, 0x7362d09c, 'TransferNotificationForRecipient');
        return {
            $: 'TransferNotificationForRecipient',
            queryId: s.loadUintBig(64),
            jettonAmount: s.loadCoins(),
            transferInitiator: s.loadMaybeAddress(),
            forwardPayload: lookupPrefix(s, 0b0, 1) ? PayloadInline.fromSlice(s) :
                lookupPrefix(s, 0b1, 1) ? PayloadInRef.fromSlice(s) :
                throwNonePrefixMatch('TransferNotificationForRecipient.forwardPayload'),
        }
    },
    store(self: TransferNotificationForRecipient, b: c.Builder): void {
        b.storeUint(0x7362d09c, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.jettonAmount);
        b.storeAddress(self.transferInitiator);
        switch (self.forwardPayload.$) {
            case 'PayloadInline':
                PayloadInline.store(self.forwardPayload, b);
                break;
            case 'PayloadInRef':
                PayloadInRef.store(self.forwardPayload, b);
                break;
        }
    },
    toCell(self: TransferNotificationForRecipient): c.Cell {
        return makeCellFrom<TransferNotificationForRecipient>(self, TransferNotificationForRecipient.store);
    }
}

/**
 > struct (0x178d4519) InternalTransferStep {
 >     queryId: uint64
 >     jettonAmount: coins
 >     transferInitiator: address?
 >     sendExcessesTo: address?
 >     forwardTonAmount: coins
 >     forwardPayload: ForwardPayloadRemainder
 > }
 */
export interface InternalTransferStep {
    readonly $: 'InternalTransferStep'
    queryId: uint64
    jettonAmount: coins
    transferInitiator: c.Address | null
    sendExcessesTo: c.Address | null
    forwardTonAmount: coins
    forwardPayload: PayloadInline | PayloadInRef
}

export const InternalTransferStep = {
    PREFIX: 0x178d4519,

    create(args: {
        queryId: uint64
        jettonAmount: coins
        transferInitiator: c.Address | null
        sendExcessesTo: c.Address | null
        forwardTonAmount: coins
        forwardPayload: PayloadInline | PayloadInRef
    }): InternalTransferStep {
        return {
            $: 'InternalTransferStep',
            ...args
        }
    },
    fromSlice(s: c.Slice): InternalTransferStep {
        loadAndCheckPrefix32(s, 0x178d4519, 'InternalTransferStep');
        return {
            $: 'InternalTransferStep',
            queryId: s.loadUintBig(64),
            jettonAmount: s.loadCoins(),
            transferInitiator: s.loadMaybeAddress(),
            sendExcessesTo: s.loadMaybeAddress(),
            forwardTonAmount: s.loadCoins(),
            forwardPayload: lookupPrefix(s, 0b0, 1) ? PayloadInline.fromSlice(s) :
                lookupPrefix(s, 0b1, 1) ? PayloadInRef.fromSlice(s) :
                throwNonePrefixMatch('InternalTransferStep.forwardPayload'),
        }
    },
    store(self: InternalTransferStep, b: c.Builder): void {
        b.storeUint(0x178d4519, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.jettonAmount);
        b.storeAddress(self.transferInitiator);
        b.storeAddress(self.sendExcessesTo);
        b.storeCoins(self.forwardTonAmount);
        switch (self.forwardPayload.$) {
            case 'PayloadInline':
                PayloadInline.store(self.forwardPayload, b);
                break;
            case 'PayloadInRef':
                PayloadInRef.store(self.forwardPayload, b);
                break;
        }
    },
    toCell(self: InternalTransferStep): c.Cell {
        return makeCellFrom<InternalTransferStep>(self, InternalTransferStep.store);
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
 > struct (0x2c76b973) RequestWalletAddress {
 >     queryId: uint64
 >     ownerAddress: address
 >     includeOwnerAddress: bool
 > }
 */
export interface RequestWalletAddress {
    readonly $: 'RequestWalletAddress'
    queryId: uint64
    ownerAddress: c.Address
    includeOwnerAddress: boolean
}

export const RequestWalletAddress = {
    PREFIX: 0x2c76b973,

    create(args: {
        queryId: uint64
        ownerAddress: c.Address
        includeOwnerAddress: boolean
    }): RequestWalletAddress {
        return {
            $: 'RequestWalletAddress',
            ...args
        }
    },
    fromSlice(s: c.Slice): RequestWalletAddress {
        loadAndCheckPrefix32(s, 0x2c76b973, 'RequestWalletAddress');
        return {
            $: 'RequestWalletAddress',
            queryId: s.loadUintBig(64),
            ownerAddress: s.loadAddress(),
            includeOwnerAddress: s.loadBoolean(),
        }
    },
    store(self: RequestWalletAddress, b: c.Builder): void {
        b.storeUint(0x2c76b973, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.ownerAddress);
        b.storeBit(self.includeOwnerAddress);
    },
    toCell(self: RequestWalletAddress): c.Cell {
        return makeCellFrom<RequestWalletAddress>(self, RequestWalletAddress.store);
    }
}

/**
 > struct (0xd1735400) ResponseWalletAddress {
 >     queryId: uint64
 >     jettonWalletAddress: address?
 >     ownerAddress: Cell<address>?
 > }
 */
export interface ResponseWalletAddress {
    readonly $: 'ResponseWalletAddress'
    queryId: uint64
    jettonWalletAddress: c.Address | null
    ownerAddress: CellRef<c.Address> | null
}

export const ResponseWalletAddress = {
    PREFIX: 0xd1735400,

    create(args: {
        queryId: uint64
        jettonWalletAddress: c.Address | null
        ownerAddress: CellRef<c.Address> | null
    }): ResponseWalletAddress {
        return {
            $: 'ResponseWalletAddress',
            ...args
        }
    },
    fromSlice(s: c.Slice): ResponseWalletAddress {
        loadAndCheckPrefix32(s, 0xd1735400, 'ResponseWalletAddress');
        return {
            $: 'ResponseWalletAddress',
            queryId: s.loadUintBig(64),
            jettonWalletAddress: s.loadMaybeAddress(),
            ownerAddress: s.loadBoolean() ? loadCellRef<c.Address>(s,
                (s) => s.loadAddress()
            ) : null,
        }
    },
    store(self: ResponseWalletAddress, b: c.Builder): void {
        b.storeUint(0xd1735400, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.jettonWalletAddress);
        storeTolkNullable<CellRef<c.Address>>(self.ownerAddress, b,
            (v,b) => { storeCellRef<c.Address>(v, b,
                (v,b) => b.storeAddress(v)
            ); }
        );
    },
    toCell(self: ResponseWalletAddress): c.Cell {
        return makeCellFrom<ResponseWalletAddress>(self, ResponseWalletAddress.store);
    }
}

/**
 > struct (0x642b7d07) MintNewJettons {
 >     queryId: uint64
 >     mintRecipient: address
 >     tonAmount: coins
 >     internalTransferMsg: Cell<InternalTransferStep>
 > }
 */
export interface MintNewJettons {
    readonly $: 'MintNewJettons'
    queryId: uint64
    mintRecipient: c.Address
    tonAmount: coins
    internalTransferMsg: CellRef<InternalTransferStep>
}

export const MintNewJettons = {
    PREFIX: 0x642b7d07,

    create(args: {
        queryId: uint64
        mintRecipient: c.Address
        tonAmount: coins
        internalTransferMsg: CellRef<InternalTransferStep>
    }): MintNewJettons {
        return {
            $: 'MintNewJettons',
            ...args
        }
    },
    fromSlice(s: c.Slice): MintNewJettons {
        loadAndCheckPrefix32(s, 0x642b7d07, 'MintNewJettons');
        return {
            $: 'MintNewJettons',
            queryId: s.loadUintBig(64),
            mintRecipient: s.loadAddress(),
            tonAmount: s.loadCoins(),
            internalTransferMsg: loadCellRef<InternalTransferStep>(s, InternalTransferStep.fromSlice),
        }
    },
    store(self: MintNewJettons, b: c.Builder): void {
        b.storeUint(0x642b7d07, 32);
        b.storeUint(self.queryId, 64);
        b.storeAddress(self.mintRecipient);
        b.storeCoins(self.tonAmount);
        storeCellRef<InternalTransferStep>(self.internalTransferMsg, b, InternalTransferStep.store);
    },
    toCell(self: MintNewJettons): c.Cell {
        return makeCellFrom<MintNewJettons>(self, MintNewJettons.store);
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

// ————————————————————————————————————————————
//    class BondingCurveV2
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

export class BondingCurveV2 implements c.Contract {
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
        return new BondingCurveV2(address);
    }

    static fromStorage(emptyStorage: {
        state: uint8
        jettonMinter: c.Address | null
        virtualTonReserve: coins
        realTonReserve: coins
        curveJettonBalance: coins
        feeAccrued: coins
        migrationReserve: coins
        config: CellRef<LaunchConfig>
        dropAdminPending: boolean
        pendingBuyTonInNet: coins
        progress: CellRef<LaunchProgress>
        migration?: CellRef<MigrationProgress> | null /* = null */
        settlement?: CellRef<LaunchSettlement> | null /* = null */
    }, deployedOptions?: DeployedAddrOptions) {
        const initialState = {
            code: deployedOptions?.overrideContractCode ?? BondingCurveV2.CodeCell,
            data: BondingCurveStorage.toCell(BondingCurveStorage.create(emptyStorage)),
        };
        const address = calculateDeployedAddress(initialState.code, initialState.data, deployedOptions ?? {});
        return new BondingCurveV2(address, initialState);
    }

    static createCellOfInitializeCurve(body: {
        queryId: uint64
        jettonMinter: c.Address
        refundTo: c.Address | null
        protocolTreasury: c.Address
    }) {
        return InitializeCurve.toCell(InitializeCurve.create(body));
    }

    static createCellOfMintDelivered(body: {
        queryId: uint64
        amount: coins
    }) {
        return MintDelivered.toCell(MintDelivered.create(body));
    }

    static createCellOfMinterAdminDropped(body: {
        queryId: uint64
    }) {
        return MinterAdminDropped.toCell(MinterAdminDropped.create(body));
    }

    static createCellOfReturnExcessesBack(body: {
        queryId: uint64
    }) {
        return ReturnExcessesBack.toCell(ReturnExcessesBack.create(body));
    }

    static createCellOfLaunchMintFailed(body: {
        queryId: uint64
    }) {
        return LaunchMintFailed.toCell(LaunchMintFailed.create(body));
    }

    static createCellOfClaimCurveCreatorFees(body: {
        queryId: uint64
    }) {
        return ClaimCurveCreatorFees.toCell(ClaimCurveCreatorFees.create(body));
    }

    static createCellOfFlushCreatorFees(body: {
        queryId: uint64
    }) {
        return FlushCreatorFees.toCell(FlushCreatorFees.create(body));
    }

    static createCellOfBuyJettons(body: {
        queryId: uint64
        minJettonsOut: coins
    }) {
        return BuyJettons.toCell(BuyJettons.create(body));
    }

    static createCellOfFlushFees(body: {
        queryId: uint64
    }) {
        return FlushFees.toCell(FlushFees.create(body));
    }

    static createCellOfGraduate(body: {
        queryId: uint64
    }) {
        return Graduate.toCell(Graduate.create(body));
    }

    static createCellOfRetryMigration(body: {
        queryId: uint64
    }) {
        return RetryMigration.toCell(RetryMigration.create(body));
    }

    static createCellOfConfirmMigration(body: {
        queryId: uint64
    }) {
        return ConfirmMigration.toCell(ConfirmMigration.create(body));
    }

    static createCellOfPrepareBuyback(body: {
        queryId: uint64
    }) {
        return PrepareBuyback.toCell(PrepareBuyback.create(body));
    }

    static createCellOfDepositNotification(body: {
        queryId: uint64
        liquidity: coins
        lockedLiquidity: coins
        payload: c.Cell | null
    }) {
        return DepositNotification.toCell(DepositNotification.create(body));
    }

    static createCellOfTakePositionState(body: {
        queryId: uint64
        liquidity: coins
        lockedLiquidity: coins
        rest: RemainingBitsAndRefs
    }) {
        return TakePositionState.toCell(TakePositionState.create(body));
    }

    static createCellOfTransferFailed(body: {
        queryId: uint64
        amount: coins
    }) {
        return TransferFailed.toCell(TransferFailed.create(body));
    }

    static createCellOfTransferDelivered(body: {
        queryId: uint64
        amount: coins
    }) {
        return TransferDelivered.toCell(TransferDelivered.create(body));
    }

    static createCellOfInitPoolResultMessage(body: {
        queryId: uint64
        exitCode: int32
        customPayload: c.Cell | null
    }) {
        return InitPoolResultMessage.toCell(InitPoolResultMessage.create(body));
    }

    static createCellOfRequestWalletAddress(body: {
        queryId: uint64
        ownerAddress: c.Address
        includeOwnerAddress: boolean
    }) {
        return RequestWalletAddress.toCell(RequestWalletAddress.create(body));
    }

    static createCellOfTakeMigrationPoolState(body: {
        queryId: uint64
        status: MigrationPoolStatus
        depositActive: boolean
        swapActive: boolean
        liquidity: coins
        reserveX: coins
        reserveY: coins
        rest: RemainingBitsAndRefs
    }) {
        return TakeMigrationPoolState.toCell(TakeMigrationPoolState.create(body));
    }

    static createCellOfMigrationNativeRefund(body: {
        queryId: uint64
        amount: coins
        code: int32
        payload: c.Cell | null
    }) {
        return MigrationNativeRefund.toCell(MigrationNativeRefund.create(body));
    }

    static createCellOfMigrationJettonRefund(body: {
        queryId: uint64
        depositGeneration: uint64
        amount: coins
        closingDeposit?: boolean /* = true */
    }) {
        return MigrationJettonRefund.toCell(MigrationJettonRefund.create(body));
    }

    static createCellOfTransferNotificationForRecipient(body: {
        queryId: uint64
        jettonAmount: coins
        transferInitiator: c.Address | null
        forwardPayload: PayloadInline | PayloadInRef
    }) {
        return TransferNotificationForRecipient.toCell(TransferNotificationForRecipient.create(body));
    }

    static createCellOfTopUpTons(body: {
    }) {
        return TopUpTons.toCell(TopUpTons.create());
    }

    static createCellOfLaunchConfirmed(body: {
        queryId: uint64
    }) {
        return LaunchConfirmed.toCell(LaunchConfirmed.create(body));
    }

    static createCellOfRetryLaunchSettlement(body: {
        queryId: uint64
    }) {
        return RetryLaunchSettlement.toCell(RetryLaunchSettlement.create(body));
    }

    static createCellOfFinalizeLaunch(body: {
        queryId: uint64
    }) {
        return FinalizeLaunch.toCell(FinalizeLaunch.create(body));
    }

    static createCellOfProbeLaunchSettlement(body: {
        queryId: uint64
        leg: uint3
    }) {
        return ProbeLaunchSettlement.toCell(ProbeLaunchSettlement.create(body));
    }

    static createCellOfLaunchSettlementState(body: {
        queryId: uint64
        leg: uint3
        completed: boolean
        amount: coins
    }) {
        return LaunchSettlementState.toCell(LaunchSettlementState.create(body));
    }

    static createCellOfLaunchMintResolved(body: {
        queryId: uint64
        leg: uint3
        delivered: boolean
        failed: boolean
        amount: coins
    }) {
        return LaunchMintResolved.toCell(LaunchMintResolved.create(body));
    }

    async sendDeploy(provider: ContractProvider, via: Sender, msgValue: coins, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: c.Cell.EMPTY,
            ...extraOptions
        });
    }

    async sendInitializeCurve(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        jettonMinter: c.Address
        refundTo: c.Address | null
        protocolTreasury: c.Address
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: InitializeCurve.toCell(InitializeCurve.create(body)),
            ...extraOptions
        });
    }

    async sendMintDelivered(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        amount: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: MintDelivered.toCell(MintDelivered.create(body)),
            ...extraOptions
        });
    }

    async sendMinterAdminDropped(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: MinterAdminDropped.toCell(MinterAdminDropped.create(body)),
            ...extraOptions
        });
    }

    async sendReturnExcessesBack(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ReturnExcessesBack.toCell(ReturnExcessesBack.create(body)),
            ...extraOptions
        });
    }

    async sendLaunchMintFailed(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: LaunchMintFailed.toCell(LaunchMintFailed.create(body)),
            ...extraOptions
        });
    }

    async sendClaimCurveCreatorFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ClaimCurveCreatorFees.toCell(ClaimCurveCreatorFees.create(body)),
            ...extraOptions
        });
    }

    async sendFlushCreatorFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: FlushCreatorFees.toCell(FlushCreatorFees.create(body)),
            ...extraOptions
        });
    }

    async sendBuyJettons(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        minJettonsOut: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: BuyJettons.toCell(BuyJettons.create(body)),
            ...extraOptions
        });
    }

    async sendFlushFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: FlushFees.toCell(FlushFees.create(body)),
            ...extraOptions
        });
    }

    async sendGraduate(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: Graduate.toCell(Graduate.create(body)),
            ...extraOptions
        });
    }

    async sendRetryMigration(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: RetryMigration.toCell(RetryMigration.create(body)),
            ...extraOptions
        });
    }

    async sendConfirmMigration(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ConfirmMigration.toCell(ConfirmMigration.create(body)),
            ...extraOptions
        });
    }

    async sendPrepareBuyback(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: PrepareBuyback.toCell(PrepareBuyback.create(body)),
            ...extraOptions
        });
    }

    async sendDepositNotification(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        liquidity: coins
        lockedLiquidity: coins
        payload: c.Cell | null
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: DepositNotification.toCell(DepositNotification.create(body)),
            ...extraOptions
        });
    }

    async sendTakePositionState(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        liquidity: coins
        lockedLiquidity: coins
        rest: RemainingBitsAndRefs
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: TakePositionState.toCell(TakePositionState.create(body)),
            ...extraOptions
        });
    }

    async sendTransferFailed(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        amount: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: TransferFailed.toCell(TransferFailed.create(body)),
            ...extraOptions
        });
    }

    async sendTransferDelivered(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        amount: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: TransferDelivered.toCell(TransferDelivered.create(body)),
            ...extraOptions
        });
    }

    async sendInitPoolResultMessage(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        exitCode: int32
        customPayload: c.Cell | null
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: InitPoolResultMessage.toCell(InitPoolResultMessage.create(body)),
            ...extraOptions
        });
    }

    async sendRequestWalletAddress(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        ownerAddress: c.Address
        includeOwnerAddress: boolean
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: RequestWalletAddress.toCell(RequestWalletAddress.create(body)),
            ...extraOptions
        });
    }

    async sendTakeMigrationPoolState(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        status: MigrationPoolStatus
        depositActive: boolean
        swapActive: boolean
        liquidity: coins
        reserveX: coins
        reserveY: coins
        rest: RemainingBitsAndRefs
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: TakeMigrationPoolState.toCell(TakeMigrationPoolState.create(body)),
            ...extraOptions
        });
    }

    async sendMigrationNativeRefund(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        amount: coins
        code: int32
        payload: c.Cell | null
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: MigrationNativeRefund.toCell(MigrationNativeRefund.create(body)),
            ...extraOptions
        });
    }

    async sendMigrationJettonRefund(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        depositGeneration: uint64
        amount: coins
        closingDeposit?: boolean /* = true */
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: MigrationJettonRefund.toCell(MigrationJettonRefund.create(body)),
            ...extraOptions
        });
    }

    async sendTransferNotificationForRecipient(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        jettonAmount: coins
        transferInitiator: c.Address | null
        forwardPayload: PayloadInline | PayloadInRef
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: TransferNotificationForRecipient.toCell(TransferNotificationForRecipient.create(body)),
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

    async sendLaunchConfirmed(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: LaunchConfirmed.toCell(LaunchConfirmed.create(body)),
            ...extraOptions
        });
    }

    async sendRetryLaunchSettlement(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: RetryLaunchSettlement.toCell(RetryLaunchSettlement.create(body)),
            ...extraOptions
        });
    }

    async sendFinalizeLaunch(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: FinalizeLaunch.toCell(FinalizeLaunch.create(body)),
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

    async sendLaunchSettlementState(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        leg: uint3
        completed: boolean
        amount: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: LaunchSettlementState.toCell(LaunchSettlementState.create(body)),
            ...extraOptions
        });
    }

    async sendLaunchMintResolved(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
        leg: uint3
        delivered: boolean
        failed: boolean
        amount: coins
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: LaunchMintResolved.toCell(LaunchMintResolved.create(body)),
            ...extraOptions
        });
    }

    async getCurveData(provider: ContractProvider): Promise<BondingCurveDataReply> {
        const r = StackReader.fromGetMethod(14, await provider.get('get_curve_data', []));
        return ({
            $: 'BondingCurveDataReply',
            state: r.readBigInt(),
            creator: r.readSlice().loadAddress(),
            salt: r.readBigInt(),
            jettonMinter: r.readNullable<c.Address>(
                (r) => r.readSlice().loadAddress()
            ),
            virtualTonReserve: r.readBigInt(),
            realTonReserve: r.readBigInt(),
            curveJettonBalance: r.readBigInt(),
            curveSupply: r.readBigInt(),
            dexReserveSupply: r.readBigInt(),
            graduationThreshold: r.readBigInt(),
            feeAccrued: r.readBigInt(),
            migrationReserve: r.readBigInt(),
            dropAdminPending: r.readBoolean(),
            pendingBuyTonInNet: r.readBigInt(),
        });
    }

    async getState(provider: ContractProvider): Promise<uint8> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_state', []));
        return r.readBigInt();
    }

    async getLaunchStatus(provider: ContractProvider): Promise<LaunchStatus> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_launch_status', []));
        return r.readBigInt();
    }

    async getQuoteBuy(provider: ContractProvider, tonIn: coins): Promise<coins> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_quote_buy', [
            { type: 'int', value: tonIn },
        ]));
        return r.readBigInt();
    }

    async getQuoteSell(provider: ContractProvider, jettonIn: coins): Promise<coins> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_quote_sell', [
            { type: 'int', value: jettonIn },
        ]));
        return r.readBigInt();
    }

    async getMaxSafeSell(provider: ContractProvider): Promise<coins> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_max_safe_sell', []));
        return r.readBigInt();
    }

    async getVersion(provider: ContractProvider): Promise<bigint> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_version', []));
        return r.readBigInt();
    }

    async getProgressBps(provider: ContractProvider): Promise<bigint> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_progress_bps', []));
        return r.readBigInt();
    }

    async getLaunchSettlement(provider: ContractProvider): Promise<LaunchSettlementReply> {
        const r = StackReader.fromGetMethod(16, await provider.get('get_launch_settlement', []));
        return ({
            $: 'LaunchSettlementReply',
            settlement: r.readWideNullable<LaunchSettlement>(11,
                (r) => ({
                    $: 'LaunchSettlement',
                    queryId: r.readBigInt(),
                    preExistingBalance: r.readBigInt(),
                    phase: r.readBigInt(),
                    factoryConfirmed: r.readBoolean(),
                    confirmInFlight: r.readBoolean(),
                    dropInFlight: r.readBoolean(),
                    retainedBufferLimit: r.readBigInt(),
                    recoveryId: r.readBigInt(),
                    recoveryPending: r.readBigInt(),
                    mintResolving: r.readBigInt(),
                })
            ),
            curveReceived: r.readBoolean(),
            devReceived: r.readBoolean(),
            adminDropped: r.readBoolean(),
            minimumRetryValue: r.readBigInt(),
            retainedBuffer: r.readBigInt(),
        });
    }

    async getLaunchOptions(provider: ContractProvider): Promise<LaunchOptions> {
        const r = StackReader.fromGetMethod(10, await provider.get('get_launch_options', []));
        return ({
            $: 'LaunchOptions',
            supply: r.readBigInt(),
            creatorFeeBps: r.readBigInt(),
            devBuyAmount: r.readBigInt(),
            minDevTokens: r.readBigInt(),
            graduationThreshold: r.readBigInt(),
            soldSupplyBps: r.readBigInt(),
            minBuyBps: r.readBigInt(),
            maxBuyBps: r.readBigInt(),
            beneficiaries: r.readNullable<CellRef<FeeBeneficiaries>>(
                (r) => r.readCellRef<FeeBeneficiaries>(FeeBeneficiaries.fromSlice)
            ),
            buybackBurn: r.readBoolean(),
        });
    }

    async getLaunchProgress(provider: ContractProvider): Promise<LaunchProgress> {
        const r = StackReader.fromGetMethod(5, await provider.get('get_launch_progress', []));
        return ({
            $: 'LaunchProgress',
            protocolTreasury: r.readNullable<c.Address>(
                (r) => r.readSlice().loadAddress()
            ),
            curveReceived: r.readBoolean(),
            devReceived: r.readBoolean(),
            devTokens: r.readBigInt(),
            creatorAccrued: r.readBigInt(),
        });
    }

    async getCollectorAddress(provider: ContractProvider): Promise<c.Address> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_collector_address', []));
        return r.readSlice().loadAddress();
    }

    async getFeeManagerAddress(provider: ContractProvider): Promise<c.Address> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_fee_manager_address', []));
        return r.readSlice().loadAddress();
    }

    async getLaunchPreview(provider: ContractProvider): Promise<LaunchPreview> {
        const r = StackReader.fromGetMethod(12, await provider.get('get_launch_preview', []));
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

    async getPoolAddress(provider: ContractProvider): Promise<c.Address> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_pool_address', []));
        return r.readSlice().loadAddress();
    }

    async getFeeRates(provider: ContractProvider): Promise<FeeRatesReply> {
        const r = StackReader.fromGetMethod(8, await provider.get('get_fee_rates', []));
        return ({
            $: 'FeeRatesReply',
            curveProtocolBps: r.readBigInt(),
            curveCreatorBps: r.readBigInt(),
            poolBaseFeeBps: r.readBigInt(),
            poolCreatorAllocationBps: r.readBigInt(),
            poolProtocolPpb: r.readBigInt(),
            poolCreatorPpb: r.readBigInt(),
            poolLpPpb: r.readBigInt(),
            dedustPpb: r.readBigInt(),
        });
    }

    async getMigrationData(provider: ContractProvider): Promise<MigrationProgress | null> {
        const r = StackReader.fromGetMethod(13, await provider.get('get_migration_data', []));
        return r.readWideNullable<MigrationProgress>(13,
            (r) => ({
                $: 'MigrationProgress',
                nativeQueryId: r.readBigInt(),
                jettonQueryId: r.readBigInt(),
                tonAmount: r.readBigInt(),
                jettonAmount: r.readBigInt(),
                nativeRetry: r.readBoolean(),
                jettonRetry: r.readBoolean(),
                depositGeneration: r.readBigInt(),
                closingDeposit: r.readBoolean(),
                refundCheckId: r.readBigInt(),
                pendingNativeRefund: r.readBoolean(),
                pendingJettonRefund: r.readBoolean(),
                pendingDepositClose: r.readBoolean(),
            })
        );
    }

    async getBuybackAddress(provider: ContractProvider): Promise<c.Address | null> {
        const r = StackReader.fromGetMethod(1, await provider.get('get_buyback_address', []));
        return r.readNullable<c.Address>(
            (r) => r.readSlice().loadAddress()
        );
    }
}
