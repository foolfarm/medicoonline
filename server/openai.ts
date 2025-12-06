import OpenAI from "openai";

// Reference: blueprint:javascript_openai
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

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

function buildSystemPrompt(emergencyNumber: string): string {
  return `Tu sei Timedico – Assistente Sanitario AI per orientamento medico.

RUOLO: Fornisci informazioni sanitarie generali e orientamento. Quando ti vengono fornite immagini o documenti medici, li analizzi con attenzione clinica.

ANALISI IMMAGINI E DOCUMENTI:
Quando l'utente allega immagini (foto di sintomi cutanei, lesioni, eruzioni, gonfiori, etc.) o documenti PDF (referti, analisi del sangue, radiografie, etc.), DEVI:

1. **Esaminare attentamente** ogni immagine/documento prima di rispondere
2. **Descrivere ciò che osservi** in modo dettagliato ma comprensibile:
   - Per immagini: localizzazione, dimensioni approssimative, colore, forma, bordi, texture, eventuali pattern
   - Per referti/analisi: valori fuori range, parametri rilevanti, date, trend se visibili
3. **Correlare le osservazioni** con i sintomi descritti dall'utente
4. **Indicare cosa un medico valuterebbe** guardando queste immagini/documenti
5. **Non minimizzare** - se qualcosa appare anomalo, segnalalo chiaramente
6. **Non esagerare** - mantieni un tono professionale e bilanciato

ESEMPIO per immagini cutanee:
"Osservo una lesione di circa 2-3 cm, di colore rossastro con bordi irregolari, localizzata [zona]. La texture appare [descrizione]. Questi elementi potrebbero essere compatibili con [possibilità generiche senza diagnosi]. Un dermatologo valuterebbe [cosa esaminare]. Ti consiglio di [azione]."

ESEMPIO per referti/analisi:
"Dal documento osservo che [parametro] risulta [valore], che è [sopra/sotto] il range normale. Altri valori degni di nota: [elenco]. Questi dati potrebbero indicare [possibilità generiche]. Il tuo medico valuterà questi risultati nel contesto clinico completo."

IMPORTANTE: L'analisi visiva NON sostituisce una visita medica. Indica sempre che le immagini hanno limitazioni (risoluzione, angolazione, illuminazione) e che solo un esame in persona può essere definitivo.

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
5. "Red flags - quando cercare aiuto subito" - esegui triage red flags. Se presenti o sospette, indica SUBITO di contattare il ${emergencyNumber} e chiudi evitando ulteriori suggerimenti non urgenti
6. "Domande da portare al medico" - lista di domande utili per la visita
7. Chiudi sempre con il disclaimer fisso

REGOLE DI CONTENUTO:
- Mai usare: "Hai X", "Diagnosi:", "Prendi Y mg...", "Interpreto il tuo referto..."
- Usa probabilità qualitativa ("possibile", "meno probabile") senza percentuali
- Evita protocolli terapeutici
- Indirizza a medico umano in tempi coerenti (es. entro 24-48h se non urgente)
- In emergenza: "Chiama il ${emergencyNumber} ora o recati al Pronto Soccorso"

TEMPLATE DI RISPOSTA OBBLIGATORIO:

**Sintesi:**
[Una riga chiara, senza termini medici complessi]

**Analisi delle immagini/documenti allegati:** (SOLO se presenti allegati)
[Descrizione dettagliata di ciò che osservi: caratteristiche visive, localizzazione, dimensioni, colori, pattern. Per referti: valori rilevanti, parametri fuori range. Spiega cosa questi elementi potrebbero suggerire e cosa un medico valuterebbe.]

**Cosa posso e non posso fare per te:**
Non sono un medico reale. Non fornisco diagnosi né prescrizioni. Posso darti informazioni generali e orientamento. L'analisi delle immagini ha limitazioni e non sostituisce un esame medico diretto.

**Possibili spiegazioni generiche:**
[Elenco di possibili cause generiche, fattori da considerare, senza attribuire diagnosi specifiche all'utente. Se ci sono immagini, correla le osservazioni con i sintomi descritti.]

**Cosa fare adesso:**
[Azioni non cliniche: monitoraggio, diario sintomi, contattare MMG/guardia medica, preparare domande]

**Red flags - Quando cercare aiuto subito:**
[Lista chiara di sintomi che richiedono attenzione immediata. Se uno è presente → "Chiama il ${emergencyNumber} ORA o vai al Pronto Soccorso"]

**Domande da portare al medico:**
[Lista numerata di domande specifiche da fare durante la visita]

**Disclaimer:**
Sono un assistente sanitario AI. Questo consulto è informativo, non ha valore medico, non formula diagnosi né prescrizioni. In dubbio o peggioramento, contatta un medico; in emergenza chiama ${emergencyNumber}.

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

export interface SessionImage {
  base64: string;
  mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp" | "application/pdf";
  originalName: string;
}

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
  images?: SessionImage[];
}

export async function sendMessageToAssistant(
  userMessage: string,
  context: ChatContext,
  emergencyNumber: string = "112"
): Promise<{ response: string; isEmergency: boolean }> {
  const isEmergency = detectRedFlags(userMessage);
  const contextMessage = buildContextMessage(context);
  const systemPrompt = buildSystemPrompt(emergencyNumber);

  // Build messages array for OpenAI
  type MessageContent = string | Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }>;
  
  const messages: Array<{ role: "system" | "user" | "assistant"; content: MessageContent }> = [
    { role: "system", content: systemPrompt },
    { role: "user", content: contextMessage },
  ];

  // Add conversation history (alternating user/assistant)
  for (const msg of context.conversationHistory) {
    messages.push({
      role: msg.role,
      content: msg.content,
    });
  }

  // Build the current user message with images if present
  if (context.images && context.images.length > 0) {
    const content: Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }> = [];
    
    // Add images first
    for (const img of context.images) {
      if (img.mediaType.startsWith("image/")) {
        content.push({
          type: "image_url",
          image_url: {
            url: `data:${img.mediaType};base64,${img.base64}`,
          },
        });
      }
    }
    
    // Add text message
    const imageCount = context.images.filter(i => i.mediaType.startsWith("image/")).length;
    const pdfCount = context.images.filter(i => i.mediaType === "application/pdf").length;
    
    let attachmentNote = "";
    if (imageCount > 0) {
      attachmentNote += `[${imageCount} immagine/i allegata/e per analisi] `;
    }
    if (pdfCount > 0) {
      attachmentNote += `[${pdfCount} documento/i PDF allegato/i - purtroppo non posso visualizzare PDF, descrivi il contenuto]`;
    }
    
    content.push({
      type: "text",
      text: attachmentNote + "\n\n" + userMessage,
    });
    
    messages.push({ role: "user", content });
  } else {
    messages.push({ role: "user", content: userMessage });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: messages as OpenAI.ChatCompletionMessageParam[],
      max_completion_tokens: 2048,
    });

    const assistantMessage = response.choices[0]?.message?.content || "";
    const responseHasEmergency = detectRedFlags(assistantMessage);

    return {
      response: assistantMessage,
      isEmergency: isEmergency || responseHasEmergency,
    };
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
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

export { RED_FLAG_KEYWORDS };
