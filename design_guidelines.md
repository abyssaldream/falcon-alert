# Falcon Alert Design Guidelines

## Design Approach
**Selected Approach:** Design System (Material Design inspired) with clean, utility-focused aesthetics
**Justification:** Crypto alerts are utility-focused, requiring clarity, speed, and trust. Users need efficient alert management without visual clutter.

## Core Design Elements

### A. Color Palette
**Primary Brand:** 
- Light mode: #8C52FF (purple accent)
- Dark mode: #A66FFF (lighter purple for contrast)

**Base Colors:**
- Light mode: White backgrounds (#FFFFFF), dark text (#1F2937)
- Dark mode: Dark backgrounds (#0F172A), light text (#F8FAFC)

**Status Colors:**
- Success: 34 72% 53% (green for triggered alerts)
- Warning: 38 92% 50% (amber for price approaching)
- Error: 0 84% 60% (red for failed notifications)

### B. Typography
**Font Stack:** Inter via Google Fonts CDN
- Headings: 600-700 weight
- Body: 400-500 weight
- Monospace: JetBrains Mono for price displays

### C. Layout System
**Spacing Units:** Tailwind units of 2, 4, 6, and 8 (p-4, m-6, h-8, gap-2)
**Grid:** Single column mobile-first, two-column desktop for alert cards
**Max Width:** Container max-width of 6xl (1152px)

### D. Component Library

**Navigation:**
- Clean header with logo left, user menu right
- Minimal tab navigation for main sections
- Purple accent for active states

**Alert Cards:**
- White cards (light) / slate-800 (dark) with subtle shadows
- Coin logo, name, current price (large), target price
- Status indicators with appropriate status colors
- Toggle switches for pause/resume (purple accent)

**Forms:**
- Clean input fields with purple focus rings
- Dropdown for coin selection with search
- Number inputs for price targets
- Primary buttons in brand purple

**Data Display:**
- Price typography: Large, monospace font
- Percentage changes with color coding
- Clean tables for alert history
- Minimal icons from Heroicons

**Notifications:**
- Toast notifications for actions
- Clean alert banners for system status

### E. Animations
**Minimal Approach:** Subtle transitions only
- 200ms ease transitions for hover states
- Smooth loading states for price updates
- Gentle pulse animation for active alerts

## Key Design Principles
1. **Speed First:** Every element optimized for quick scanning
2. **Trust Building:** Clean, professional aesthetic builds confidence
3. **Information Hierarchy:** Price data prominently displayed
4. **Minimal Distraction:** No unnecessary visual elements
5. **Consistent Spacing:** Uniform spacing creates rhythm

## Special Considerations
- Price displays use consistent decimal formatting
- Color coding for price movements (green up, red down)
- Clear visual distinction between active/paused alerts
- Mobile-first responsive design for on-the-go monitoring