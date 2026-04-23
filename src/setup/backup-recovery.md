# Backup Recovery Setup

This repository is a small browser utility, so setup is mostly about regenerating its checked-in artifacts when you change the protobuf or UI code.

## Install Dependencies

```sh
npm install
```

## Regenerate Generated Files

```sh
npm run generate-msg
npm run bundle
```

Those commands:

- compile `messages/backup.proto` into `js/protobuf_backup_messages.js`
- Browserify `js/get_backup.js` into `js/get_backup_bundled.js`

## Run It

The repo does not ship a dedicated local server command. Serve `backup.html` from any static file server or open it in a controlled offline browser environment.

> **Security note:** because the tool reconstructs the mnemonic into browser memory, the safest workflow is an offline machine and a disposable browser profile.

