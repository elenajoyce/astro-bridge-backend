# AstroBridge Backend ⚙️

This repository contains the off-chain bridging backend infrastructure and shared SDK for **AstroBridge**.

## 📂 Repository Contents
- **packages/sdk**: Shared TypeScript state machine and blockchain clients.
- **packages/config**: Zod environment variable validation package.
- **coordinator**: REST API order book database synchronization service.
- **relayer**: Event polling relayer and watchdogs.
- **resolver**: Resolver CLI and Docker files.

## 🚀 Quick Start
```bash
pnpm install
pnpm build:config
pnpm build:sdk
pnpm --filter @astro-bridge/coordinator dev
```
