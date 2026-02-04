# Customer Journey Layers Reference

This document describes the layered architecture of the OneSign Public Quoter wizard flow. Use this as a reference when building new features or modifying the customer journey.

---

## Layer Overview

```
Layer 1: Entry & Intent       → Welcome, Use Case
Layer 2: Product Selection    → Product Type, Presence (style tier)
Layer 3: Design Decision      → Design Source (branching point)
Layer 4: Configuration        → Text/Letters, Panel/Vinyl, File Upload    ← 3D Preview starts here
Layer 5: Lighting             → Illumination Type, Light Colour           ← 3D Preview visible
Layer 6: Installation         → Delivery method, Location details         ← 3D Preview visible
Layer 7: Estimate & Capture   → Price display, Contact details            ← 3D Preview visible
```

### 3D Sign Preview

A collapsible 3D preview appears from Layer 4 onwards when the user is on the "need_help" design path. The preview shows:
- **Placeholder state**: Gray 3D box when no text is configured
- **Live preview**: Extruded 3D text with PBR materials when text is entered
- **Illumination effects**: Halo/face/edge lighting with bloom post-processing

**Visibility Rules:**
- Step is in Layer 4+ (`text-line-add`, `text-content`, `finish`, `size`, `illumination-type`, `light-colour`, `installation`, `estimate`)
- `designSource === 'need_help'`

**Components:**
- `components/visualizer/preview-container.tsx` - Collapsible sticky wrapper (180px expanded / 52px collapsed)
- `components/visualizer/sign-preview-3d.tsx` - Three.js canvas with WebGL detection
- `components/visualizer/sign-scene.tsx` - Scene with lighting, camera, environment
- `lib/visualizer/use-wizard-3d-state.ts` - Derives 3D state from wizard config

---

## Layer 1: Entry & Intent

| Step | Component | Data Collected |
|------|-----------|----------------|
| `welcome` | `step-welcome.tsx` | None |
| `use-case` | `step-use-case.tsx` | `use_case` |

### Use Cases

| ID | Label | Description |
|----|-------|-------------|
| `shopfront_exterior` | Shopfront & Exterior | Fascia signs, projecting signs, 3D letters |
| `interior_wall` | Interior & Wall | Reception signs, feature walls |
| `window_glass` | Window & Glass | Window graphics, frosted vinyl |
| `wayfinding` | Wayfinding | Directional signs, room identification |
| `point_of_sale` | Point of Sale | Counter displays, promotional stands |
| `decor_feature` | Decor & Feature | Statement pieces |
| `not_sure` | Not Sure | Skips directly to enquiry |

---

## Layer 2: Product Selection

| Step | Component | Data Collected |
|------|-----------|----------------|
| `product-type` | `step-product-type.tsx` | `product_type` |
| `presence` | `step-presence.tsx` | `presence` |

### Presence Tiers (Style Levels)

| ID | Label | Default Height | Available Finishes |
|----|-------|----------------|-------------------|
| `subtle` | Bronze | 100mm | matte, gloss, mirrored_gold, mirrored_silver |
| `standard` | Silver | 300mm | unpainted, brushed, powder_coated, wet_painted, mirrored_silver, mirrored_gold |
| `bold` | Gold | 500mm | unpainted, wet_painted, inset_silver, inset_gold |
| `statement` | Platinum | 750mm | stainless_steel, copper, brass |

**Note:** Presence step only shown if product has letters (determined by `hasLetters` check in routing logic).

---

## Layer 3: Design Decision

| Step | Component | Data Collected |
|------|-----------|----------------|
| `design-source` | `step-design-source.tsx` | `designSource` |

### Design Source Options

| ID | Label | Flow Impact |
|----|-------|-------------|
| `have_design` | I have a design | Shortest path - skip all configuration |
| `have_logo` | I have a logo | Upload + size/illumination only |
| `need_help` | I need help | Full configuration flow |

**This is the primary branching point in the wizard.**

