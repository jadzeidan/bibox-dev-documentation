# App Internals

## Backend-Centric Design

BitBoxApp's architecture is backend-heavy by design. The Go backend owns:

- device registration and life-cycle
- keystore registration and connection prompts
- account sync and transaction services
- rates, market integrations, notes, auth, and online state
- the HTTP and WebSocket API consumed by every frontend

That arrangement keeps platform shells thin and makes desktop, mobile, and web behavior more consistent.

## Application Composition

```mermaid
flowchart TD
    Serve["cmd/servewallet"] --> Backend["backend.Backend"]
    Backend --> Devices["device registry and USB manager"]
    Backend --> Accounts["account registry and sync"]
    Backend --> Coins["coin backends"]
    Backend --> Handlers["HTTP handlers"]
    Handlers --> Web["React frontend"]
    Handlers --> Qt["Qt shell"]
    Handlers --> Mobile["Android and iOS shells"]
```

## Device And Account Handler Injection

`backend/handlers/handlers.go` dynamically mounts account-specific and device-specific subrouters as accounts and devices are initialized. This lets the backend expose API surfaces that are scoped by account code or device ID without hardcoding every route ahead of time.

That pattern matters when adding features:

- account-specific behavior usually belongs under account handlers
- device-specific behavior belongs under the device wrapper and device handlers
- globally shared concerns belong in the root handler set

## Frontend Orchestration

The React app in `app.tsx` maintains synchronized device and account state through backend subscriptions. It also routes around invalid application states, for example:

- navigating away from device settings when no device is connected
- redirecting to manage accounts when accounts appear
- mounting the BitBox02 wizard globally so a device prompt can interrupt any screen

This means UX changes that depend on pairing or unlock state usually need both a backend event path and a frontend routing decision.

## Packaging Layers

- `frontends/web` is the main UI implementation.
- `frontends/qt` packages the web build into a desktop application.
- `frontends/android` and `frontends/ios` reuse the backend and frontend through mobile wrappers.

The app therefore behaves more like a local client-server application than a monolithic SPA.

