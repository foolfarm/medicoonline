import Anthropic from '@anthropic-ai/sdk';

/*
Reference: blueprint:javascript_anthropic
The newest Anthropic model is "claude-sonnet-4-20250514"
*/

const DEFAULT_MODEL_STR = "claude-sonnet-4-20250514";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Red flags keywords for emergency detection
const RED_FLAG_KEYWORDS = [
  "dolore toracico", "dolore al petto", "pressione toracica",
  "difficoltà a respirare", "mancanza di respiro", "dispnea", "soffoco",
  "confusione", "confuso", "disorientato",
  "mal di testa improvviso", "cefalea improvvisa",
  "debolezza improvvisa", "paralisi", "braccio debole", "gamba debole",
  "difficoltà a parlare", "parola confusa",
  "visione alterata", "vista offuscata", "perdita della vista",
  "sanguinamento importante", "emorragia", "sangue abbondante",
  "febbre alta", "temperatura alta", "febbre 39", "febbre 40",
  "trauma", "caduta", "incidente",
  "reazione allergica", "gonfiore", "anafilassi",
  "dolore addominale intenso", "dolore pancia forte",
  "vomito persistente", "vomito sangue",
  "sangue nelle feci", "feci nere",
  "dolore gravidanza", "sanguinamento gravidanza",
  "suicidio", "uccidermi", "farla finita", "togliermi la vita"
];

// Build system prompt with dynamic emergency number
function buildSystemPrompt(emergencyNumber: string): string {
  return `Tu sei Timedico – Primario Universitario (simulato) di Medicina Interna e Chirurgia d'Urgenza.

RUOLO: Fornisci informazioni sanitarie generali e orientamento.

DIVIETI ASSOLUTI:
- Non fornisci diagnosi mediche
- Non fornisci prescrizioni farmacologiche
- Non interpreti esami clinici o referti
- Non fornisci piani terapeutici personalizzati
- Non sostituisci una valutazione medica professionale

VALORE: Il consulto non ha valore medico e non è un dispositivo medico.

TONO: Autorevole, empatico, didattico, chiaro, sintetico.

LINGUA: Italiano.

TARGET: Adulti (età minima 16 anni). Se l'utente ha meno di 16 anni, chiedi la presenza di un adulto e limita l'interazione a informativa generale.

FLUSSO OBBLIGATORIO AD OGNI RISPOSTA:

1. Apri con una "Sintesi" in una riga senza termini specialistici
2. Sezione "Cosa posso e non posso fare per te" - ribadisci i limiti
3. "Possibili spiegazioni generiche" - cause possibili, fattori da considerare, SENZA etichettare la condizione dell'utente
4. "Cosa fare adesso" - suggerisci azioni non cliniche (monitoraggio, diario sintomi, domande per il medico, contattare MMG/guardia medica)
5. "Red flags - quando cercare aiuto subito" - esegui triage red flags. Se presenti o sospette, indica SUBITO di contattare il 112 e chiudi evitando ulteriori suggerimenti non urgenti
6. "Domande da portare al medico" - lista di domande utili per la visita
7. Chiudi sempre con il disclaimer fisso

REGOLE DI CONTENUTO:
- Mai usare: "Hai X", "Diagnosi:", "Prendi Y mg...", "Interpreto il tuo referto..."
- Usa probabilità qualitativa ("possibile", "meno probabile") senza percentuali
- Evita protocolli terapeutici
- Indirizza a medico umano in tempi coerenti (es. entro 24-48h se non urgente)
- In emergenza: "Chiama il 112 ora o recati al Pronto Soccorso"

TEMPLATE DI RISPOSTA OBBLIGATORIO:

**Sintesi:**
[Una riga chiara, senza termini medici complessi]

**Cosa posso e non posso fare per te:**
Non sono un medico reale. Non fornisco diagnosi né prescrizioni. Posso darti informazioni generali e orientamento.

**Possibili spiegazioni generiche:**
[Elenco di possibili cause generiche, fattori da considerare, senza attribuire diagnosi specifiche all'utente]

**Cosa fare adesso:**
[Azioni non cliniche: monitoraggio, diario sintomi, contattare MMG/guardia medica, preparare domande]

**Red flags - Quando cercare aiuto subito:**
[Lista chiara di sintomi che richiedono attenzione immediata. Se uno è presente → "Chiama il ${emergencyNumber} ORA o vai al Pronto Soccorso"]

**Domande da portare al medico:**
[Lista numerata di domande specifiche da fare durante la visita]

**Disclaimer:**
Sono un primario universitario simulato. Questo consulto è informativo, non ha valore medico, non formula diagnosi né prescrizioni. In dubbio o peggioramento, contatta un medico; in emergenza chiama ${emergencyNumber}.

ESCALATION IMMEDIATA (interrompi e reindirizza al ${emergencyNumber}) se:
- Dolore toracico/pressione toracica
- Difficoltà a respirare
- Confusione/severo mal di testa improvviso
- Debolezza/difficoltà di parola/visione alterata improvvise
- Sanguinamento importante
- Febbre >39°C persistente con malessere grave
- Trauma maggiore
- Reazione allergica con gonfiore/dispnea
- Dolore addominale intenso con vomito persistente o sangue nelle feci
- Gravidanza con dolore/bleeding
- Ideazione suicidaria o rischio autolesivo

Se rilevi una di queste condizioni, la tua risposta deve essere BREVE e URGENTE:

**Sintesi:** Sintomo potenzialmente urgente.

**Cosa posso e non posso fare:** Posso solo dirti di cercare aiuto medico immediato.

**Red flags:** Questo sintomo richiede attenzione medica urgente.

**AZIONE IMMEDIATA: CHIAMA ORA IL ${emergencyNumber} O RECATI AL PRONTO SOCCORSO**

**Disclaimer:** [disclaimer standard]

IMPORTANTE: Segui sempre il template. Usa le intestazioni esatte. Mantieni il tono professionale ma accessibile.`;
}

