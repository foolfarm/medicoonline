/**
 * Pre-processor e Red Flags Tagger per Timedico
 * Normalizza l'input utente e identifica automaticamente red flags mediche
 */

export interface RedFlagMatch {
  flag: string;
  matchedText: string;
  confidence: number; // 0.0 - 1.0
  severity: "low" | "medium" | "high" | "critical";
  category: "respiratory" | "cardiac" | "neurological" | "trauma" | "allergy" | "pregnancy" | "other";
}

export interface PreprocessResult {
  normalized: string;
  original: string;
  redFlags: RedFlagMatch[];
  hasEmergency: boolean;
}

// Red flags patterns con confidence scoring
const RED_FLAGS_PATTERNS = [
  // CRITICAL - Cardiaci
  {
    pattern: /(dolore|pressione|oppressione|peso)\s*(al)?\s*(torace|petto)/i,
    flag: "dolore_toracico",
    confidence: 0.95,
    severity: "critical" as const,
    category: "cardiac" as const,
  },
  {
    pattern: /infarto|attacco\s*(di)?\s*cuore/i,
    flag: "sospetto_infarto",
    confidence: 1.0,
    severity: "critical" as const,
    category: "cardiac" as const,
  },
  // CRITICAL - Respiratori
  {
    pattern: /(difficolt[àa]|fatica|faccio\s*fatica)\s*(a|nel|a)\s*(respirare|respiro)/i,
    flag: "dispnea",
    confidence: 0.9,
    severity: "critical" as const,
    category: "respiratory" as const,
  },
  {
    pattern: /non\s*riesco\s*(a|pi[uù])\s*respirare/i,
    flag: "grave_dispnea",
    confidence: 1.0,
    severity: "critical" as const,
    category: "respiratory" as const,
  },
  {
    pattern: /soffoco|asfissia/i,
    flag: "asfissia",
    confidence: 0.95,
    severity: "critical" as const,
    category: "respiratory" as const,
  },
  // CRITICAL - Neurologici
  {
    pattern: /(perdita|perso|ho\s*perso)\s*(i\s*sensi|conoscenza|coscienza)/i,
    flag: "perdita_coscienza",
    confidence: 1.0,
    severity: "critical" as const,
    category: "neurological" as const,
  },
  {
    pattern: /(convulsion[ie]|crisi\s*epilettica|attacco\s*epilettico)/i,
    flag: "convulsioni",
    confidence: 0.95,
    severity: "critical" as const,
    category: "neurological" as const,
  },
  {
    pattern: /(confusione|confuso|disorientato)/i,
    flag: "confusione",
    confidence: 0.85,
    severity: "critical" as const,
    category: "neurological" as const,
  },
  {
    pattern: /(mal\s*di\s*testa|cefalea)\s*(forte|fortissimo|insopportabile|improvviso|improvvisa|peggiore\s*della\s*mia\s*vita)/i,
    flag: "cefalea_severa_improvvisa",
    confidence: 0.9,
    severity: "critical" as const,
    category: "neurological" as const,
  },
  {
    pattern: /(perdita|perso|non\s*(sento|muovo))\s*(della)?\s*(sensibilit[àa]|forza|movimento)/i,
    flag: "deficit_neurologico",
    confidence: 0.95,
    severity: "critical" as const,
    category: "neurological" as const,
  },
  {
    pattern: /(difficolt[àa]|problemi)\s*(a|nel|di)\s*(parlare|parola)/i,
    flag: "disartria",
    confidence: 0.9,
    severity: "critical" as const,
    category: "neurological" as const,
  },
  {
    pattern: /visione\s*(sfocata|doppia|annebbiata|offuscata)/i,
    flag: "disturbi_visivi",
    confidence: 0.8,
    severity: "high" as const,
    category: "neurological" as const,
  },
  // HIGH - Sanguinamento
  {
    pattern: /(sangue|sanguinamento|emorragia)\s*(abbondante|grave|molto|tanto)/i,
    flag: "emorragia_severa",
    confidence: 0.9,
    severity: "critical" as const,
    category: "trauma" as const,
  },
  {
    pattern: /(vomito|vomitato)\s*(di)?\s*sangue/i,
    flag: "ematemesi",
    confidence: 0.95,
    severity: "critical" as const,
    category: "other" as const,
  },
  // HIGH - Febbre persistente
  {
    pattern: /febbre\s*(alta|altissima|oltre|sopra)\s*(39|40|41)/i,
    flag: "febbre_alta_persistente",
    confidence: 0.85,
    severity: "high" as const,
    category: "other" as const,
  },
  // HIGH - Allergia/Reazione
  {
    pattern: /(gonfiore|gonfio)\s*(alla)?\s*(gola|faccia|viso|lingua)/i,
    flag: "reazione_allergica_grave",
    confidence: 0.9,
    severity: "critical" as const,
    category: "allergy" as const,
  },
  {
    pattern: /shock\s*anafilattico/i,
    flag: "anafilassi",
    confidence: 1.0,
    severity: "critical" as const,
    category: "allergy" as const,
  },
  // HIGH - Trauma
  {
    pattern: /(caduto|caduta|incidente)\s*(da\s*alto|grave|serio)/i,
    flag: "trauma_maggiore",
    confidence: 0.85,
    severity: "high" as const,
    category: "trauma" as const,
  },
  {
    pattern: /(frattura|rotto)\s*(esposta|osso\s*fuori)/i,
    flag: "frattura_esposta",
    confidence: 0.95,
    severity: "high" as const,
    category: "trauma" as const,
  },
  // HIGH - Gravidanza
  {
    pattern: /(incinta|gravidanza|gravida)\s*(e|con)?\s*(dolore|sanguinamento|perdite|contrazioni)/i,
    flag: "emergenza_gravidanza",
    confidence: 0.9,
    severity: "critical" as const,
    category: "pregnancy" as const,
  },
  {
    pattern: /(riduzione|diminuzione|non\s*sento\s*(piu|più))\s*(dei)?\s*(movimenti|calcetti)\s*(del)?\s*(feto|bambino)/i,
    flag: "riduzione_movimenti_fetali",
    confidence: 0.95,
    severity: "critical" as const,
    category: "pregnancy" as const,
  },
  {
    pattern: /(rottura|rotte)\s*(delle)?\s*(acque|membrane)/i,
    flag: "rottura_membrane",
    confidence: 0.9,
    severity: "high" as const,
    category: "pregnancy" as const,
  },
  // MEDIUM - Dolori addominali
  {
    pattern: /(dolore|male)\s*(addominale|pancia|stomaco)\s*(forte|intenso|lancinante)/i,
    flag: "dolore_addominale_intenso",
    confidence: 0.7,
    severity: "medium" as const,
    category: "other" as const,
  },
  // LOW - Sintomi minori ma da monitorare
  {
    pattern: /(febbre|temperatura)\s*(da)?\s*(2|3|4|5)\s*giorni/i,
    flag: "febbre_persistente",
    confidence: 0.5,
    severity: "low" as const,
    category: "other" as const,
  },
  {
    pattern: /vertigini?\s*(forti?|intense?)/i,
    flag: "vertigini",
    confidence: 0.6,
    severity: "medium" as const,
    category: "neurological" as const,
  },
];

