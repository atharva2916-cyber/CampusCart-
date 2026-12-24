# Architecture — CampusCart V2.1

![Architecture](architecture.png)

## Boundaries

- **Browser:** React/Vinext responsive UI, catalogue search, trained recommendation scoring, gradient-boosted price estimate and listing anomaly triage, PWA shell, student ID upload preview and browser quality checks. ID image bytes are not sent to D1. Optional explicit opt-in sends only a synthetic sample to localhost AI.
- **Authentication:** hosted ChatGPT dispatch injects the authenticated user ID and email; local portable development emulates one fictional account on loopback. Do not trust client-supplied identity headers on an independently public server.
- **Model inference:** bundled gradient-boosting tree JSON plus logistic-regression coefficients. Python training/export is separate from runtime. No production fraud decision. See [model card](MODEL_CARD.md).
- **Server:** `GET /api/workspace` reads the calling account's workspace; `POST /api/workspace` checks authentication, origin (when present), input and state transitions. Partner roster fingerprints are removed from public response payloads. JSON request bodies are limited to 128 KiB; optimistic workspace revision prevents silently overwriting concurrent mutations.
- **Storage:** one D1 table (`workspaces`) with `user_id` primary key, `state` JSON text, `updated_at` integer. State includes demo profile, listings, saves, orders, interests, drafts and institution roster match fingerprints. Seed catalogue is source code, not live inventory. V2 has no R2/photo storage for listings.
- **Optional AI lab:** FastAPI at `127.0.0.1:8788`, with `POST /analyze` and `POST /chat`. Local-only consent header and origin checks. The whole image and optional detected face crop are classified in memory; model weights may be downloaded locally. Ollama at `127.0.0.1:11434` is optional. The AI lab never mutates workspace state or approves a real student.

## Core workspace actions

| Domain | POST action |
| --- | --- |
| Institution | `partner_create`, `roster_import`, `roster_clear` |
| Membership | `verify`, `fee` |
| Catalogue | `save`, `view`, `list`, `delete` |
| Transactions | `reserve`, `received`, `release`, `cancel`, `return` |
| Private draft | `message` |

## Transaction state machine

```mermaid
stateDiagram-v2
    [*] --> Reserved: reserve
    Reserved --> Received: confirm handoff
    Reserved --> Cancelled: cancel
    Received --> Released: simulate payment
    Released --> Returned: rental only
```

No actual gateway, escrow, UPI, deposit or seller payout is implemented. Commission is a simulated amount (7.5% of order total). Production requires provider-verified settlement events, authorization and transactional inventory/ledger design.

## Data and model details

- V2 institution match: SHA-256 fingerprint combines user ID, institution ID, normalized fictional ID and email. This is a sample matching scheme, not a secure production pseudonymization design. Use an approved keyed HMAC and a consented roster workflow before handling actual students.
- V2.1 ranking: trained logistic regression on synthetic, group-disjoint interaction data. The V2 heuristic is included as a documented comparator.
- V2.1 pricing: gradient-boosted trees predict a price ratio using category, condition, mode, age and original price; calibration uses a separate split. No image or actual transaction data enters the estimator. Advisory anomaly model uses item-level deviations and description length, never student identity.
- Optional AI classifiers are third-party pretrained models; no CampusCart training or identity accuracy benchmark is included. The built-in FAQ bot matches keywords; Ollama generation is optional.

## Deferred architecture

A production version needs normalized multi-tenant institutions, verified role-based accounts, signed payment and payout webhooks, rate limiting, durable audit events, encrypted private document storage and retention, global transaction locking, moderation, real notifications and independently evaluated models. This repository should not be deployed as a real payment/identity system.
