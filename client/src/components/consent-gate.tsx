import { useState } from "react";
import { ShieldCheck, AlertCircle, Phone, Stethoscope, Clock, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface ConsentGateProps {
  onConsent: () => void;
}

export function ConsentGate({ onConsent }: ConsentGateProps) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-background to-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-2">
            <Stethoscope className="h-10 w-10 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-4xl font-semibold text-foreground leading-tight" data-testid="text-app-title">
            Timedico
          </h1>
          <div className="flex items-center justify-center gap-2 text-primary">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <p className="text-lg font-medium">
              Orientamento Sanitario 24/7
            </p>
          </div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Assistente AI per informazioni sanitarie generali. Non sostituisce il parere medico professionale.
          </p>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <HeartPulse className="h-6 w-6 text-primary" aria-hidden="true" />
              Benvenuto in Ambulatorio
            </CardTitle>
            <CardDescription className="text-base leading-relaxed">
              Prima di iniziare, leggi attentamente come funziona il servizio.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4">
              <div className="flex gap-4 p-4 rounded-lg bg-success/5 border border-success/20">
                <ShieldCheck className="h-6 w-6 text-success flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold mb-1 text-success">Privacy Garantita</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sessioni anonime. Chiediamo solo informazioni essenziali per l'orientamento sanitario.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
                <AlertCircle className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold mb-1 text-primary">Assistente AI</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Powered by Claude AI. Fornisce orientamento generale, non diagnosi o prescrizioni mediche.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                <Phone className="h-6 w-6 text-destructive flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold mb-1 text-destructive">Emergenze: Numero Locale</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    In caso di emergenza, verrai indirizzato immediatamente al numero di emergenza del tuo paese.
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
