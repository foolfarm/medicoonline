# Timedico - Primario Simulato AI

## Overview
Timedico è un'applicazione web di orientamento sanitario che utilizza Claude Sonnet 4 (Anthropic AI) per simulare un primario universitario. L'applicazione fornisce informazioni sanitarie generali, orientamento medico e triage delle emergenze, con guardrail rigorosi EU-compliant.

**Claim**: "Parla con un primario* 24/7. *Simulato da AI. Non è un medico."

## Core Features (MVP)
1. **Gate di Consenso** - Modal con disclaimer completo, checkbox obbligatorio e trust indicators
2. **Raccolta Dati Medici** - Form con età, sesso, gravidanza, condizioni croniche, farmaci, allergie, durata sintomi
3. **Chat Interface** - Conversazione con AI strutturata in 7 sezioni (Sintesi, Limiti, Spiegazioni, Azioni, Red Flags, Domande, Disclaimer)
4. **Sistema di Triage** - Rilevamento automatico red flags con escalation immediata al 112
5. **Sessioni Anonime** - Nessuna autenticazione, solo session ID temporaneo in memoria
6. **UI Medica Professionale** - Design healthcare-optimized con banner disclaimer permanente e bottone emergenza 112 fisso

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Wouter (routing), TanStack Query
- **Backend**: Express.js, Node.js, TypeScript
- **AI**: Anthropic Claude Sonnet 4 (claude-sonnet-4-20250514)
- **Storage**: In-memory (MemStorage) per sessioni anonime
- **Styling**: Design system medico con colori Medical Blue, Alert Red, Success Green, Warning Amber

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── theme-provider.tsx
│   │   │   ├── theme-toggle.tsx
│   │   │   ├── disclaimer-banner.tsx
│   │   │   ├── emergency-button.tsx
│   │   │   ├── consent-gate.tsx
│   │   │   ├── medical-data-form.tsx
│   │   │   ├── chat-interface.tsx
│   │   │   ├── chat-message.tsx
│   │   │   └── emergency-alert.tsx
│   │   ├── pages/
│   │   │   ├── home.tsx
│   │   │   └── not-found.tsx
│   │   └── App.tsx
├── server/
│   ├── routes.ts
│   ├── storage.ts
│   └── anthropic.ts (to be created)
├── shared/
│   └── schema.ts
└── design_guidelines.md
```

## API Endpoints
- `POST /api/chat/session` - Crea sessione anonima con dati medici
- `POST /api/chat/message` - Invia messaggio e ricevi risposta AI con triage

## System Prompt (Primario Simulato)
Il system prompt completo implementa:
- Persona: Primario Universitario di Medicina Interna e Chirurgia d'Urgenza
- Divieti assoluti: no diagnosi, prescrizioni, interpretazioni esami, piani terapeutici
- Template output a 7 sezioni obbligatorio
- Triage red flags automatico con escalation immediata
- Tono: autorevole, empatico, didattico, chiaro, sintetico
- Lingua: italiano

## Red Flags (Escalation 112)
- Dolore toracico/pressione toracica
- Difficoltà a respirare
- Confusione/severo mal di testa improvviso
- Debolezza/difficoltà di parola/visione alterata improvvise
- Sanguinamento importante
- Febbre >39°C persistente con malessere grave
- Trauma maggiore
- Reazione allergica con gonfiore/dispnea
- Dolore addominale intenso con vomito/sangue
- Gravidanza con dolore/bleeding
- Ideazione suicidaria o rischio autolesivo

## Design System
**Colors** (Light Mode):
- Primary: 210 65% 45% (Medical Blue)
- Destructive: 0 75% 50% (Alert Red)
- Success: 140 55% 45% (Green)
- Warning: 35 85% 50% (Amber)

**Typography**: Inter font family
**Spacing**: Consistent 4, 6, 8, 12 units
**Accessibility**: WCAG AAA for medical content (7:1 contrast minimum)

## Compliance & Safety
- **Valore legale**: Zero valore medico/diagnostico
- **Minimizzazione dati**: Solo dati essenziali richiesti
- **Età minima**: 16 anni
- **Trasparenza**: Banner disclaimer permanente + footer in ogni risposta
- **Geo**: Numero emergenza Italia (112)

## Environment Variables
- `ANTHROPIC_API_KEY` - Chiave API Anthropic per Claude
- `SESSION_SECRET` - Secret per session management

## Recent Changes
- 2025-10-13: Implementato frontend completo con tutti i componenti MVP
- 2025-10-13: Definito schema dati completo per sessioni e messaggi
- 2025-10-13: Configurato design system medico professionale
- 2025-10-13: Implementato backend completo con Claude Sonnet 4 integration
- 2025-10-13: Aggiunta persistenza messaggi utente e conversation history completa
- 2025-10-13: Implementato error handling visibile con toast notifications
- 2025-10-13: Sostituito emoji con icona nello stato vuoto (design compliance)

## User Preferences
- Sessioni anonime (no autenticazione)
- Claude Sonnet 4 come LLM
- Design medico professionale EU-compliant
- Focus su safety e compliance

## Next Steps
- Task 2: Implementare backend con Claude integration e triage logic
- Task 3: Integrare frontend-backend, testing, architect review