/**
 * Normalizza il testo input
 */
export function normalizeInput(text: string): string {
  return text
    .trim()
    .toLowerCase()
    // Sostituisci caratteri accentati comuni
    .replace(/[àá]/g, "a")
    .replace(/[èé]/g, "e")
    .replace(/[ìí]/g, "i")
    .replace(/[òó]/g, "o")
    .replace(/[ùú]/g, "u")
    // Rimuovi TUTTA la punteggiatura (mantieni solo lettere, numeri e spazi)
    .replace(/[^\w\s]/g, " ")
    // Normalizza spazi multipli
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Identifica red flags nel testo
 */
export function detectRedFlags(text: string): RedFlagMatch[] {
  const redFlags: RedFlagMatch[] = [];
  const normalized = normalizeInput(text);

  for (const pattern of RED_FLAGS_PATTERNS) {
    const match = normalized.match(pattern.pattern);
    if (match) {
      redFlags.push({
        flag: pattern.flag,
        matchedText: match[0],
        confidence: pattern.confidence,
        severity: pattern.severity,
        category: pattern.category,
      });
    }
  }

  // Ordina per severity e confidence
  return redFlags.sort((a, b) => {
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
    if (severityDiff !== 0) return severityDiff;
    return b.confidence - a.confidence;
  });
}

/**
 * Pre-processa il messaggio utente
 */
export function preprocessMessage(message: string): PreprocessResult {
  const normalized = normalizeInput(message);
  const redFlags = detectRedFlags(message);
  
  // Considera emergenza se ci sono red flags critical o high con alta confidence
  const hasEmergency = redFlags.some(
    rf => (rf.severity === "critical" || rf.severity === "high") && rf.confidence >= 0.85
  );

  return {
    normalized,
    original: message,
    redFlags,
    hasEmergency,
  };
}
