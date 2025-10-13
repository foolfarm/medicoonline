# Timedico - Design Guidelines

## Design Approach: Medical-Grade Information Architecture

**Selected Approach**: Healthcare-optimized design system drawing from Material Design principles with medical sector patterns from NHS Digital, Mayo Clinic, and Doctolib.

**Rationale**: Medical applications demand clarity, trust, and immediate recognition of critical information. The design prioritizes information hierarchy, safety indicators, and accessibility over visual experimentation.

**Core Principles**:
- Safety-first visual hierarchy with clear emergency pathways
- Trust through professional, clinical aesthetics
- Cognitive load reduction via structured information presentation
- Accessibility as foundational requirement (WCAG AAA for medical content)

---

## Color Palette

### Light Mode
- **Primary Medical Blue**: 210 65% 45% - Professional, trustworthy (headers, primary CTAs)
- **Alert Red**: 0 75% 50% - Emergency indicators, red flags, 112 buttons
- **Success Green**: 140 55% 45% - Safe actions, confirmation states
- **Warning Amber**: 35 85% 50% - Caution indicators, important notices
- **Neutral Grays**: 220 10% 96% (backgrounds), 220 15% 25% (body text)
- **Surface White**: 0 0% 100% - Content containers, chat bubbles

### Dark Mode
- **Primary Medical Blue**: 210 60% 55% - Softened for night viewing
- **Alert Red**: 0 70% 55% - Visible but not jarring
- **Surface Dark**: 220 15% 12% - Main background
- **Elevated Surface**: 220 12% 18% - Cards, chat containers
- **Text Primary**: 220 10% 95% - High contrast readable text

---

## Typography

**Font Stack**: Inter (via Google Fonts CDN) for exceptional medical text readability

### Hierarchy
- **Display/Headers**: font-semibold, text-2xl to text-4xl, leading-tight
- **Section Titles**: font-semibold, text-xl, tracking-tight
- **Body Medical**: font-normal, text-base (16px), leading-relaxed (critical for medical content)
- **Small Print/Disclaimers**: font-normal, text-sm, leading-normal
- **Emergency CTAs**: font-bold, text-lg, uppercase tracking

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **4, 6, 8, 12** consistently (p-4, p-6, p-8, p-12, m-4, gap-6, space-y-8)

**Container Strategy**:
- Max-width: `max-w-4xl` for optimal medical text reading (narrower than standard)
- Chat container: `max-w-3xl` for comfortable conversation flow
- Form inputs: `max-w-md` for focused data entry
- Emergency banners: Full-width with inner `max-w-6xl`

**Vertical Rhythm**: py-6 for compact sections, py-8 for standard, py-12 for major breaks

---

## Component Library

### Navigation & Headers
- **Top Banner**: Full-width alert-style with medical disclaimer, persistent scroll
- **Logo Area**: Simple text logo "Timedico" with subtitle "Primario Simulato AI"
- **Emergency Quick Access**: Fixed bottom-right FAB with 112 icon (mobile), top-right button (desktop)

### Gate & Consent
- **Consent Modal**: Centered overlay with checkbox, clear legal text, prominent "Ho capito" CTA
- **Information Cards**: Bordered containers with icon + title + description pattern

### Medical Form Components
- **Input Fields**: Large touch targets (h-12), clear labels above, helper text below
- **Radio/Checkbox Groups**: Vertical stack with generous spacing (space-y-4)
- **Medical Data Inputs**: Grouped in cards with section headers (Condizioni Croniche, Farmaci, etc.)

### Chat Interface
- **User Messages**: Right-aligned, primary blue background, white text, rounded-2xl
- **AI Responses**: Left-aligned, white/elevated surface, structured with clear sections
- **Section Dividers**: Thin gray lines (border-t) between response sections
- **Red Flags Callout**: Red-bordered alert box with warning icon, bold text

### Emergency Components
- **112 Button**: Large (h-14), solid red background, white text, phone icon, always visible
- **Alert Banners**: Full-width, red/amber backgrounds with white text and icon
- **Escalation Screen**: Full-page takeover with large emergency number, clear instructions

### Information Display
- **Structured Response Template**: 
  - Numbered sections (1. Sintesi, 2. Cosa posso/non posso fare...)
  - Each section in own container with subtle background
  - Icons for each section type (info, warning, checklist, help)
- **Medical Lists**: Bullet points with medical cross icons, generous line-height
- **Disclaimer Footer**: Sticky footer with gray background, bordered top, small text

### Data Tables & Lists
- **Symptom Tracking**: Simple table with date, symptom, severity columns
- **Question Lists**: Numbered list with medical clipboard icon, indented sub-items

---

## Images & Visual Assets

**Icons**: Heroicons (medical-optimized subset)
- `exclamation-triangle` (warnings)
- `phone` (emergency calls)
- `information-circle` (info sections)  
- `clipboard-document-list` (medical forms)
- `chat-bubble-left-right` (conversation)
- `shield-check` (safety/privacy)

**Hero Section**: NO traditional hero image. Instead:
- Clean gradient background (primary blue to lighter tint)
- Large centered headline + subtitle
- Consent CTA as primary focus
- Trust indicators below (icons: "Nessun dato medico", "Simulato AI", "112 sempre disponibile")

**Medical Illustrations**: None - prioritize clarity over decoration

---

## Interaction Patterns

### Form Flow
1. Landing → Consent gate (modal)
2. Medical data collection (multi-step form with progress indicator)
3. Chat interface activation
4. Structured AI responses with clear section navigation

### Emergency Escalation
- Red flag detected → Immediate full-screen takeover
- Large 112 number with tap-to-call
- No dismiss option until acknowledged
- Clear "Vai al Pronto Soccorso" alternative CTA

### Response Interaction
- Collapsible sections for long AI responses (optional)
- "Domande per il medico" as copyable list
- "Salva questa conversazione" as PDF option

---

## Accessibility Imperatives

- **Contrast**: Minimum 7:1 for all medical text (AAA standard)
- **Focus States**: 3px blue outline on all interactive elements
- **Screen Reader**: ARIA labels on all medical forms, emergency buttons announced as "Urgente"
- **Keyboard Navigation**: Full keyboard access, escape key exits modals
- **Text Sizing**: Respect user font size preferences, no fixed px values for body text
- **Dark Mode**: Complete parity with light mode functionality, softer red alerts

---

## Critical UI Patterns

**Disclaimer Integration**: Every AI response includes:
- Top: Subtle gray banner "Risposta informativa - non diagnostica"
- Bottom: Full legal disclaimer in bordered footer
- Persistent visual reminder of AI simulation

**Trust Signals**:
- "Powered by Claude AI" badge
- Session ID visible (for anonymous tracking)
- Timestamp on each message
- "Non sostituisce il medico" in header

**Progressive Disclosure**:
- Start with minimal data collection
- Request additional info only when AI needs it
- Show "Perché chiediamo questo?" helpers for sensitive questions