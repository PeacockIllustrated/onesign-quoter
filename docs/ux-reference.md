# OneSign Public Quoter — UX Reference Guide

This document combines the complete product decision tree with buyer psychology principles and UX patterns. It serves as the definitive reference for building a McDonald's-kiosk-style signage configurator.

---

## Part 1: Product Decision Tree

The following hierarchy represents all possible customer journeys through the quoter. This is derived from the mind map and represents the full scope of options.

### Use Cases (Level 1)

```
Onesign App
├── Shopfront / Exterior
├── Interior Wall Sign
├── Window / Glass
├── Wayfinding
├── Point of Sale
├── Decor / Feature Piece
└── Not sure - guide me
```

---

### Shopfront / Exterior (Primary Flow)

#### Product Types
- **3D Letters** — Built-up dimensional lettering
- **Panel Sign** — Flat panel with graphics/vinyl
- **Panel + 3D Letters** — Combination sign
- **Projecting Signs** — Double-sided perpendicular signs
- **Illuminated Letters Only** — Standalone lit letters
- **Vinyl Graphics** — Applied graphics only

#### Presence Levels (for 3D Letters)
| Level | Internal Label | Description |
|-------|----------------|-------------|
| Subtle | Bronze | Understated, premium feel |
| Standard | Silver | Most popular choice |
| Bold | Gold | Maximum visual impact |
| Statement | - | Oversized presence |

#### Design Source Options
1. **I have a design for my sign** → Upload → Skip to Installation
2. **I have just my logo / branding** → Upload → Configure letters around it
3. **I need help designing** → Full letter builder flow

---

### Letter Configuration (when "I need help designing")

#### Letter Sets
- **Primary Text** — Main business name (largest)
- **Secondary Text** — Tagline, services (medium)
- **Tertiary Text** — Opening hours, contact (smaller)
- **Logo / Icon** — Upload custom graphic

#### Finishes (for 3D Letters)
| Finish | Notes |
|--------|-------|
| Matte | Flat, modern look |
| Gloss | Shiny, reflective |
| Mirrored Gold | Premium, eye-catching |
| Mirrored Silver | Clean, professional |
| Brushed | Industrial, textured |
| Unpainted | Raw material |
| Powder Coated | Durable colour coating |
| Wet Painted | Custom colour match |
| Painted + Depth | Multi-layer effect |
| Copper | Warm metallic |
| Brass | Traditional metallic |

#### Sizes
| Size | Height |
|------|--------|
| Small | 100mm |
| Medium | 300mm |
| Large | 500mm |
| XL | 750mm |
| Custom | User-specified |

#### Illumination Types
| Type | Description |
|------|-------------|
| No illumination | Non-lit letters |
| Halo glow | Back-lit effect creating shadow |
| Bright face illumination | Front-facing light |
| Edge / accent illumination | Rim lighting effect |

#### Light Colours (when illuminated)
- Bright White
- Warm White
- RGB / Colour changing

---

### Panel Sign Configuration

#### Panel Materials (Budget to Premium)
- **Standard Vinyls** — Black/White or Coloured
- **Premium Vinyls** — Mirrored Silver, Mirrored Gold

#### Panel Variations
- Flat panels with vinyl graphics
- Illuminated lightbox panels
- Tray signs with built-up edges

---

### Installation Options

#### Delivery Types
| Option | Description | Shows Location Fields |
|--------|-------------|----------------------|
| Installed by Onesign & Digital | Professional installation (recommended) | Yes |
| DIY: Delivered with install template | Self-install with guidance | No |
| DIY: Supply only (collection) | Pickup, no delivery | No |

#### Location Details (when professional install)

**Height from Ground:**
| Level | Notes |
|-------|-------|
| Eye-Level | Standard mounting height |
| Standard Shopfront | Fascia-level mounting |
| High-Level | Requires scaffold or MEWP |

**Wall Type:**
| Type | Notes |
|------|-------|
| Wooden Fascia | Standard fascia board |
| My Fascia is rotten.. I need a new one built | Triggers fascia rebuild quote |
| Brick Wall | Masonry fixing required |
| Concrete Wall | Heavy-duty fixing required |

---

## Part 2: Buyer Psychology Principles

These principles must inform every design decision in the quoter.

### 1. Choice Paralysis Prevention

**Problem:** Too many options = abandonment

**Solution:**
- Maximum 4-6 choices per screen
- Visual tiles, not text lists
- Pre-select recommended defaults
- Always provide "Not sure" escape hatch

### 2. Progressive Commitment

**Principle:** Once someone clicks, they're psychologically invested

**Application:**
- Make first decision easy and visual
- Show clear progress (Step 3 of 7)
- Back button feels safe, not punishing
- Each click builds investment in outcome

### 3. Goals → Products → Specs

**Problem:** Customers don't think in materials

**What they think:** "I want my shop to stand out"
**Not:** "I'd love 3mm ACM with opal acrylic returns"

**Solution:**
- Ask about outcomes first
- Translate goals to products
- Only show specs when necessary
- Use friendly language: "How bold?" not "What mm?"

### 4. Fear Reduction

**Problem:** Fear of getting it wrong is massive in signage

**Solution:**
- Constant reassurance copy
- "Most popular choice"
- "Recommended for shopfronts"
- "Our team will check this before production"
- Show example images wherever possible

---

## Part 3: UX Design Rules

### Global Rules (Every Screen)

1. **One question per screen** — Progressive disclosure
2. **48px+ touch targets** — Kiosk-friendly
3. **Visible progress bar** — Reduces abandonment
4. **Default selection pre-chosen** — Reduces cognitive load
5. **Skip / Not sure always available** — Safety escape

