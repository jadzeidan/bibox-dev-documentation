# Integration Paths

This section connects the repositories by concrete workflows.

## App To Device

```mermaid
sequenceDiagram
    participant UI as React UI
    participant Backend as Go backend
    participant Lib as bitbox02-api-go
    participant Device as Firmware
    UI->>Backend: HTTP request or websocket action
    Backend->>Lib: device method call
    Lib->>Device: encrypted protobuf or bootloader command
    Device-->>Lib: response or next-step request
    Lib-->>Backend: typed result or device error
    Backend-->>UI: JSON response or event
```

## Rust SDK To Device

```mermaid
sequenceDiagram
    participant App as Rust app or WASM caller
    participant SDK as bitbox-api-rs
    participant Transport as WebHID or bridge
    participant Device as Firmware
    App->>SDK: unlock_and_pair or sign request
    SDK->>Transport: framed request
    Transport->>Device: HID or bridge-relayed traffic
    Device-->>Transport: response stream
    Transport-->>SDK: decrypted or mapped result
    SDK-->>App: typed Rust or JS result
```

## Backup Production To Recovery

1. Firmware writes a protobuf backup format to SD card, three times.
2. The recovery utility reads one backup file.
3. It decodes `Backup.backup_v1.content.data` into `BackupData`.
4. It slices `seed[0:seed_length]`.
5. It reconstructs the BIP39 mnemonic.

## Coupling Rules

- Firmware protobuf changes require coordinated updates in both API libraries and often in app handlers.
- Bootloader container-format changes require matching changes in `bitbox02-api-go` and app upgrade code.
- New browser integration flows should prefer `bitbox-api-rs` WASM rather than speaking bridge transport directly.
- Backup format changes should be treated as ecosystem changes, because the recovery utility is a direct consumer of the same protobuf.

