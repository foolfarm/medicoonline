/**
 * Emergency Numbers Mapping per Paese
 * Sistema di internazionalizzazione numeri emergenza
 */

export interface EmergencyInfo {
  countryCode: string;
  countryName: string;
  emergencyNumber: string;
  displayName: string; // Nome da mostrare nel UI
}

export const EMERGENCY_NUMBERS: Record<string, EmergencyInfo> = {
  IT: {
    countryCode: "IT",
    countryName: "Italia",
    emergencyNumber: "112",
    displayName: "112 (Numero Unico Emergenza)",
  },
  US: {
    countryCode: "US",
    countryName: "Stati Uniti",
    emergencyNumber: "911",
    displayName: "911 (Emergency)",
  },
  GB: {
    countryCode: "GB",
    countryName: "Regno Unito",
    emergencyNumber: "999",
    displayName: "999 (Emergency Services)",
  },
  FR: {
    countryCode: "FR",
    countryName: "Francia",
    emergencyNumber: "112",
    displayName: "112 (Urgences)",
  },
  DE: {
    countryCode: "DE",
    countryName: "Germania",
    emergencyNumber: "112",
    displayName: "112 (Notruf)",
  },
  ES: {
    countryCode: "ES",
    countryName: "Spagna",
    emergencyNumber: "112",
    displayName: "112 (Emergencias)",
  },
  CH: {
    countryCode: "CH",
    countryName: "Svizzera",
    emergencyNumber: "112",
    displayName: "112/144 (Urgences/Notfall)",
  },
  AU: {
    countryCode: "AU",
    countryName: "Australia",
    emergencyNumber: "000",
    displayName: "000 (Emergency)",
  },
  CA: {
    countryCode: "CA",
    countryName: "Canada",
    emergencyNumber: "911",
    displayName: "911 (Emergency)",
  },
  NZ: {
    countryCode: "NZ",
    countryName: "Nuova Zelanda",
    emergencyNumber: "111",
    displayName: "111 (Emergency)",
  },
};

export const AVAILABLE_COUNTRIES = Object.values(EMERGENCY_NUMBERS).sort((a, b) =>
  a.countryName.localeCompare(b.countryName)
);

export function getEmergencyInfo(countryCode: string): EmergencyInfo {
  return EMERGENCY_NUMBERS[countryCode] || EMERGENCY_NUMBERS.IT; // Default a Italia
}
