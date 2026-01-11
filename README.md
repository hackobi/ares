# Ares

Unified DemoSDK application combining predictions, TLSNotary attestation, and receipt viewing into a single cohesive platform.

## Overview

Ares is a React application that merges functionality from three separate projects:
- **Predictions Service** - x402 payment-gated prediction market
- **TLSNotary DemoSDK App** - Cross-platform identity attestation
- **Receipts Viewer** - Payment receipt management

## Features

### Pages

| Page | Description |
|------|-------------|
| **Predictions** | Token predictions with x402 payment gating |
| **Attestation** | TLSNotary-based identity verification (GitHub, Twitter, Discord, Telegram) |
| **Receipts** | View and manage payment receipts |
| **Seller Setup** | Configure seller identity and wallet connection |
| **Buyer Flow** | End-to-end buyer experience |

### Core Functionality

- **DemoSDK Integration** - Single wallet connection across all features via `@kynesyslabs/demosdk/websdk`
- **Cross-Context Identity** - Link social accounts to wallet address through identity.demos.sh
- **x402 Payment Protocol** - Crypto-based API access gating
- **Black & White Liquid Glass UI** - Modern glassmorphism design aesthetic

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS v4
- Framer Motion

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Known Issues

> **UI Needs Work**

The following issues need to be fixed:

- [ ] **Navbar overlapping content** - Page titles are hidden behind the fixed navigation bar
- [ ] **Layout not centered** - Content elements are overlapping and not properly distributed
- [ ] **Missing Kybos design parity** - Should match the liquid glass aesthetic from [kybos.demos.sh](https://kybos.demos.sh/)

### Required Fixes

1. Add proper `pt-20` or `pt-24` padding to main content area below navbar
2. Center content containers with proper max-width constraints
3. Apply `.glass` and `.card` utility classes consistently
4. Fix element overlap issues on all pages

## Design Reference

The target design should match [Kybos](https://kybos.demos.sh/) with:
- Sticky glass navbar with blur effect
- Black background with subtle radial gradients
- Glass card containers for content sections
- Proper spacing between sections (`space-y-6`)

## License

MIT
