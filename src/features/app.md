# BitBoxApp Features

BitBoxApp is not a thin UI shell. The analyzed code shows a substantial Go backend that owns device registration, account state, market integrations, sync orchestration, and a large HTTP plus WebSocket API consumed by the React frontend and reused by desktop and mobile shells.

## Runtime Structure

- `cmd/servewallet` starts the application backend for development.
- `backend/backend.go` wires devices, keystores, coin services, rates, socks proxy support, market integrations, and auth.
- `backend/handlers/handlers.go` exposes the HTTP API consumed by the frontend.
- `frontends/web/src/app.tsx` mounts the global BitBox02 wizard and keeps device and account state synchronized.
- `frontends/web/src/routes/router.tsx` shows which user-visible screens are actually reachable.

## Account And Wallet Management

The backend models accounts independently from devices. Each account exposes sync state, transaction history, balances, fee targets, receive addresses, send proposals, notes, and CSV export. The app can activate and deactivate accounts, change receive script types, attach notes to transactions, and refresh account state after config changes.

Source anchors:

- [`backend/accounts/account.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/accounts/account.go)
- [`backend/handlers/handlers.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/handlers/handlers.go#L218)

## Device Detection, Pairing, And Upgrade Handling

The USB manager recognizes BitBox01, BitBox02 firmware mode, and BitBox02 bootloader mode through VID, PID, and product strings. The app only supports one connected device at a time in the analyzed manager. For BitBox02 devices it wraps `bitbox02-api-go`; for BitBox02 bootloader devices it adds upgrade-specific state such as:

- `Erased`
- `CanUpgrade`
- `AdditionalUpgradeFollows`

The upgrade wrapper can detect broken installs by comparing version and hash state and can chain intermediate upgrades when required by the bootloader rules.

Sources:

- [`backend/devices/usb/manager.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/devices/usb/manager.go)
- [`backend/devices/bitbox02/device.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/devices/bitbox02/device.go)
- [`backend/devices/bitbox02bootloader/device.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/devices/bitbox02bootloader/device.go)

## Frontend-Visible Capabilities

The route tree in `router.tsx` and the global orchestration in `app.tsx` show the main user-facing features:

- send and receive screens
- account summary and transaction history
- message signing
- WalletConnect connect and dashboard flows
- device settings for passphrase, recovery words, BIP85, backups, firmware, attestation, Bluetooth, password changes, and factory reset
- market routes for MoonPay, Pocket, BTCDirect, Bitrefill, and SwapKit
- general and advanced settings including Electrum, gap limit, custom fees, auth, Tor or SOCKS proxy, and log export
- notes import and export

Sources:

- [`frontends/web/src/routes/router.tsx`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/frontends/web/src/routes/router.tsx#L272)
- [`frontends/web/src/app.tsx`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/frontends/web/src/app.tsx#L142)

## Backend API Surface

The main HTTP API exposed by `handlers.go` is broad enough that it helps to think of it as an application service layer rather than a mere controller file. Routes include:

- `/accounts`, `/accounts/balance-summary`, `/rename-account`, `/set-account-active`
- `/keystores`, `/keystore/{rootFingerprint}/features`
- `/devices/...` for device-specific handlers
- `/swap/accounts`, `/swap/status`, `/swap/quote`, `/swap/sign`
- `/market/...` for vendor discovery and buy flows
- `/bitsurance/...`
- `/aopp`, `/aopp/approve`, `/aopp/cancel`, `/aopp/choose-account`
- `/notes/export`, `/notes/import`
- `/bluetooth/state`, `/bluetooth/connect`
- `/api/events` for WebSocket event streams

Short excerpt from the route registration:

```go
getAPIRouterNoError(apiRouter)("/accounts", handlers.getAccounts).Methods("GET")
getAPIRouterNoError(apiRouter)("/swap/accounts", handlers.getSwapAccounts).Methods("GET")
getAPIRouterNoError(apiRouter)("/swap/status", handlers.getSwapStatus).Methods("GET")
getAPIRouterNoError(apiRouter)("/market/vendors/{code}", handlers.getMarketVendors).Methods("GET")
getAPIRouterNoError(apiRouter)("/bitsurance/url", handlers.getBitsuranceURL).Methods("GET")
getAPIRouterNoError(apiRouter)("/bluetooth/state", handlers.getBluetoothState).Methods("GET")
```

Source: [`backend/handlers/handlers.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/handlers/handlers.go#L218)

## Transaction Sending And Signing UX

The app separates transaction proposal construction from final transmission. Account types expose `TxProposal()` and `SendTx()`, while device-backed keystores handle the signing step. The global BitBox02 wizard is mounted in `app.tsx` so the device can request unlock or pairing from any route without the UI having to navigate away.

This is important when adding new approval flows: the wizard is treated as an ambient capability, not as a local component owned by one screen.

## Market, WalletConnect, And Auxiliary Services

The analyzed app code includes several integrations beyond direct wallet management:

- market vendors and deals
- swap routing via SwapKit
- Bitsurance account lookups and widget URL generation
- MoonPay, PocketBitcoin, BTCDirect, and Bitrefill pages
- WalletConnect transaction and message signing
- AOPP account proof flows
- fiat conversion and historical or current rates

The backend keeps a fixed URL allowlist for support and market destinations, which is part of the app's navigation trust boundary.

Source anchors:

- [`backend/backend.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/backend.go#L79)
- [`backend/swap.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/swap.go)
- [`frontends/web/src/utils/walletconnect-eth-sign-handlers.ts`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/frontends/web/src/utils/walletconnect-eth-sign-handlers.ts)

## Platform Features

The same backend is packaged into several shells:

- Vite-powered web UI for core frontend development
- Qt desktop wrapper for Linux, macOS, and Windows packaging
- Android and iOS frontends
- Appium and other mobile test harnesses in `frontends/mobiletests`

That reuse explains why much of the actual feature logic stays in Go instead of being pushed down into React components.

