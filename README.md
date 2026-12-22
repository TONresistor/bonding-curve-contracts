<div align="center">

# bonding-curve-contracts

[![Version](https://img.shields.io/badge/version-V2.1-0098EA)](./CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](./LICENSE)

</div>

> The contracts have not been independently audited or validated on live mainnet at full scale.

TON token launchpad with a bonding curve and automatic migration to DeDust CPMM v2. Initial liquidity is fully locked.

## Launch options

| Option              | Choices                                             |
| ------------------- | --------------------------------------------------- |
| Supply              | Custom token quantity                               |
| Migration threshold | 500 to 10,000 TON                                   |
| Sold supply target  | Configurable, 83.33% by default                      |
| Dev buy             | Optional purchase by the creator at launch          |
| Creator fee         | 0–10%, in 0.1% steps                                |
| Fee destination     | Up to 8 wallets with fixed shares, or buyback & burn |
| Public buy cap      | Optional maximum per buy as a % of initial supply    |

Public buys start at 0.01 TON plus a 0.05 TON transfer budget. Launch settings are fixed and contracts cannot be upgraded.

## Creation and fees

Creation uses a factory quote covering the **0.2 TON protocol fee**, execution, reserves and any dev buy. At settlement, the creator receives any refundable surplus. Trading then opens unless the dev buy has already triggered migration.

Missing confirmations can be recovered without reminting; confirmed mint failures cancel the launch. [Creation and recovery](docs/v2/README.md#launches).

Curve fees are **1% protocol + creator fee**. Migration costs **20 TON**, charged after liquidity confirmation. After migration, the launchpad receives **about 0.1%** of each DeDust swap. Check the fee breakdown with `get_fee_rates`.

Buyback uses creator fees to buy and burn tokens after migration. Anyone can trigger it; swaps enforce 3% slippage against a pool quote valid for 60 seconds.

## Tests

We use Acton 1.2.1, Tolk 1.5.0 and real DeDust libraries.

- **315 V2 tests** covering launches, trades, refunds, recovery and buyback.

- **549 migration scenarios** across supply, fee, dev buy and threshold settings.
- **3 percentage-limit checks**.
- **2 finalization checks**, verifying fully locked initial LP tokens and a single migration fee.

All tests run in emulation. We also verified migration, fee collection and buyback on a mainnet fork. [Test guide](tests/README.md).

## SDK

The [V2.1 SDK](sdk/) prepares transactions for TON Connect or a backend sender. `prepareLaunch` uses presets and the factory quote. For custom values, use the generated `LaunchOptions` and message builders. [Build and usage](docs/v2/README.md#sdk).

## Development

Requires [Acton 1.2.1](https://ton-blockchain.github.io/acton/) and Python 3.9+. The SDK also requires Node.js 22+.

```sh
acton build BondingCurveMasterV2
python3 scripts/shared/run-market-simulation.py v2 --prepare-only
acton test tests/v2
acton run v2-simulation
```

[Contracts](contracts/v2/)  [Tests](tests/v2/)  [Scripts](scripts/v2/)  [Contributing](CONTRIBUTING.md) [Changelog](CHANGELOG.md)  [MIT license](LICENSE)

Documentation: [V2 guide](docs/v2/README.md)
