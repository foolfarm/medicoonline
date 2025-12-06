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
  ChevronRight,
  Activity,
  Users,
  Lock,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";

import heroClinic from "@assets/stock_images/modern_medical_clini_c2d0425b.jpg";
import doctorImage from "@assets/stock_images/doctor_with_stethosc_cd3cdc61.jpg";
import techImage from "@assets/stock_images/medical_technology_d_1b871ded.jpg";

interface LandingPageProps {
  onAcceptTerms: () => void;
}

export function LandingPage({ onAcceptTerms }: LandingPageProps) {
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  const canProceed = agreedTerms && agreedPrivacy;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">Timedico</h1>
              <p className="text-xs text-muted-foreground">Orientamento Sanitario AI</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="hidden sm:flex gap-1 text-success border-success/30">
              <Activity className="h-3 w-3" />
              Online 24/7
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroClinic})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                  <Zap className="h-3 w-3 mr-1" />
                  Powered by Claude AI
                </Badge>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight tracking-tight" data-testid="text-hero-title">
                  Il tuo Assistente
                  <span className="text-primary block">Sanitario AI</span>
                </h2>
                <p className="text-lg md:text-xl text-muted-foreground max-w-lg leading-relaxed">
                  Orientamento medico professionale disponibile 24 ore su 24. 
                  Risposte immediate basate su protocolli clinici e linee guida sanitarie.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-success/10 border border-success/20">
                  <Clock className="h-4 w-4 text-success" />
                  <span className="font-semibold text-success">Promo</span>
                  <span className="text-sm text-muted-foreground">3 consulti gratuiti</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary/10 border border-primary/20">
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">100% Anonimo</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" />
                  Algoritmi clinici validati
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" />
                  Dati cancellati automaticamente
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" />
                  Triage emergenze integrato
                </div>
              </div>
            </div>

            <div className="hidden lg:block relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-success/20 rounded-3xl blur-3xl opacity-30" />
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50">
                <img 
                  src={doctorImage} 
                  alt="Professionista sanitario" 
                  className="w-full h-auto object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/80 to-transparent p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-success flex items-center justify-center">
                      <HeartPulse className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Orientamento Professionale</p>
                      <p className="text-sm text-muted-foreground">Basato su protocolli medici</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Brain className="h-3 w-3 mr-1" />
              Intelligenza Artificiale Avanzata
            </Badge>
            <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Tecnologia al servizio della salute
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Sistema addestrato su migliaia di protocolli clinici per offrirti orientamento sanitario accurato e affidabile
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <Card className="group relative overflow-hidden border-2 border-transparent hover:border-primary/20 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
              <CardHeader className="relative">
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground mb-4 shadow-lg">
                  <Brain className="h-7 w-7" />
                </div>
                <CardTitle className="text-xl">Algoritmi Clinici</CardTitle>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-muted-foreground leading-relaxed">
                  Decisioni basate su <strong className="text-foreground">algoritmi diagnostici</strong> e 
                  protocolli di triage utilizzati nei pronto soccorso per valutare priorità e urgenza.
                </p>
              </CardContent>
            </Card>

            <Card className="group relative overflow-hidden border-2 border-transparent hover:border-success/20 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-success/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
              <CardHeader className="relative">
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-success to-success/80 text-white mb-4 shadow-lg">
                  <Database className="h-7 w-7" />
                </div>
                <CardTitle className="text-xl">Banche Dati Mediche</CardTitle>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-muted-foreground leading-relaxed">
                  Accesso a <strong className="text-foreground">database scientifici</strong> con 
                  informazioni validate dalla comunità medica internazionale e costantemente aggiornate.
                </p>
              </CardContent>
            </Card>

            <Card className="group relative overflow-hidden border-2 border-transparent hover:border-warning/20 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-warning/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
              <CardHeader className="relative">
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-warning to-warning/80 text-white mb-4 shadow-lg">
                  <BookOpen className="h-7 w-7" />
                </div>
                <CardTitle className="text-xl">Linee Guida Ufficiali</CardTitle>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-muted-foreground leading-relaxed">
                  Risposte strutturate secondo <strong className="text-foreground">linee guida cliniche</strong> e 
                  raccomandazioni delle principali società scientifiche europee.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="absolute -inset-4 bg-gradient-to-r from-success/20 to-primary/20 rounded-3xl blur-3xl opacity-20" />
              <div className="relative rounded-2xl overflow-hidden shadow-xl border">
                <img 
                  src={techImage} 
                  alt="Tecnologia medica" 
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>

            <div className="space-y-8 order-1 lg:order-2">
              <div>
                <Badge variant="outline" className="mb-4 border-success/30 text-success">
                  <Lock className="h-3 w-3 mr-1" />
                  Privacy Garantita
                </Badge>
                <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  I tuoi dati sono al sicuro
                </h3>
                <p className="text-lg text-muted-foreground">
                  Nessun compromesso sulla privacy. I tuoi dati medici non vengono mai conservati.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-4 p-5 rounded-xl bg-success/5 border border-success/20">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                    <Shield className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">100% Anonimo</h4>
                    <p className="text-sm text-muted-foreground">
                      Non chiediamo mai nome, cognome o dati identificativi. Solo informazioni mediche essenziali.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-5 rounded-xl bg-destructive/5 border border-destructive/20">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                    <Trash2 className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Cancellazione Automatica</h4>
                    <p className="text-sm text-muted-foreground">
                      <strong>Tutti i dati vengono eliminati</strong> automaticamente al termine di ogni sessione di 15 minuti.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-5 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Sessioni di 15 Minuti</h4>
                    <p className="text-sm text-muted-foreground">
                      Ogni consulto ha una durata massima con avviso prima della scadenza. Zero dati residui.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-warning/5 border-y border-warning/20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-warning/10 flex items-center justify-center">
              <AlertTriangle className="h-7 w-7 text-warning" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-foreground mb-4">
                Importante: Cosa <span className="text-warning">NON</span> può fare Timedico
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  "Formulare diagnosi mediche",
                  "Prescrivere farmaci o terapie",
                  "Interpretare esami e referti",
                  "Sostituire una visita medica"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background border">
                    <span className="w-2 h-2 rounded-full bg-warning flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 inline-flex items-center gap-3">
                <HeartPulse className="h-5 w-5 text-destructive" />
                <p className="text-sm font-medium">
                  In caso di emergenza, chiama immediatamente il <strong className="text-destructive">112</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-4">
          <Card className="shadow-2xl border-2 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-primary via-success to-primary" />
            <CardHeader className="text-center pt-8 pb-6">
              <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mx-auto mb-4">
                <Stethoscope className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl md:text-3xl">Inizia la Consultazione</CardTitle>
              <CardDescription className="text-base mt-2">
                Accetta i termini del servizio per accedere all'assistente sanitario
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-6 md:px-8">
              <div 
                className="flex items-start gap-4 p-5 border-2 rounded-xl cursor-pointer transition-all hover:border-primary/30 hover:bg-primary/5"
                onClick={() => setAgreedTerms(!agreedTerms)}
              >
                <Checkbox
                  id="terms"
                  checked={agreedTerms}
                  onCheckedChange={(checked) => setAgreedTerms(checked === true)}
                  data-testid="checkbox-terms"
                  className="mt-0.5"
                />
                <label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                  <span className="font-semibold text-foreground">Accetto i Termini del Servizio:</span>{" "}
                  <span className="text-muted-foreground">
                    Ho compreso che Timedico è un assistente AI per orientamento sanitario, non sostituisce il medico, 
                    non fornisce diagnosi né prescrizioni, e che in caso di emergenza devo chiamare il 112.
                  </span>
                </label>
              </div>

              <div 
                className="flex items-start gap-4 p-5 border-2 rounded-xl cursor-pointer transition-all hover:border-success/30 hover:bg-success/5"
                onClick={() => setAgreedPrivacy(!agreedPrivacy)}
              >
                <Checkbox
                  id="privacy"
                  checked={agreedPrivacy}
                  onCheckedChange={(checked) => setAgreedPrivacy(checked === true)}
                  data-testid="checkbox-privacy"
                  className="mt-0.5"
                />
                <label htmlFor="privacy" className="text-sm leading-relaxed cursor-pointer">
                  <span className="font-semibold text-foreground">Accetto la Privacy Policy:</span>{" "}
                  <span className="text-muted-foreground">
                    Ho compreso che la sessione dura massimo 15 minuti e che{" "}
                    <strong className="text-foreground">tutti i miei dati verranno automaticamente cancellati</strong>{" "}
                    dal sistema al termine di ogni sessione.
                  </span>
                </label>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 px-6 md:px-8 pb-8">
              <Button
                onClick={onAcceptTerms}
                disabled={!canProceed}
                size="lg"
                className="w-full h-14 text-base font-semibold shadow-lg"
                data-testid="button-accept-start"
              >
                <HeartPulse className="mr-2 h-5 w-5" />
                Accetto e Inizia la Consultazione
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Cliccando confermi di aver letto e compreso i termini del servizio e la privacy policy.
              </p>
            </CardFooter>
          </Card>
        </div>
      </section>

      <footer className="py-8 border-t bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Stethoscope className="h-4 w-4 text-primary" />
              </div>
              <span className="font-semibold text-foreground">Timedico</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Orientamento sanitario AI powered by Claude. Solo scopo informativo ed educativo. Non ha valore medico-legale.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Sessioni anonime</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
