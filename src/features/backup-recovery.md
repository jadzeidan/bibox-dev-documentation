# Backup Recovery Features

`bitbox02-backup-recovery` is the smallest repository in this set, but it is still worth understanding because it mirrors a subset of the firmware backup format.

## What It Does

- accepts a backup file from an HTML file input
- decodes the protobuf wrapper
- decodes the nested `BackupData` payload
- converts the seed bytes back into a BIP39 mnemonic
- renders backup metadata such as timestamp, backup name, and generator string

Trimmed from `js/get_backup.js`:

```javascript
const backupData = BackupData.decode(new Uint8Array(backup.backupV1.content.data));
const seedwords = bip39.entropyToMnemonic(
    backupData.seed.subarray(0, backupData.seedLength)
);
const date = new Date(backupData.birthdate * 1000);
```

Source: [`js/get_backup.js`](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/js/get_backup.js#L29)

## Format Coverage

The repository ships `messages/backup.proto`, which describes:

- `BackupMetaData`
- `BackupData`
- `BackupContent`
- `BackupV1`
- `Backup`

The only declared backup mode in the analyzed protobuf is `PLAINTEXT`.

Source:

- [`messages/backup.proto`](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/messages/backup.proto#L17)
- [`messages/backup.options`](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/messages/backup.options#L16)

## What It Does Not Do

- it does not talk to the device
- it does not validate the firmware's triple-copy recovery logic
- it does not restore the mnemonic back onto a BitBox device
- it does not implement secure storage of recovered words

> **Security note:** this tool deliberately reconstructs the mnemonic in browser memory and writes it into the DOM. Use it only in a controlled offline environment.

## Relationship To Firmware Backups

The firmware stores a fixed-length seed field plus `seed_length`; the recovery tool mirrors that by slicing only the meaningful entropy bytes before calling `entropyToMnemonic()`. That detail matters because the backup format is padding-friendly while BIP39 entropy is not.

