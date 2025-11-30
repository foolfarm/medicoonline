import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="bg-warning/10 border-b border-warning/20" data-testid="banner-disclaimer">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center gap-3 text-sm leading-normal">
          <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0" aria-hidden="true" />
          <p className="text-foreground">
            <span className="font-semibold">Timedico</span> fornisce orientamento sanitario tramite AI. 
            I contenuti sono informativi, non hanno valore medico, non formulano diagnosi né prescrizioni. 
            <span className="font-semibold ml-1">In emergenza chiama il numero locale.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
