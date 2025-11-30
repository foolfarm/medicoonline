import { useState } from "react";
import { ShieldCheck, AlertCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface ConsentGateProps {
  onConsent: () => void;
}

export function ConsentGate({ onConsent }: ConsentGateProps) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-semibold text-foreground leading-tight" data-testid="text-app-title">
            Timedico
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Orientamento sanitario 24/7
          </p>
          <p className="text-sm text-muted-foreground">
            Assistente AI. Non sostituisce il medico.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Benvenuto</CardTitle>
            <CardDescription className="text-base leading-relaxed">
              Prima di iniziare, è importante comprendere come funziona Timedico e quali sono i suoi limiti.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex gap-4">
                <ShieldCheck className="h-6 w-6 text-success flex-shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold mb-1">Nessun dato medico sensibile</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sessioni anonime. Chiediamo solo informazioni essenziali per l'orientamento.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <AlertCircle className="h-6 w-6 text-primary flex-shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold mb-1">Simulato da AI</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Powered by Claude AI. Fornisce informazioni generali, non diagnosi o prescrizioni.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Phone className="h-6 w-6 text-destructive flex-shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold mb-1">112 sempre disponibile</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    In caso di emergenza, Timedico ti indirizzerà immediatamente al numero unico 112.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="bg-muted/50 p-4 rounded-md space-y-3">
                <p className="font-semibold text-sm">Cosa NON può fare Timedico:</p>
                <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside leading-relaxed">
                  <li>Formulare diagnosi mediche</li>
                  <li>Prescrivere farmaci o terapie</li>
                  <li>Interpretare esami clinici o referti</li>
                  <li>Sostituire una visita medica professionale</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 border rounded-md hover-elevate">
              <Checkbox
                id="consent"
                checked={agreed}
                onCheckedChange={(checked) => setAgreed(checked === true)}
                data-testid="checkbox-consent"
                aria-label="Accetto i termini"
              />
              <label
                htmlFor="consent"
                className="text-sm leading-relaxed cursor-pointer flex-1"
              >
                <span className="font-semibold">Dichiaro di aver compreso</span> che Timedico non sostituisce un medico, 
                non fornisce diagnosi o terapie, e che in caso di urgenza devo chiamare il 112.
              </label>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              onClick={onConsent}
              disabled={!agreed}
              className="w-full h-12 text-base font-semibold"
              data-testid="button-start-consultation"
            >
              Ho capito, inizia la consultazione
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Utilizzando Timedico accetti che il servizio ha solo scopo informativo ed educativo.
        </p>
      </div>
    </div>
  );
}
