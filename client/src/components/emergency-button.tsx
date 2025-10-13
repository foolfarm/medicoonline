import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmergencyButton() {
  const handleEmergencyCall = () => {
    window.location.href = "tel:112";
  };

  return (
    <Button
      variant="destructive"
      size="lg"
      onClick={handleEmergencyCall}
      className="fixed bottom-6 right-6 h-14 px-6 shadow-lg z-50 font-bold uppercase tracking-wide"
      data-testid="button-emergency-112"
      aria-label="Chiama 112 per emergenze"
    >
      <Phone className="h-5 w-5 mr-2" aria-hidden="true" />
      112
    </Button>
  );
}
