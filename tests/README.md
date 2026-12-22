# Tests

Acton **1.2.1**, Python **3.9+**. Run from the repository root. Local emulation, no real funds.

## V2

```sh
acton build BondingCurveMasterV2
python3 scripts/shared/run-market-simulation.py v2 --prepare-only
acton test tests/v2
acton run v2-simulation -- --offline
```

**315 tests** cover launches, lifecycle events, trades, refunds, fees, buyback & burn and DeDust deposit activation. The local migration runner passed **540 preset scenarios**, **9 custom configurations**, **3 buy-limit migrations** and **2 completion checks** (normal flow and concurrent confirmations: locked LP, migration fee paid once).

V2.1 covers custom parameters and liquidity limits. Existing V2 failure/refund flows are preserved; no gas-refund system is added. Migration scenarios run in batches of 90 to bound emulator memory.

Against commit `60447fd`, matching scenario sequences keep the same transaction counts. Gas: buyback -7.2%, launch/trade/claim +0.2%, trade-event scenarios +4.4%. Custom-parameter validation adds work; this is not an overall gas reduction on every flow.

A previous V2 baseline passed the full migration matrix on mainnet fork **96720714**. Buyback's 12 supply/fee combinations also passed on that fork. Replay the matrix:

```sh
acton run v2-simulation -- --fork-block 96720714
```

Run one case:

```sh
acton test tests/v2/buyback.test.tolk --filter 'slippage'
```

[Launch](v2/launch.test.tolk) | [Events](v2/events.test.tolk) | [Regression checks](v2/practices.test.tolk) | [Options](v2/options.test.tolk) | [Fees](v2/fees.test.tolk) | [Buyback](v2/buyback.test.tolk) | [Master guards](v2/master-guards.test.tolk) | [Curve guards](v2/curve-guards.test.tolk) | [Curve bounces](v2/curve-bounces.test.tolk) | [Minter guards](v2/minter-guards.test.tolk) | [All V2 tests](v2/)

Reports: `build/market-simulation/`. Check `runs[].passed` in `report.json`; logs contain failure details. Replay with the same source, seed and parameters. Add `--operations 100` for a longer simulation.

## V1 reference

```sh
acton test tests/v1
acton run market-quick
acton run market-campaign
acton run market-replay -- --seed 20260935 --operations 500 --actors 50 --offline
```

Historical run (2026-09-30): 120 tests and 20 seeds passed, covering 60,461 transactions and 20 migrations. [V1 documentation](../docs/v1/README.md).

## SDK

Prepare the pinned DeDust libraries once with `python3 scripts/shared/run-market-simulation.py v2 --prepare-only`.
`npm ci --prefix sdk && npm test --prefix sdk` builds TypeScript and runs 15 tests plus type checks.
Acton verifies 159 payload hashes, including all 135 launch presets and the operation helpers.
Tests cover access to every ABI method across the seven contracts, metadata, StateInit, gas, slippage and TON Connect.
Two targeted E2E tests execute SDK transactions in Acton: launch/buy/sell/claim, and migration/buyback/burn with real DeDust libraries. They check token balances, TON payouts, supply reduction and sell refunds for slippage or a migrated curve with a 0.25 TON budget; no network transactions are sent.
