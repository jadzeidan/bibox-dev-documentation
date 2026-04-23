# Firmware Setup

## Bootstrap

The firmware repository uses submodules and a Makefile as a command runner:

```sh
make bootstrap
```

That expands to `git submodule update --init --recursive`.

## Native Build Targets

The most important Make targets from the analyzed `Makefile` are:

```sh
make firmware
make firmware-btc
make bootloader
make bootloader-production
make bootloader-plus
make factory-setup
make simulator
make simulator-graphical
make run-unit-tests
make run-rust-unit-tests
```

The Makefile creates different CMake build directories:

- `build` for the main ARM target
- `build-debug` for debug builds
- `build-build` for host-side tests with coverage and sanitizers
- `build-build-noasan` for simulators and Rust unit tests that do not mix well with the sanitizer setup

Source:

- [`Makefile`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/Makefile)

## Docker Workflow

The repository ships a containerized development environment:

```sh
make dockerinit
make dockerpull
make dockerdev
make dockerrel
```

Use this first if you want a reproducible firmware toolchain instead of managing the ARM environment manually.

## Simulator Workflow

For protocol or UX work that does not require hardware:

```sh
make simulator
make run-simulator
```

The simulator path is especially useful when pairing this repo with `bitbox-wallet-app` or the API library tests.

## Flashing And Debugging

The Makefile exposes J-Link targets for bootloader, firmware, factory-setup, product configuration, erase operations, and GDB server launch. Typical patterns:

```sh
make jlink-flash-bootloader-development
make jlink-flash-firmware
make jlink-gdb-server
make run-debug
```

Hardware flashing assumes a SEGGER J-Link and an `ATSAMD51J20` target.

