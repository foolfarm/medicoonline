import { Info } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="bg-primary/5 border-b border-primary/10" data-testid="banner-disclaimer">
      <div className="max-w-6xl mx-auto px-4 py-2">
        <div className="flex items-center gap-2 text-sm leading-normal">
          <Info className="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">Timedico</span> è un assistente AI per orientamento sanitario. 
            Informazioni generali, non sostituisce il medico. 
            <span className="font-medium text-destructive ml-1">Emergenze: numero locale.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
