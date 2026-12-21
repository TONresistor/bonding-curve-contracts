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
