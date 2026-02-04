# OneSign Public Quoter — Kiosk App

## Project Overview

Public-facing kiosk-style web app for OneSign and Digital. Customers browse a signage catalogue organised by use-case, receive simplified price estimates, and submit enquiries — all without needing an account.

This is a **separate project root** from the internal platform (`onesign-growth`), but shares the **same Supabase project** for pricing data and enquiry pipeline. Quotes created here surface in the onesign-growth admin portal for follow-up.

**GitHub (internal platform):** https://github.com/PeacockIllustrated/onesign-growth.git

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict mode)
- **UI:** React 19, Tailwind CSS 4
- **Database:** Supabase (shared instance with onesign-growth)
- **Validation:** Zod
- **Icons:** Lucide React
- **Fonts:** Gilroy (matching onesign-growth brand)

---

## Architecture

### Shared Supabase

This app connects to the **same Supabase project** as onesign-growth. It reads:

- `pricing_sets` (the single active set)
- All rate card tables: `panel_prices`, `panel_finishes`, `manufacturing_rates`, `illumination_profiles`, `transformers`, `opal_prices`, `consumables`, `letter_price_table`, `letter_finish_rules`

It writes to:

- `kiosk_enquiries` — public submissions from the kiosk journey

### Pricing Engine

The pricing engine from onesign-growth (`panel-letters-v1.ts`) is copied into `lib/engine/`. It's a **pure function** with no side effects.

**Critical:** The kiosk shows a **simplified estimate** only. Never expose cost breakdowns, markup percentages, labour rates, or internal pricing structure.

### Auth

Fully anonymous. Uses the Supabase `anon` key only. No login required.

---

## Customer Journey

Use-case first guided journey:

```
Welcome → Use Case → Product Type → Configure → Estimate → Enquiry → Confirmation
```

Each step is a full-screen card with large touch targets. Progress indicator shown throughout.

---

## UI/UX Principles

> **Full reference:** See `docs/ux-reference.md` for complete UX guidance, product decision tree, and copy guidelines.

### Core Philosophy

This is a **McDonald's kiosk-style** configurator. The goal is qualification + education + confidence — not just pricing.

**The Insight:** Customers don't think in materials. They think "I want my shop to stand out." We translate goals → products → specs.

### The 8 UX Commandments

1. **Max 4-6 choices per screen** — Prevent choice paralysis
2. **Visual tiles > text lists** — Show, don't tell
3. **Default selections pre-chosen** — Reduce cognitive load
4. **"Skip / Not sure" always available** — Safety escape
5. **Reassurance copy everywhere** — "Most popular", "Our team will check"
6. **One question per screen** — Progressive disclosure
7. **Progress bar always visible** — Reduce abandonment
8. **48px+ touch targets** — Kiosk-friendly

### Technical Requirements

- **Web-first with kiosk feel:** App-style UI, touch-friendly, no browser chrome feel
- **Touch-friendly:** 48px+ touch targets, generous spacing
- **Guided wizard:** One section per screen, progress bar visible
- **Brand:** Gilroy font, monochrome palette, sharp borders
- **Idle timeout:** Resets to welcome after 3 minutes of inactivity (configurable)

### Customer Flow

```
Welcome
  → Use Case ("What are you making?")
  → Sign Style (Product type with badges)
  → Design Source ("I have a design" / "I have logo" / "I need help")
  → [If need help] Presence → Finish → Text → Size → Illumination
  → Installation & Delivery
  → Estimate
  → Contact Details
  → Confirmation
```

### Smart Routing

- **Have design** → Skip letter configuration, go to installation
- **No illumination** → Skip light colour step
- **DIY/Supply only** → Skip location details

### Copy Style

- Questions as headings: "What are you making?" not "Select use case"
- Friendly options: "How bold?" not "What mm height?"
- Badges: "Most popular", "Recommended", "Premium"
- Reassurance: "Our team reviews every quote"

---

## Key Files

- `lib/engine/` — Pricing engine (copied from onesign-growth)
- `lib/catalogue.ts` — Product catalogue (use-cases, types, presets, materials)
- `lib/actions.ts` — Server actions (calculate estimate, submit enquiry)
- `lib/schemas.ts` — Zod validation schemas
- `lib/wizard-store.ts` — Client-side wizard state (React context)
- `components/wizard/` — All wizard step components
- `components/ui/` — Shared UI (ProgressBar, StepContainer, OptionCard)
- `supabase/001_create_kiosk_enquiries.sql` — Migration + RLS policies

---

## Database: kiosk_enquiries

Currency: all monetary values in **pence (integer)**, matching onesign-growth.

Status flow: `new` → `contacted` → `quoted` → `won` | `lost`

---

## Future: Sign Visualisation

Architecture captures dimensions, colours, text content, and logo data to feed into:
1. AI image generation (realistic mockups)
2. 3D pre-made scenes (logo placement on shopfronts/vehicles)

---

## Coding Conventions

- Server Actions for mutations (not REST APIs)
- Zod schemas for all input validation
- Currency in pence (integer, GBP)
- Path alias: `@/*` → `./*`
- kebab-case files, PascalCase components
- Tailwind utilities; custom CSS only in `globals.css`

---

## Commands

```bash
npm run dev        # Local development
npm run build      # Production build
npm run lint       # ESLint
```

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=        # Same as onesign-growth
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Same as onesign-growth
```
