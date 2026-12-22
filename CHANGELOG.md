# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0/).

## [Unreleased]

- V2.1: custom supply, migration threshold, sold share and creator fees, with liquidity validation.
- V2.1: avoid unnecessary address derivations, storage writes and temporary fee dictionaries.
- V2.1: DeDust pools accept deposits only after the curve's migration deposit; pool addresses depend on the curve.
- V2.1: trades pay their own gas and fees from the trader's TON, sells return unused notification TON, and sells the curve cannot fund return the tokens.
- V2.1: anyone can claim the LP fees of the curve's locked DeDust position into the FeeCollector with `ClaimLockedLpFees`; the liquidity stays locked.

- Acton 1.2.1 (Tolk 1.5.0): the V2 contracts compile to different code, so code hashes differ from 1.2.0 builds; raise `LAUNCH_MINTER_MINT_GAS` to 23800, `LAUNCH_WALLET_MINT_GAS` to 10200 and `V2_WALLET_STORAGE_CELLS` to 50 to keep their safety margins.
- V2 tests: add negative tests for the master, curve and minter guards and bounce handlers, bringing the V2 suite to 315 tests.

- SDK 0.1.1: reduce the default sell budget from 0.4 to 0.25 TON.

- V2 TypeScript SDK: all contract methods, transaction builders, admin/jetton helpers and TON Connect.

- V2: dev buy, supply/fee presets, configurable curves and optional buy limits in % of initial supply.
- Shared curve/DeDust fee manager: up to 8 fixed beneficiaries or permissionless buyback & burn.
- Confirmed migration, delivery receipts and token returns for underfunded or malformed sells.
- Launch initialization event, readable statuses, explicit gross/net trade logs and a migration-start flag.
- Basechain-only protocol treasury, calibrated V2 wallet storage reserves and confirmed admin removal.
- 53 V2 tests, 543 migration simulations and 2 finalization checks.

## [1.0.0] (2026-05-19)

Initial public release.

### Added: protocol

- Bonding-curve launchpad: permissionless memecoin creation, `x*y=k` AMM, auto-graduation to DeDust CPMM v2.
- 100% LP lock at graduation; 1% creator fee routed to the launch creator for life.
- TEP-74 / TEP-89 / TEP-64 conformant jetton minter + wallet.
- 2-phase Graduate (Phase A flips state, Phase B seeds the pool on the async callback).
- Auto-generated Tolk + TypeScript wrappers (`wrappers/`, `wrappers-ts/`) for off-chain integration. The TypeScript SDK ships separately as `bonding-curve-sdk`.
