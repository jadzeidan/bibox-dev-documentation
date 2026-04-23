# App Development

## Backend First

Most non-trivial app features begin in the backend, not the frontend. A common path is:

1. add or extend backend service logic
2. expose it through a handler
3. consume it from the frontend API helper
4. surface it in React routes or components

This keeps the frontend stateless enough to work across desktop and mobile shells.

## Device-Specific Work

If a change only applies to BitBox02 behavior, inspect these layers in order:

- `backend/devices/bitbox02`
- `backend/devices/bitbox02/handlers`
- relevant frontend device settings routes

For upgrade-specific work also inspect:

- `backend/devices/bitbox02bootloader`

## Account-Specific Work

Account behavior is encapsulated behind the account interface. Good places to start:

- `backend/accounts`
- `backend/coins/*`
- account-scoped handlers mounted under `/account/{code}`

If you add a new action that depends on a keystore signature or verification step, check both the account interface and the keystore interface before deciding where it belongs.

## Updating Device Library Dependencies

The app vendors and depends directly on `bitbox02-api-go`. The repository even includes a helper:

```sh
make update-bitbox02-api-go
```

Use that path instead of manually editing multiple places when you need to synchronize the app with a newer device library revision.