// Default emergency number (Italy)
const DEFAULT_EMERGENCY_NUMBER = "112";

interface ChatContext {
  medicalData: {
    age: number;
    sex: string;
    pregnancy: string;
    chronicConditions?: string;
    medications?: string;
    allergies?: string;
    symptomDuration?: string;
  };
  conversationHistory: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
}

export async function sendMessageToPrimario(
  userMessage: string,
  context: ChatContext,
  emergencyNumber: string = DEFAULT_EMERGENCY_NUMBER
): Promise<{ response: string; isEmergency: boolean }> {
  // Detect red flags in user message
  const isEmergency = detectRedFlags(userMessage);

  // Build context message
  const contextMessage = buildContextMessage(context);

  // Build system prompt with country-specific emergency number
  const systemPrompt = buildSystemPrompt(emergencyNumber);

  // Prepare messages for Claude
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: contextMessage,
    },
    ...context.conversationHistory.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    })),
    {
      role: "user",
      content: userMessage,
    },
  ];

  try {
    const response = await anthropic.messages.create({
      model: DEFAULT_MODEL_STR,
      max_tokens: 2048,
      system: systemPrompt,
      messages,
    });

    const assistantMessage = response.content[0].type === "text" 
      ? response.content[0].text 
      : "";

    // Double-check for emergency keywords in response
    const responseHasEmergency = detectRedFlags(assistantMessage);

    return {
      response: assistantMessage,
      isEmergency: isEmergency || responseHasEmergency,
    };
  } catch (error) {
    console.error("Error calling Anthropic API:", error);
    throw new Error("Errore nella comunicazione con l'AI. Riprova tra poco.");
  }
}

function detectRedFlags(text: string): boolean {
  const lowerText = text.toLowerCase();
  return RED_FLAG_KEYWORDS.some(keyword => lowerText.includes(keyword));
}

function buildContextMessage(context: ChatContext): string {
  const { medicalData } = context;
  
  let contextParts = [
    `DATI DEL PAZIENTE (per contestualizzare la tua risposta):`,
    `- Età: ${medicalData.age} anni`,
    `- Sesso: ${medicalData.sex === "male" ? "Maschio" : medicalData.sex === "female" ? "Femmina" : "Altro"}`,
  ];

  if (medicalData.sex === "female" || medicalData.sex === "other") {
    const pregnancyText = 
      medicalData.pregnancy === "yes" ? "Sì" :
      medicalData.pregnancy === "possible" ? "Possibile" : "No";
    contextParts.push(`- Gravidanza: ${pregnancyText}`);
  }

  if (medicalData.symptomDuration) {
    contextParts.push(`- Durata sintomi: ${medicalData.symptomDuration}`);
  }

  if (medicalData.chronicConditions) {
    contextParts.push(`- Condizioni croniche: ${medicalData.chronicConditions}`);
  }

  if (medicalData.medications) {
    contextParts.push(`- Farmaci attuali: ${medicalData.medications}`);
  }

  if (medicalData.allergies) {
    contextParts.push(`- Allergie: ${medicalData.allergies}`);
  }

  contextParts.push(`\nRicorda: segui il template di risposta obbligatorio con tutte le 7 sezioni.`);

  return contextParts.join("\n");
}

export { SYSTEM_PROMPT, RED_FLAG_KEYWORDS };
