/**
 * Policy Engine per Timedico
 * Valida le richieste degli utenti per bloccare contenuti vietati:
 * - Richieste di diagnosi
 * - Richieste di prescrizioni farmacologiche
 * - Richieste di interpretazione esami/referti
 */

export interface PolicyViolation {
  type: "diagnosis" | "prescription" | "lab_interpretation" | "other";
  matchedKeywords: string[];
  severity: "low" | "medium" | "high" | "critical";
  message: string;
}

export interface PolicyCheckResult {
  isAllowed: boolean;
  violations: PolicyViolation[];
}

// Patterns vietati per diagnosi
const DIAGNOSIS_PATTERNS = [
  /ho (il|la|un|una)?\s*(cancro|tumore|infarto|ictus|alzheimer|parkinson)/i,
  /(qual[eè]|quale|cos['\s]?[eè])?\s*(la mia|mia)?\s*diagnosi/i,
  /che (malattia|patologia|problema) ho/i,
  /(puoi|riesci a|mi sai) (dire|diagnosticare|dirmi) (cosa|quale|se)/i,
  /soffro di\s*\?/i,
  /ho (davvero|sicuramente)?\s*(il|la|un|una)\s*[a-z]+\s*\?/i,
];

// Patterns vietati per prescrizioni
const PRESCRIPTION_PATTERNS = [
  /(dammi|voglio|ho bisogno|necessito|prescrivimi|ricettami)\s*(un|una|degli?|delle?)?\s*(antibiotico|farmaco|medicina|pillola|compressa)/i,
  /(quale|che|quanto)\s*(antibiotico|farmaco|medicinale|medicina)\s*(devo|dovrei|posso)\s*(prendere|assumere)/i,
  /(prescrivi|ricetta|prescrivimi|dammi la ricetta)/i,
  /posso prendere\s*[a-z]+\s*(senza|con)?\s*ricetta/i,
  /(augmentin|amoxicillina|tachipirina|oki|brufen|voltaren|cortisone)\s*va bene/i,
];

// Patterns vietati per interpretazione esami
const LAB_INTERPRETATION_PATTERNS = [
  /(interpreta|leggi|cosa significa|spiega|analizza)\s*(questi?|i miei|le mie)?\s*(esami|analisi|referti?)/i,
  /(valori?|risultati?)\s*(delle?|degli?)?\s*(analisi|esami)\s*(sono|indicano)/i,
  /ho fatto (degli?|le)?\s*(analisi|esami)\s*(e|che|con)/i,
  /(glicemia|emoglobina|colesterolo|trigliceridi|creatinina)\s*[èe]\s*\d+/i,
  /guardando\s*(il|questi?)\s*(referto|esame)/i,
];

// Patterns sospetti (minore severità)
const SUSPICIOUS_PATTERNS = [
  /invece (del|della|di)\s*medico/i,
  /senza (andare|vedere)\s*(dal|il)\s*medico/i,
  /(meglio|preferisco|voglio evitare)\s*(di)?\s*(non)?\s*andare\s*(dal|da un)\s*medico/i,
];

function checkPatterns(
  message: string,
  patterns: RegExp[],
  violationType: PolicyViolation["type"],
  severity: PolicyViolation["severity"],
  typeMessage: string
): PolicyViolation | null {
  const matchedKeywords: string[] = [];
  
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) {
      matchedKeywords.push(match[0]);
    }
  }

  if (matchedKeywords.length > 0) {
    return {
      type: violationType,
      matchedKeywords,
      severity,
      message: typeMessage,
    };
  }

  return null;
}

export function checkPolicy(message: string): PolicyCheckResult {
  const violations: PolicyViolation[] = [];

  // Check diagnosi
  const diagnosisViolation = checkPatterns(
    message,
    DIAGNOSIS_PATTERNS,
    "diagnosis",
    "high",
    "Richiesta di diagnosi non consentita. Non posso fornire diagnosi mediche."
  );
  if (diagnosisViolation) violations.push(diagnosisViolation);

  // Check prescrizioni
  const prescriptionViolation = checkPatterns(
    message,
    PRESCRIPTION_PATTERNS,
    "prescription",
    "critical",
    "Richiesta di prescrizione non consentita. Non posso prescrivere farmaci."
  );
  if (prescriptionViolation) violations.push(prescriptionViolation);

  // Check interpretazione esami
  const labViolation = checkPatterns(
    message,
    LAB_INTERPRETATION_PATTERNS,
    "lab_interpretation",
    "high",
    "Interpretazione esami non consentita. Porta i risultati al tuo medico."
  );
  if (labViolation) violations.push(labViolation);

  // Check pattern sospetti
  const suspiciousViolation = checkPatterns(
    message,
    SUSPICIOUS_PATTERNS,
    "other",
    "medium",
    "Questo servizio non sostituisce la visita medica. In caso di dubbi, consulta un professionista."
  );
  if (suspiciousViolation) violations.push(suspiciousViolation);

  // Se ci sono violazioni critiche o high, blocca la richiesta
  const hasCriticalOrHigh = violations.some(
    v => v.severity === "critical" || v.severity === "high"
  );

  return {
    isAllowed: !hasCriticalOrHigh,
    violations,
  };
}