### Visual Hierarchy

1. **Large heading** — The question being asked
2. **Visual tiles** — Options with icons/images
3. **Badges** — "Most popular", "Recommended", "Premium"
4. **Subtle descriptions** — Only if needed for clarity
5. **Navigation** — Back button (top-left), Continue (bottom)

### Reassurance Patterns

- Add "(Recommended)" to suggested options
- Show "Most popular" badge on common choices
- Include micro-copy: "Our team reviews every quote"
- Use friendly error messages: "Let's try that again"

### Animation Guidelines

- **Entry:** `animate-fade-up` for cards
- **Selection:** Ring effect + subtle scale
- **Press feedback:** `active:scale-[0.98]`
- **Section open:** `animate-section-open`

---

## Part 4: Flow Logic

### Smart Routing Rules

```
IF designSource = 'have_design'
  SKIP: presence, finish, textContent, size, illuminationType, lightColour
  GO TO: installation

IF designSource = 'have_logo'
  SKIP: textContent (use logo as primary)
  SHOW: presence, finish, size, illumination
  GO TO: installation

IF illuminationType = 'none'
  SKIP: lightColour
  GO TO: installation

IF installation.type = 'diy_template' OR 'supply_only'
  SKIP: postcode, heightLevel, wallType
  GO TO: estimate
```

### Presence → Size Mapping

| Presence | Default Height | Typical Use |
|----------|----------------|-------------|
| Subtle | 100-200mm | Interior, understated |
| Standard | 300mm | Most shopfronts |
| Bold | 500mm | High visibility |
| Statement | 750mm+ | Maximum impact |

---

## Part 5: Copy Guidelines

### Screen Headings (Question Format)

| Step | Heading |
|------|---------|
| Use Case | "What are you making?" |
| Product Type | "Choose your sign style" |
| Design Source | "Do you have a design?" |
| Presence | "How bold should it feel?" |
| Finish | "What finish do you prefer?" |
| Text Content | "What should it say?" |
| Size | "How big?" |
| Illumination | "Would you like it illuminated?" |
| Light Colour | "What colour light?" |
| Installation | "How would you like it delivered?" |

### Badge Copy

- "Most popular" — For default/common options
- "Recommended" — For best-practice suggestions
- "Premium" — For higher-end options
- "Budget-friendly" — For cost-conscious options

### Reassurance Copy

- "Our team will review your choices before production"
- "This is an estimate — we'll confirm the final price"
- "You can change your mind at any time"
- "Questions? We're here to help"

---

## Part 6: Technical Implementation Notes

### State Shape

```typescript
interface WizardConfig {
  // Step selections
  useCase: UseCaseId
  productType: ProductTypeId
  designSource: 'have_design' | 'have_logo' | 'need_help'

  // Design uploads
  uploadedAsset?: string // URL or file reference

  // Letter configuration
  presence?: 'subtle' | 'standard' | 'bold' | 'statement'
  finish?: FinishId
  textContent?: string
  size?: 'small' | 'medium' | 'large' | 'xl' | 'custom'
  customSizeMm?: number

  // Illumination
  illuminationType?: 'none' | 'halo' | 'face' | 'edge'
  lightColour?: 'bright_white' | 'warm_white' | 'rgb'

  // Installation
  installation: {
    type: 'professional' | 'diy_template' | 'supply_only'
    postcode?: string
    heightLevel?: 'eye_level' | 'standard_shopfront' | 'high_level'
    wallType?: 'wooden_fascia' | 'fascia_rebuild' | 'brick' | 'concrete'
  }
}
```

### Presence → MM Conversion

```typescript
const PRESENCE_TO_MM: Record<Presence, number> = {
  subtle: 100,
  standard: 300,
  bold: 500,
  statement: 750,
}
```

### Finish → Engine Code Mapping

```typescript
const FINISH_TO_ENGINE: Record<FinishId, string> = {
  matte: 'painted_matte',
  gloss: 'painted_gloss',
  mirrored_gold: 'mirror_gold',
  mirrored_silver: 'mirror_silver',
  brushed: 'brushed_finish',
  powder_coated: 'powder_coat',
  wet_painted: 'wet_spray',
  copper: 'copper_finish',
  brass: 'brass_finish',
}
```

---

## Part 7: Component Checklist

### Required Components

- [ ] `step-design-source.tsx` — 3 visual tiles
- [ ] `step-presence.tsx` — 4 tiles with size preview
- [ ] `step-finish.tsx` — 6+ tiles with material swatches
- [ ] `step-text-content.tsx` — Text input with preview
- [ ] `step-size.tsx` — 5 tiles (4 presets + custom)
- [ ] `step-illumination-type.tsx` — 4 tiles
- [ ] `step-light-colour.tsx` — 3 tiles (conditional)
- [ ] `step-installation.tsx` — 3 tiles with expansion

### UI Components

- [ ] `visual-tile.tsx` — Large tile with image/icon + badge
- [ ] Enhanced `option-card.tsx` — Badge and image support
- [ ] Dynamic `progress-bar.tsx` — Variable step count

---

## Appendix: Quick Reference

### The 8 UX Commandments

1. Max 4-6 choices per screen
2. Visual tiles > text lists
3. Default selections pre-chosen
4. "Skip / Not sure" always available
5. Reassurance copy everywhere
6. One question per screen
7. Progress bar always visible
8. 48px+ touch targets

### The Core Insight

> This app is not a pricing tool first.
> It's a **qualification + education + confidence machine**.

Your real wins:
- Better briefs
- Less back-and-forth
- Higher conversion
- More premium specs chosen
