# Onesign Public Quoter - Implementation Specification

## Navigation Rules

- Each step presents options to the user
- User selects ONE option per step
- Selection advances to the next step (child nodes)
- Steps marked `[INPUT]` require user text/file entry
- Steps marked `[END]` terminate that branch
- Steps with `→` show the next step after selection

---

## Complete Decision Tree

```
ROOT: Onesign App
├── Shopfront Exterior
│   ├── 3D Letters
│   │   ├── Subtle (Bronze)
│   │   │   └── [DESIGN_INPUT_BRANCH]
│   │   ├── Standard (Silver)
│   │   │   └── [DESIGN_INPUT_BRANCH]
│   │   ├── Bold (Gold)
│   │   │   └── [GOLD_TIER_BRANCH]
│   │   └── Statement Piece (Platinum)
│   │       └── [PLATINUM_TIER_BRANCH]
│   │
│   └── Projecting Signs
│       ├── Subtle (Bronze)
│       ├── Standard (Silver)
│       └── Bold (Gold)
│
├── Sector / Feature Piece
├── Not sure - guide me
├── Interior Wall Sign
├── Window / Glass
├── Wayfinding
├── Point of Sale
└── My Fascia is rotten.. I need a new one built
```

---

## Reusable Branches

### DESIGN_INPUT_BRANCH
```
Step: Design Input Method
├── "I have a design for my sign"
│   └── Upload design [INPUT:file] → [SIZE_BRANCH]
│
├── "I have just my logo / branding"
│   └── Upload logo / branding [INPUT:file] → [SIZE_BRANCH]
│
└── "I need help designing"
    └── [DESIGN_HELP_BRANCH]
```

### DESIGN_HELP_BRANCH
```
Step: Design Element Type
├── Primary Text → [FINISH_BRANCH]
└── Logo / Icon
    └── Upload Logo / Icon [INPUT:file] → [SIZE_BRANCH]
```

### FINISH_BRANCH
```
Step: Finish Selection
├── Mirrored Gold → [TEXT_INPUT] → [SIZE_BRANCH]
├── Matte → [TEXT_INPUT] → [SIZE_BRANCH]
└── Gloss → [TEXT_INPUT] → [SIZE_BRANCH]

[TEXT_INPUT]: "What should it say?" [INPUT:text]
```

### SIZE_BRANCH
```
Step: Size Selection
├── Small (100mm) → [ILLUMINATION_BRANCH]
├── Medium (300mm) → [ILLUMINATION_BRANCH]
├── Large (500mm) → [ILLUMINATION_BRANCH]
├── XL (750mm) → [ILLUMINATION_BRANCH]
└── Custom [INPUT:dimensions] → [ILLUMINATION_BRANCH]
```

### ILLUMINATION_BRANCH
```
Step: Illumination Type
├── No illumination → [FULFILMENT_BRANCH]
├── Halo glow illumination → [LIGHT_COLOUR_BRANCH]
├── Bright face illumination → [LIGHT_COLOUR_BRANCH]
└── Edge / accent illumination → [LIGHT_COLOUR_BRANCH]
```

### LIGHT_COLOUR_BRANCH
```
Step: Light Colour
├── Bright White → [FULFILMENT_BRANCH]
├── Warm White → [FULFILMENT_BRANCH]
└── RGB / Colour changing → [FULFILMENT_BRANCH]
```

### FULFILMENT_BRANCH
```
Step: Fulfilment Method
├── Installed by Onesign & Digital (recommended) → [INSTALLATION_BRANCH]
├── DIY: Delivered with install template → [END]
└── DIY: Supply only (collection) → [END]
```

### INSTALLATION_BRANCH
```
Step: Installation Details (all required)
│
├── Postcode [INPUT:text]
│
├── Height from ground [SELECT]
│   ├── Eye-Level
│   ├── Standard Shopfront Size
│   └── High-Level (requires scaffold or Mobile Elevating Work Platform)
│
└── Wall type (optional) [SELECT]
    ├── Wooden Fascia
    ├── My Fascia is rotten.. I need a new one built
    ├── Brick Wall
    └── Concrete Wall

→ [END]
```

---

## Gold Tier Branch (Bold)

```
GOLD_TIER_BRANCH
Step: Material/Finish
├── Unpainted → [DESIGN_INPUT_BRANCH]
├── Wet Painted → [DESIGN_INPUT_BRANCH]
├── Inset Mirrored Silver → [DESIGN_INPUT_BRANCH]
└── Inset Mirrored Gold → [DESIGN_INPUT_BRANCH]
```

