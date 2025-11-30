import { useState } from "react";
import { 
  Stethoscope, 
  Brain, 
  Shield, 
  Clock, 
  Check, 
  Database,
  BookOpen,
  Trash2,
  AlertTriangle,
  HeartPulse,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ThemeToggle } from "@/components/theme-toggle";

interface LandingPageProps {
  onAcceptTerms: () => void;
}

export function LandingPage({ onAcceptTerms }: LandingPageProps) {
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  const canProceed = agreedTerms && agreedPrivacy;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
              <Stethoscope className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">Timedico</h1>
              <p className="text-xs text-muted-foreground">Orientamento Sanitario AI</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        <section className="text-center space-y-6 py-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-4">
            <HeartPulse className="h-12 w-12 text-primary" aria-hidden="true" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground leading-tight" data-testid="text-hero-title">
            Assistente Sanitario AI
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Orientamento medico 24/7 powered by intelligenza artificiale avanzata
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success font-semibold">
            <Clock className="h-4 w-4" />
            <span>€5/mese • Uso Illimitato</span>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          <Card className="border-primary/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-2">
                <Brain className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">AI Specializzata</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sistema addestrato su <strong>algoritmi clinici</strong>, <strong>banche dati mediche</strong> e <strong>linee guida sanitarie</strong> internazionali per risposte specifiche e affidabili.
              </p>
            </CardContent>
          </Card>

          <Card className="border-success/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-success/10 mb-2">
                <Database className="h-6 w-6 text-success" />
              </div>
              <CardTitle className="text-lg">Banche Dati Aggiornate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Accesso a database medici verificati, protocolli clinici aggiornati e informative sanitarie validate dalla comunità scientifica.
              </p>
            </CardContent>
          </Card>

          <Card className="border-warning/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-warning/10 mb-2">
                <BookOpen className="h-6 w-6 text-warning" />
              </div>
              <CardTitle className="text-lg">Linee Guida Cliniche</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Risposte basate su linee guida ufficiali e protocolli di triage per un orientamento sanitario professionale e strutturato.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="bg-card rounded-xl p-6 md:p-8 shadow-sm border">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold mb-2">Garanzia Privacy Totale</h3>
            <p className="text-muted-foreground">La tua privacy è la nostra priorità assoluta</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex gap-4 p-4 rounded-lg bg-success/5 border border-success/20">
              <Shield className="h-8 w-8 text-success flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-success mb-1">100% Anonimo</h4>
                <p className="text-sm text-muted-foreground">
                  Non chiediamo mai nome, cognome o dati identificativi. Solo informazioni mediche essenziali per l'orientamento.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-lg bg-destructive/5 border border-destructive/20">
              <Trash2 className="h-8 w-8 text-destructive flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-destructive mb-1">Cancellazione Automatica</h4>
                <p className="text-sm text-muted-foreground">
                  Al termine di ogni sessione (max 15 minuti), <strong>tutti i tuoi dati vengono rigorosamente cancellati</strong> dal sistema.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
              <Clock className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-primary mb-1">Sessioni di 15 Minuti</h4>
                <p className="text-sm text-muted-foreground">
                  Ogni consulto dura massimo 15 minuti. Riceverai un avviso prima della scadenza. Nessun dato rimane nel sistema.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-lg bg-muted/50 border">
              <Check className="h-8 w-8 text-muted-foreground flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Zero Tracciamento</h4>
                <p className="text-sm text-muted-foreground">
                  Nessun cookie di profilazione, nessun tracking, nessuna condivisione dati con terze parti.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-warning/5 border border-warning/30 rounded-xl p-6 md:p-8">
          <div className="flex gap-4">
            <AlertTriangle className="h-8 w-8 text-warning flex-shrink-0" />
            <div>
              <h3 className="text-xl font-semibold text-warning mb-3">Importante: Cosa NON può fare Timedico</h3>
              <ul className="grid md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning"></span>
                  Formulare diagnosi mediche
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning"></span>
                  Prescrivere farmaci o terapie
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning"></span>
                  Interpretare esami clinici o referti
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning"></span>
                  Sostituire una visita medica professionale
                </li>
              </ul>
              <p className="mt-4 text-sm font-medium">
                In caso di emergenza, chiama immediatamente il <strong className="text-destructive">112</strong>.
              </p>
            </div>
          </div>
        </section>

        <Card className="max-w-2xl mx-auto shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Inizia la Consultazione</CardTitle>
            <CardDescription className="text-base">
              Accetta i termini del servizio per accedere all'assistente sanitario
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-4 border rounded-lg hover-elevate">
              <Checkbox
                id="terms"
                checked={agreedTerms}
                onCheckedChange={(checked) => setAgreedTerms(checked === true)}
                data-testid="checkbox-terms"
              />
              <label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                <span className="font-semibold">Accetto i Termini del Servizio:</span> Ho compreso che Timedico è un 
                assistente AI per orientamento sanitario, non sostituisce il medico, non fornisce diagnosi né 
                prescrizioni, e che in caso di emergenza devo chiamare il 112.
              </label>
            </div>

            <div className="flex items-start gap-3 p-4 border rounded-lg hover-elevate">
              <Checkbox
                id="privacy"
                checked={agreedPrivacy}
                onCheckedChange={(checked) => setAgreedPrivacy(checked === true)}
                data-testid="checkbox-privacy"
              />
              <label htmlFor="privacy" className="text-sm leading-relaxed cursor-pointer">
                <span className="font-semibold">Accetto la Privacy Policy:</span> Ho compreso che la sessione dura 
                massimo 15 minuti e che <strong>tutti i miei dati verranno automaticamente e rigorosamente cancellati</strong> dal 
                sistema al termine di ogni sessione.
              </label>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              onClick={onAcceptTerms}
              disabled={!canProceed}
              className="w-full h-12 text-base font-semibold"
              data-testid="button-accept-start"
            >
              Accetto e Inizia
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Cliccando "Accetto e Inizia" confermi di aver letto e compreso i termini del servizio.
            </p>
          </CardFooter>
        </Card>

        <section className="text-center py-8 border-t">
          <p className="text-sm text-muted-foreground">
            Timedico utilizza intelligenza artificiale Claude AI per fornire orientamento sanitario generale.
            <br />
            Il servizio ha solo scopo informativo ed educativo. Non ha valore medico-legale.
          </p>
        </section>
      </main>
    </div>
  );
}
