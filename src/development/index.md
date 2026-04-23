# Development Guide

This chapter focuses on working habits implied by the codebase itself: how code is organized, how CI expects it to be shaped, and where to look before introducing a new feature.

## Practical Rule Of Thumb

- Change the firmware for security or protocol behavior.
- Change the Go or Rust API libraries for host ergonomics and transport bindings.
- Change BitBoxApp for application state, UX, packaging, and business integrations.
- Change the bridge only for browser transport and local trust policy.

