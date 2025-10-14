import { AlertTriangle, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getEmergencyInfo } from "@shared/emergency-numbers";

interface EmergencyAlertProps {
  onAcknowledge: () => void;
  countryCode?: string;
}

export function EmergencyAlert({ onAcknowledge, countryCode = "IT" }: EmergencyAlertProps) {
  const emergencyInfo = getEmergencyInfo(countryCode);
  
  const handleCall = () => {
    window.location.href = `tel:${emergencyInfo.emergencyNumber}`;
  };

  return (
    <div className="min-h-screen bg-destructive/10 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8 text-center">
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="bg-destructive/20 rounded-full p-6">
              <AlertTriangle className="h-16 w-16 text-destructive" aria-hidden="true" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-destructive" data-testid="text-emergency-title">
            SITUAZIONE DI EMERGENZA
          </h1>
          
          <p className="text-xl text-foreground leading-relaxed">
            I sintomi che hai descritto richiedono <span className="font-bold">attenzione medica immediata</span>.
          </p>
        </div>

        <div className="bg-card border-2 border-destructive rounded-lg p-8 space-y-6">
          <div>
            <p className="text-sm text-muted-foreground mb-4">Chiama subito il numero di emergenza</p>
            <Button
              size="lg"
              variant="destructive"
              onClick={handleCall}
              className="w-full h-20 text-3xl font-bold"
              data-testid="button-call-112"
            >
              <Phone className="h-8 w-8 mr-4" aria-hidden="true" />
              {emergencyInfo.emergencyNumber}
            </Button>
            <p className="text-xs text-muted-foreground mt-2">{emergencyInfo.displayName}</p>
          </div>

          <div className="border-t pt-6">
            <p className="text-sm font-semibold mb-3 flex items-center justify-center gap-2">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Oppure recati immediatamente al Pronto Soccorso più vicino
            </p>
          </div>
        </div>

        <div className="bg-warning/10 border border-warning/20 rounded-md p-6 text-left space-y-3">
          <p className="font-semibold text-sm">Mentre attendi i soccorsi:</p>
          <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside leading-relaxed">
            <li>Resta in un luogo sicuro</li>
            <li>Non guidare se possibile</li>
            <li>Se necessario, chiedi aiuto a qualcuno nelle vicinanze</li>
            <li>Mantieni la calma e segui le istruzioni dell'operatore {emergencyInfo.emergencyNumber}</li>
          </ul>
        </div>

        <Button
          variant="outline"
          onClick={onAcknowledge}
          data-testid="button-acknowledge-emergency"
          className="mt-4"
        >
          Ho capito, torna alla chat
        </Button>
      </div>
    </div>
  );
}
