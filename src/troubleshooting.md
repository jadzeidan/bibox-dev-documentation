# Troubleshooting

## Pairing Never Reaches The Ready State

Symptoms:

- the device remains unpaired
- the host keeps asking for confirmation
- signing calls fail with invalid-state style errors

What to check:

- the host actually called the trust-confirmation step, such as `ChannelHashVerify(true)` in the Go flow
- the host-side pairing state store is writable
- you are not mixing a new host static key with an old trust expectation

Relevant sources:

- [`api/firmware/pairing.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/pairing.go#L135)
- [`workflow/pairing.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/workflow/pairing.rs)

## Device Operations Fail After Too Many Unlock Attempts

The firmware hard-caps unlock attempts at `10`. If the device has reached that limit, treat it as a real device-state problem, not as an app bug.

Relevant source:

- [`keystore.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/keystore.rs#L28)

## BitBoxApp Does Not Show The Device Or Routes Somewhere Unexpected

Check:

- whether the USB manager sees the device as firmware mode or bootloader mode
- whether a newly connected device triggered a route redirect in `app.tsx`
- whether the current route requires an account or device that is not present

Relevant sources:

- [`backend/devices/usb/manager.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/devices/usb/manager.go)
- [`frontends/web/src/app.tsx`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/frontends/web/src/app.tsx#L83)

## Browser App Cannot Reach The Device Through The Bridge

Check:

- the bridge is listening on `127.0.0.1:8178`
- the origin is whitelisted or you approved the local confirmation prompt
- no other client has already acquired the HID device

Relevant sources:

- [`bitbox-bridge/src/web.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/web.rs#L384)
- [`bitbox-bridge/src/usb.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/usb.rs#L31)

## Backup Recovery Tool Produces Unexpected Output

Check:

- you are using a BitBox backup file, not an arbitrary mnemonic export
- the file really contains a `backup_v1` payload
- you are not expecting the tool to verify all three firmware backup copies or restore to hardware

Relevant sources:

- [`messages/backup.proto`](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/messages/backup.proto#L49)
- [`js/get_backup.js`](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/js/get_backup.js#L29)

## Suggested Support Paths

The codebases themselves point primarily toward GitHub and the BitBoxSwiss organization. For developer issues:

- start with the relevant repository issue tracker
- include firmware or library version information
- mention whether you are using direct HID, the app, WASM, or the bridge
- include whether the device is in firmware mode or bootloader mode