---

## Platinum Tier Branch (Statement Piece)

```
PLATINUM_TIER_BRANCH
Step: Premium Material
├── Stainless Steel → [DESIGN_INPUT_BRANCH]
├── Copper → [DESIGN_INPUT_BRANCH]
└── Brass → [DESIGN_INPUT_BRANCH]
```

---

## Validation Checklist

### Level 1 - Main Categories (8 options)
```
□ Shopfront Exterior
□ Sector / Feature Piece
□ Not sure - guide me
□ Interior Wall Sign
□ Window / Glass
□ Wayfinding
□ Point of Sale
□ My Fascia is rotten.. I need a new one built
```

### Level 2 - Shopfront Products (2 options)
```
□ 3D Letters
□ Projecting Signs
```

### Level 3 - Product Tiers (4 options for 3D Letters)
```
□ Subtle (Bronze)
□ Standard (Silver)  
□ Bold (Gold)
□ Statement Piece (Platinum)
```

### Design Input Methods (3 options)
```
□ I have a design for my sign
□ I have just my logo / branding
□ I need help designing
```

### Design Elements (2 options)
```
□ Primary Text
□ Logo / Icon
```

### Finish Options (3 options)
```
□ Mirrored Gold
□ Matte
□ Gloss
```

### Size Options (5 options)
```
□ Small (100mm)
□ Medium (300mm)
□ Large (500mm)
□ XL (750mm)
□ Custom
```

### Illumination Types (4 options)
```
□ No illumination
□ Halo glow illumination
□ Bright face illumination
□ Edge / accent illumination
```

### Light Colours (3 options)
```
□ Bright White
□ Warm White
□ RGB / Colour changing
```

### Fulfilment Methods (3 options)
```
□ Installed by Onesign & Digital (recommended)
□ DIY: Delivered with install template
□ DIY: Supply only (collection)
```

### Height Options (3 options)
```
□ Eye-Level
□ Standard Shopfront Size
□ High-Level (requires scaffold or Mobile Elevating Work Platform)
```

### Wall Types (4 options)
```
□ Wooden Fascia
□ My Fascia is rotten.. I need a new one built
□ Brick Wall
□ Concrete Wall
```

### Gold Tier Materials (4 options)
```
□ Unpainted
□ Wet Painted
□ Inset Mirrored Silver
□ Inset Mirrored Gold
```

### Platinum Tier Materials (3 options)
```
□ Stainless Steel
□ Copper
□ Brass
```

---

## Path Examples for Testing

### Test Case 1: Shortest Path (DIY, No Illumination)
```
Shopfront Exterior
→ 3D Letters
→ Subtle (Bronze)
→ I have a design for my sign
→ [Upload file]
→ Small (100mm)
→ No illumination
→ DIY: Supply only (collection)
→ END

Expected steps: 8
```

### Test Case 2: Longest Path (Full Service, Help Designing)
```
Shopfront Exterior
→ 3D Letters
→ Subtle (Bronze)
→ I need help designing
→ Primary Text
→ Mirrored Gold
→ [Enter text]
→ Large (500mm)
→ Halo glow illumination
→ Warm White
→ Installed by Onesign & Digital (recommended)
→ [Enter postcode]
→ High-Level
→ Brick Wall
→ END

Expected steps: 14
```

### Test Case 3: Premium Platinum Path
```
Shopfront Exterior
→ 3D Letters
→ Statement Piece (Platinum)
→ Stainless Steel
→ I have just my logo / branding
→ [Upload file]
→ XL (750mm)
→ Bright face illumination
→ RGB / Colour changing
→ Installed by Onesign & Digital (recommended)
→ [Enter postcode]
→ Standard Shopfront Size
→ Concrete Wall
→ END

Expected steps: 13
```

---

## State Machine Definition

