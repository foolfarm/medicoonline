import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getEmergencyInfo } from "@shared/emergency-numbers";

interface EmergencyButtonProps {
  countryCode?: string;
}

export function EmergencyButton({ countryCode = "IT" }: EmergencyButtonProps) {
  const emergencyInfo = getEmergencyInfo(countryCode);
  
  const handleEmergencyCall = () => {
    window.location.href = `tel:${emergencyInfo.emergencyNumber}`;
  };

  return (
    <Button
      variant="destructive"
      size="lg"
      onClick={handleEmergencyCall}
      className="fixed bottom-6 right-6 h-14 px-6 shadow-lg z-50 font-bold uppercase tracking-wide"
      data-testid="button-emergency-112"
      aria-label={`Chiama ${emergencyInfo.emergencyNumber} per emergenze`}
    >
      <Phone className="h-5 w-5 mr-2" aria-hidden="true" />
      {emergencyInfo.emergencyNumber}
    </Button>
  );
}
