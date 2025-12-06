# Timedico - Orientamento Sanitario AI

## Overview
Timedico è un'applicazione web di orientamento sanitario che utilizza OpenAI GPT-5 con Vision come assistente sanitario AI. L'applicazione fornisce informazioni sanitarie generali, orientamento medico, analisi visiva di immagini mediche e triage delle emergenze, con guardrail rigorosi EU-compliant. Design moderno ispirato agli ambulatori medici professionali.

**Claim**: "Orientamento Sanitario 24/7. Assistente AI. Non sostituisce il medico."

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
- **AI**: OpenAI GPT-5 con Vision (gpt-5) per analisi testo e immagini
- **Image Processing**: Sharp per ridimensionamento immagini (max 1024px per API limits)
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

## System Prompt (Assistente Sanitario AI)
Il system prompt completo implementa:
- Persona: Assistente Sanitario AI per orientamento medico
- Divieti assoluti: no diagnosi, prescrizioni, interpretazioni esami, piani terapeutici
- Template output a 7 sezioni obbligatorio
- Triage red flags automatico con escalation immediata (numero emergenza dinamico per paese)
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
**Aesthetic**: Professional Medical Clinic / Ambulatory

**Colors** (Light Mode):
- Primary: 195 85% 42% (Medical Teal/Cyan)
- Destructive: 0 75% 50% (Alert Red)
- Success: 160 60% 42% (Medical Green)
- Warning: 38 92% 50% (Amber)
- Background: 200 20% 98% (Clinical White-Blue)
- Cards: Pure White for clean clinical feel

**Icons**: Stethoscope, HeartPulse, MessageCircle for medical branding
**Typography**: Inter font family
**Spacing**: Consistent 4, 6, 8, 12 units
**Accessibility**: WCAG AAA for medical content (7:1 contrast minimum)

## Compliance & Safety
- **Valore legale**: Zero valore medico/diagnostico
- **Minimizzazione dati**: Solo dati essenziali richiesti
- **Età minima**: 16 anni
- **Trasparenza**: Banner disclaimer permanente + footer in ogni risposta AI
- **Geo**: Supporto multi-country emergency numbers (IT/112, US/911, GB/999, FR/112, DE/112, ES/112, CH/112, AU/000, CA/911, NZ/111)
- **Policy Engine**: Blocco automatico richieste diagnosi, prescrizioni, interpretazione esami
- **Audit Logging**: Persistenza violazioni policy e red flags in database

## Environment Variables
- `ANTHROPIC_API_KEY` - Chiave API Anthropic per Claude
- `SESSION_SECRET` - Secret per session management
- `STRIPE_SECRET_KEY` - (Opzionale) Chiave segreta Stripe per pagamenti - utente ha rifiutato integrazione automatica
- `STRIPE_PRICE_ID` - (Opzionale) ID prezzo abbonamento €5/mese
- `STRIPE_WEBHOOK_SECRET` - (Opzionale) Secret per validazione webhook Stripe

**NOTA**: L'utente ha rifiutato l'integrazione Stripe automatica. Le credenziali devono essere aggiunte manualmente come secrets se si vuole abilitare il sistema di abbonamento.

## Recent Changes
- 2025-12-06: **AI Model Fix** - Cambiato modello da gpt-5 (inesistente) a gpt-4o per funzionamento corretto
- 2025-12-06: **Welcome Message Personalization** - AI ora saluta per nickname, ripete sintomi, descrive immagini, chiede dettagli aggiuntivi
- 2025-12-06: **PDF Acknowledgment** - I documenti PDF vengono menzionati nel messaggio di benvenuto (anche se non analizzabili)
- 2025-12-06: **Consult Rate Limiting** - Limite 3 consulti per utente in 30 giorni, verifica tramite hash SHA256 di email+telefono, cancellazione automatica record dopo 30 giorni
- 2025-12-06: **Email & Phone Collection** - Aggiunto campi email e telefono nel form medico per rate limiting (non per identificazione)
- 2025-12-06: **Double-Pass Privacy Deletion** - Routine cancellazione dati a doppia verifica: cancella messaggi, immagini, audit logs, sessione 2 volte + verifica finale che 0 record rimangano
- 2025-11-30: **Image Upload System** - Upload immagini sintomi (max 5, 10MB ciascuna) con preview, drag-drop, rimozione
- 2025-11-30: **Symptom Description Form** - Nuova sezione "Descrizione dei sintomi" con textarea dettagliata, durata sintomi, condizione sospetta
- 2025-11-30: **Privacy-Compliant Image Deletion** - Immagini eliminate automaticamente alla scadenza sessione (15 min), headers no-cache, 410 Gone per accessi post-scadenza
- 2025-11-30: **Medical Data Form Redesign** - Form riorganizzato in 3 sezioni: Informazioni base, Descrizione sintomi, Info mediche aggiuntive
- 2025-11-30: **Stripe Integration** - Sistema pagamenti €5/mese con webhook handlers e product seeding
- 2025-11-30: **Landing Page** - Hero con pricing, AI features (algoritmi clinici, banche dati mediche, linee guida sanitarie), garanzie privacy
- 2025-11-30: **Session Timer** - Countdown 15 minuti visibile, warning a 60s, modal scadenza con DELETE automatico server-side
- 2025-11-30: **Automatic Data Deletion** - Background cleanup job ogni 5 minuti + cleanup all'avvio server
- 2025-11-30: **Privacy Guarantees** - 100% anonimo (no nome/cognome), cancellazione automatica dati dopo sessione
- 2025-11-30: **Rebranding** - Rimosso "primario medico", ora "Assistente Sanitario AI" in tutto il sito
- 2025-11-30: **Redesign Ambulatorio** - Nuovo design professionale con colori teal/cyan, icone mediche (stethoscope, heartpulse), layout clinico pulito
- 2025-11-30: Aggiornato consent-gate con cards colorate per privacy/AI/emergenza
- 2025-11-30: Nuovo header con stethoscope icon e badge sessione
- 2025-11-30: Chat empty state migliorato con "Come posso aiutarti?" e topic pills
- 2025-10-14: Migrato da in-memory a PostgreSQL con Drizzle ORM (sessions, messages, audit_logs)
- 2025-10-14: Implementato Policy Engine per blocco richieste diagnosi/prescrizioni/referti con audit logging
- 2025-10-14: Implementato Pre-processor con normalizzazione input e 25+ red flag patterns
- 2025-10-14: Aggiunto supporto multi-country emergency numbers (10 paesi)

## User Preferences
- Sessioni anonime (no autenticazione)
- Claude Sonnet 4 come LLM
- Design ambulatorio medico professionale
- Focus su safety e compliance
- Terminologia "Assistente Sanitario AI" (no "primario")

## Completed Tasks
1. ✅ Database Setup & Audit Schema - PostgreSQL con Drizzle ORM
2. ✅ Policy Engine - Blocco richieste diagnosi/prescrizioni/referti
3. ✅ Pre-processor & Red Flags Tagger - 25+ emergency patterns
4. ✅ Internazionalizzazione Emergenze - 10 paesi supportati
5. ✅ Rebranding "Assistente Sanitario AI" - Rimosso "primario medico"
6. ✅ Redesign Ambulatorio - Design professionale da clinica medica

## Next Steps (Optional)
- Audit Dashboard per visualizzazione eventi e trend escalation
- Red Team Test Suite per validazione guardrail
