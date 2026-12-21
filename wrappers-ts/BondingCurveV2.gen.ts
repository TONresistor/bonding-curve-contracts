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
 > struct (0x20b5ef89) DedustWithdraw {
 >     queryId: uint64
 >     liquidity: coins
 >     minimalXOut: coins
 >     minimalYOut: coins
 >     autoClaimFees: bool
 >     payoutConfig: cell
 > }
 */
export interface DedustWithdraw {
    readonly $: 'DedustWithdraw'
    queryId: uint64
    liquidity: coins
    minimalXOut: coins
    minimalYOut: coins
    autoClaimFees: boolean
    payoutConfig: c.Cell
}

export const DedustWithdraw = {
    PREFIX: 0x20b5ef89,

    create(args: {
        queryId: uint64
        liquidity: coins
        minimalXOut: coins
        minimalYOut: coins
        autoClaimFees: boolean
        payoutConfig: c.Cell
    }): DedustWithdraw {
        return {
            $: 'DedustWithdraw',
            ...args
        }
    },
    fromSlice(s: c.Slice): DedustWithdraw {
        loadAndCheckPrefix32(s, 0x20b5ef89, 'DedustWithdraw');
        return {
            $: 'DedustWithdraw',
            queryId: s.loadUintBig(64),
            liquidity: s.loadCoins(),
            minimalXOut: s.loadCoins(),
            minimalYOut: s.loadCoins(),
            autoClaimFees: s.loadBoolean(),
            payoutConfig: s.loadRef(),
        }
    },
    store(self: DedustWithdraw, b: c.Builder): void {
        b.storeUint(0x20b5ef89, 32);
        b.storeUint(self.queryId, 64);
        b.storeCoins(self.liquidity);
        b.storeCoins(self.minimalXOut);
        b.storeCoins(self.minimalYOut);
        b.storeBit(self.autoClaimFees);
        b.storeRef(self.payoutConfig);
    },
    toCell(self: DedustWithdraw): c.Cell {
        return makeCellFrom<DedustWithdraw>(self, DedustWithdraw.store);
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
 > struct (0xa0a0b069) ClaimLockedLpFees {
 >     queryId: uint64
 > }
 */
export interface ClaimLockedLpFees {
    readonly $: 'ClaimLockedLpFees'
    queryId: uint64
}

export const ClaimLockedLpFees = {
    PREFIX: 0xa0a0b069,

    create(args: {
        queryId: uint64
    }): ClaimLockedLpFees {
        return {
            $: 'ClaimLockedLpFees',
            ...args
        }
    },
    fromSlice(s: c.Slice): ClaimLockedLpFees {
        loadAndCheckPrefix32(s, 0xa0a0b069, 'ClaimLockedLpFees');
        return {
            $: 'ClaimLockedLpFees',
            queryId: s.loadUintBig(64),
        }
    },
    store(self: ClaimLockedLpFees, b: c.Builder): void {
        b.storeUint(0xa0a0b069, 32);
        b.storeUint(self.queryId, 64);
    },
    toCell(self: ClaimLockedLpFees): c.Cell {
        return makeCellFrom<ClaimLockedLpFees>(self, ClaimLockedLpFees.store);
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

    static createCellOfClaimLockedLpFees(body: {
        queryId: uint64
    }) {
        return ClaimLockedLpFees.toCell(ClaimLockedLpFees.create(body));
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

    async sendClaimLockedLpFees(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        queryId: uint64
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ClaimLockedLpFees.toCell(ClaimLockedLpFees.create(body)),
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
