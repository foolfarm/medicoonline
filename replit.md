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
- **Database**: PostgreSQL (Neon) con Drizzle ORM per persistence sessioni, messaggi e audit logs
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
│   ├── policy-engine.ts
│   ├── preprocessor.ts
│   ├── anthropic.ts
│   └── db.ts
├── shared/
│   ├── schema.ts
│   └── emergency-numbers.ts
└── design_guidelines.md
```

## API Endpoints
- `POST /api/chat/session` - Crea sessione anonima con dati medici e country code
- `GET /api/chat/session/:id` - Recupera informazioni sessione (countryCode, createdAt)
- `POST /api/chat/message` - Invia messaggio, valida policy engine, pre-processa red flags, ricevi risposta AI con triage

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
- **Geo**: Supporto multi-country emergency numbers (IT/112, US/911, UK/999, FR/15, DE/112, ES/112, CH/144, AU/000, CA/911, NZ/111)
- **Policy Engine**: Blocco automatico richieste diagnosi, prescrizioni, interpretazione esami
- **Audit Logging**: Persistenza violazioni policy e red flags in database

## Environment Variables
- `ANTHROPIC_API_KEY` - Chiave API Anthropic per Claude
- `SESSION_SECRET` - Secret per session management

## Recent Changes
- 2025-10-14: Migrato da in-memory a PostgreSQL con Drizzle ORM (sessions, messages, audit_logs)
- 2025-10-14: Implementato Policy Engine per blocco richieste diagnosi/prescrizioni/referti con audit logging
- 2025-10-14: Implementato Pre-processor con normalizzazione input e 25+ red flag patterns (cardiac, neurological, pregnancy emergencies)
- 2025-10-14: Aggiunto supporto multi-country emergency numbers (10 paesi) con selector in Medical Form
- 2025-10-14: Risolti bug persistenza messaggi utente, error handling visibile con toast
- 2025-10-13: Implementato frontend completo con tutti i componenti MVP
- 2025-10-13: Implementato backend completo con Claude Sonnet 4 integration
- 2025-10-13: Sostituito emoji con icona nello stato vuoto (design compliance)

## User Preferences
- Sessioni anonime (no autenticazione)
- Claude Sonnet 4 come LLM
- Design medico professionale EU-compliant
- Focus su safety e compliance

## Completed Tasks
1. ✅ Database Setup & Audit Schema - PostgreSQL con Drizzle ORM (sessions, messages, audit_logs)
2. ✅ Policy Engine - Blocco richieste diagnosi/prescrizioni/referti con audit logging
3. ✅ Pre-processor & Red Flags Tagger - Normalizzazione input, 25+ emergency patterns
4. ✅ Internazionalizzazione Emergenze - Supporto 10 paesi con selector paese

## Next Steps (Optional)
- Task 5: Audit Dashboard per visualizzazione eventi e trend escalation (skipped per tempo/budget)
- Task 6: Red Team Test Suite per validazione guardrail (skipped per tempo/budget)