---

## Layer 4: Configuration

Configuration varies based on design source and product type.

### 4A: Text/Letter Configuration

For `need_help` path with letter-based products.

| Step | Component | Data Collected |
|------|-----------|----------------|
| `text-line-add` | `step-text-line-add.tsx` | `textLines[]`, `currentTextLineIndex` |
| `text-content` | `step-text-content.tsx` | `textLines[].text`, `fontFamily` |
| `finish` | `step-finish.tsx` | `textLines[].finish` |
| `size` | `step-size.tsx` | `textLines[].size`, `customSizeMm` |

#### Text Line Structure

```typescript
interface TextLine {
  type: 'primary' | 'secondary' | 'tertiary';
  text: string;
  finish?: string;
  size?: SizeId;
  customSizeMm?: number;
}
```

#### Multi-Line Flow

1. `text-line-add` acts as a hub for managing multiple lines
2. User adds a line type (primary/secondary/tertiary/logo)
3. Flow goes: `text-content` → `finish` → `size` → back to `text-line-add`
4. Repeat for additional lines
5. "Done" when at least 1 line is complete

### 4B: Panel/Vinyl Configuration

For panel sign products (no letters).

| Step | Component | Data Collected |
|------|-----------|----------------|
| `panel-vinyl-type` | `step-panel-vinyl-type.tsx` | `panelVinylType` |
| `panel-vinyl-colour` | `step-panel-vinyl-colour.tsx` | `vinylColour` |

#### Vinyl Types

| ID | Label | Colours |
|----|-------|---------|
| `standard_bw` | Standard B&W | black, white |
| `standard_coloured` | Standard Coloured | red, blue, green, yellow, orange, purple |
| `premium_silver` | Premium Silver | Auto-set (mirrored silver) |
| `premium_gold` | Premium Gold | Auto-set (mirrored gold) |

### 4C: File Upload

For `have_design` or `have_logo` paths.

| Step | Component | Data Collected |
|------|-----------|----------------|
| `file-upload` | `step-file-upload.tsx` | `uploadedAssetUrl` |

---

## Layer 5: Lighting

| Step | Component | Data Collected |
|------|-----------|----------------|
| `illumination-type` | `step-illumination-type.tsx` | `illuminationType` |
| `light-colour` | `step-light-colour.tsx` | `lightColour` |

### Illumination Types

| ID | Label | Description |
|----|-------|-------------|
| `none` | No Illumination | Skips light-colour step |
| `halo` | Halo Lit | Backlit glow (most popular) |
| `face` | Face Lit | Front-facing bright |
| `edge` | Edge Lit | Rim lighting |

### Light Colours

| ID | Label |
|----|-------|
| `bright_white` | Daylight (most popular) |
| `warm_white` | Warm White |
| `rgb` | RGB (premium) |

---

## Layer 6: Installation

| Step | Component | Data Collected |
|------|-----------|----------------|
| `installation` | `step-installation.tsx` | `installation` object |

### Installation Object

```typescript
interface Installation {
  type: 'professional' | 'diy_template' | 'supply_only';
  postcode?: string;           // Only for professional
  heightLevel?: 'eye_level' | 'standard_shopfront' | 'high_level';
  wallType?: 'wooden_fascia' | 'fascia_rebuild' | 'brick' | 'concrete';
}
```

### Installation Types

| ID | Label | Location Required |
|----|-------|-------------------|
| `professional` | Professional Install | Yes (postcode, height, wall type) |
| `diy_template` | DIY with Template | No |
| `supply_only` | Supply Only | No |

---

## Layer 7: Estimate & Capture

| Step | Component | Data Collected |
|------|-----------|----------------|
| `estimate` | `step-estimate.tsx` | `estimateResult` |
| `enquiry` | `step-enquiry.tsx` | Customer contact details |
| `confirmation` | `step-confirmation.tsx` | None |

### Estimate Result