```
States:
  - CATEGORY_SELECT
  - PRODUCT_SELECT
  - TIER_SELECT
  - MATERIAL_SELECT (Gold/Platinum only)
  - DESIGN_INPUT_SELECT
  - DESIGN_ELEMENT_SELECT (if "need help")
  - FINISH_SELECT (if Primary Text)
  - TEXT_INPUT (if Primary Text)
  - FILE_UPLOAD (if design/logo path)
  - SIZE_SELECT
  - ILLUMINATION_SELECT
  - LIGHT_COLOUR_SELECT (if illuminated)
  - FULFILMENT_SELECT
  - INSTALLATION_DETAILS (if professional install)
  - COMPLETE

Transitions:
  CATEGORY_SELECT --"Shopfront Exterior"--> PRODUCT_SELECT
  PRODUCT_SELECT --"3D Letters"--> TIER_SELECT
  TIER_SELECT --"Bronze|Silver"--> DESIGN_INPUT_SELECT
  TIER_SELECT --"Gold"--> MATERIAL_SELECT
  TIER_SELECT --"Platinum"--> MATERIAL_SELECT
  MATERIAL_SELECT --> DESIGN_INPUT_SELECT
  DESIGN_INPUT_SELECT --"have design"--> FILE_UPLOAD
  DESIGN_INPUT_SELECT --"have logo"--> FILE_UPLOAD
  DESIGN_INPUT_SELECT --"need help"--> DESIGN_ELEMENT_SELECT
  DESIGN_ELEMENT_SELECT --"Primary Text"--> FINISH_SELECT
  DESIGN_ELEMENT_SELECT --"Logo/Icon"--> FILE_UPLOAD
  FINISH_SELECT --> TEXT_INPUT
  TEXT_INPUT --> SIZE_SELECT
  FILE_UPLOAD --> SIZE_SELECT
  SIZE_SELECT --> ILLUMINATION_SELECT
  ILLUMINATION_SELECT --"No illumination"--> FULFILMENT_SELECT
  ILLUMINATION_SELECT --"Any illumination"--> LIGHT_COLOUR_SELECT
  LIGHT_COLOUR_SELECT --> FULFILMENT_SELECT
  FULFILMENT_SELECT --"Installed"--> INSTALLATION_DETAILS
  FULFILMENT_SELECT --"DIY"--> COMPLETE
  INSTALLATION_DETAILS --> COMPLETE
```

---

## Data Model

```typescript
interface QuoteSession {
  // Level 1
  category: 'shopfront_exterior' | 'sector_feature' | 'not_sure' | 
            'interior_wall' | 'window_glass' | 'wayfinding' | 
            'point_of_sale' | 'fascia_rebuild';
  
  // Level 2 (Shopfront only)
  product?: '3d_letters' | 'projecting_signs';
  
  // Level 3
  tier?: 'bronze' | 'silver' | 'gold' | 'platinum';
  
  // Gold/Platinum only
  material?: 'unpainted' | 'wet_painted' | 'inset_silver' | 
             'inset_gold' | 'stainless' | 'copper' | 'brass';
  
  // Design input
  designMethod: 'have_design' | 'have_logo' | 'need_help';
  designFile?: File;
  
  // If need_help
  designElement?: 'primary_text' | 'logo_icon';
  finish?: 'mirrored_gold' | 'matte' | 'gloss';
  signText?: string;
  
  // Sizing
  size: '100mm' | '300mm' | '500mm' | '750mm' | 'custom';
  customSize?: { width: number; height: number };
  
  // Illumination
  illumination: 'none' | 'halo' | 'face' | 'edge';
  lightColour?: 'bright_white' | 'warm_white' | 'rgb';
  
  // Fulfilment
  fulfilment: 'installed' | 'diy_delivered' | 'diy_collection';
  
  // Installation details (if installed)
  installation?: {
    postcode: string;
    height: 'eye_level' | 'standard' | 'high_level';
    wallType?: 'wooden' | 'rotten_rebuild' | 'brick' | 'concrete';
  };
}
```

---

## Conditional Logic Summary

| Condition | Then Show |
|-----------|-----------|
| tier = Gold | Material options (4) |
| tier = Platinum | Premium material options (3) |
| designMethod = "need help" | Design element selection |
| designElement = "Primary Text" | Finish selection → Text input |
| designElement = "Logo/Icon" | File upload |
| illumination ≠ "none" | Light colour selection |
| fulfilment = "Installed" | Installation details form |

---

## Edge Cases to Handle

1. **"My Fascia is rotten"** appears in TWO places:
   - As main category (Level 1)
   - As wall type option (in Installation details)

2. **"Choose another style"** option exists in some finish branches - loops back to finish selection

3. **Custom size** requires additional dimension input fields

4. **High-Level installation** should trigger note about scaffold/MEWP requirement

5. **RGB illumination** may require additional controller/remote info