```typescript
interface EstimateResult {
  price_display: string;              // e.g., "£1,250 - £1,500"
  estimated_price_pence: number | null;
}
```

### Enquiry Fields

| Field | Required | Type |
|-------|----------|------|
| `customer_name` | Yes | string |
| `customer_email` | Yes | email |
| `customer_phone` | No | tel |
| `business_name` | No | string |
| `customer_notes` | No | textarea |

---

## Smart Routing Logic

The wizard dynamically builds step sequences based on configuration. Key routing decisions in `wizard-store.ts`:

### Product Type Checks

```typescript
const hasLetters = [
  'individual_letters', 'panel_with_letters', 'projecting_sign',
  'feature_sign', 'feature_wall', 'reception_sign', 'fascia_panel',
  'directional_sign', 'room_sign'
].includes(productType);

const isPanelSign = [
  'panel_sign', 'fascia_panel', 'lightbox', 'reception_sign', 'wayfinding'
].includes(productType);
```

### Routing Rules

| Condition | Result |
|-----------|--------|
| `hasLetters = true` | Show `presence` step |
| `designSource = 'have_design'` | Skip to `file-upload` → `installation` |
| `designSource = 'have_logo'` | `file-upload` → `size` → illumination |
| `designSource = 'need_help'` | Full configuration |
| `illuminationType = 'none'` | Skip `light-colour` |
| `installation.type = 'professional'` | Show location details |
| `use_case = 'not_sure'` | Skip to `enquiry` |
| Single product in use-case | Auto-select product |

---

## Flow Examples

### Shortest Path (Have Design)

```
welcome → use-case → product-type → design-source → file-upload → installation → estimate → enquiry → confirmation
```

### Standard Path (Have Logo)

```
welcome → use-case → product-type → [presence] → design-source → file-upload → size → illumination-type → [light-colour] → installation → estimate → enquiry → confirmation
```

### Full Path (Need Help, 3D Letters)

```
welcome → use-case → product-type → presence → design-source → text-line-add
  → [text-content → finish → size] (loop per line)
  → illumination-type → [light-colour] → installation → estimate → enquiry → confirmation
```

### Panel Sign Path

```
welcome → use-case → product-type → design-source → panel-vinyl-type → [panel-vinyl-colour] → size → installation → estimate → enquiry → confirmation
```

### Not Sure Path

```
welcome → use-case → enquiry → confirmation
```

---

## State Management

All wizard state managed via React Context in `lib/wizard-store.ts`.

### WizardState Structure

```typescript
interface WizardState {
  step: WizardStep;
  config: Partial<WizardConfig>;
  estimateResult: {
    price_display: string;
    estimated_price_pence: number | null;
  } | null;
}
```

### Key Functions

| Function | Purpose |
|----------|---------|
| `getStepSequence(config)` | Returns full step array for current config |
| `getNextStep(step, config)` | Returns next step based on routing |
| `getPrevStep(step, config)` | Returns previous step |
| `getProgressSteps(config)` | Steps shown in progress bar |
| `getCurrentProgressIndex(step, config)` | Current position in progress bar |
| `shouldSkipStep(step, config)` | Check if step is in sequence |

---

## Progress Bar

- **Hidden from progress:** `welcome`, `confirmation`
- **Dynamic calculation:** Based on `getProgressSteps(config)`
- **Position:** `getCurrentProgressIndex(step, config)` returns 1-based index

---

## Adding New Steps

1. Create component in `components/wizard/step-{name}.tsx`
2. Add step ID to `WizardStep` type in `lib/wizard-store.ts`
3. Add routing logic in `getStepSequence()` function
4. Add data fields to `WizardConfig` type if needed
5. Update `lib/schemas.ts` if new validation required

---

## Related Documentation

- `docs/ux-reference.md` - UX guidelines and copy conventions
- `lib/catalogue.ts` - Product catalogue and presets
- `lib/schemas.ts` - Zod validation schemas
- `CLAUDE.md` - Project overview and conventions
