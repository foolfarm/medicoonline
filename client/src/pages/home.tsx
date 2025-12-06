import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Stethoscope, ArrowLeft, Home as HomeIcon } from "lucide-react";
import { LandingPage } from "@/components/landing-page";
import { MedicalDataForm } from "@/components/medical-data-form";
import { ChatInterface } from "@/components/chat-interface";
import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { EmergencyButton } from "@/components/emergency-button";
import { SessionTimer } from "@/components/session-timer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MedicalData, CreateSessionResponse } from "@shared/schema";

type Step = "landing" | "medical-form" | "chat";

export default function Home() {
  const [step, setStep] = useState<Step>("landing");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [countryCode, setCountryCode] = useState<string>("IT");
  const { toast } = useToast();

  const uploadImages = async (newSessionId: string, images: File[]) => {
    if (images.length === 0) return;
    
    const formData = new FormData();
    images.forEach(image => {
      formData.append("images", image);
    });

    try {
      const response = await fetch(`/api/chat/session/${newSessionId}/images`, {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Errore nel caricamento delle immagini");
      }
      
      const data = await response.json();
      console.log("Images uploaded:", data);
    } catch (error) {
      console.error("Error uploading images:", error);
      toast({
        title: "Avviso",
        description: "Alcune immagini non sono state caricate. Potrai comunque descrivere i sintomi via chat.",
        variant: "destructive",
      });
    }
  };

  const createSessionMutation = useMutation({
    mutationFn: async ({ medicalData, countryCode, images }: { medicalData: MedicalData; countryCode: string; images: File[] }) => {
      const response = await apiRequest(
        "POST",
        "/api/chat/session",
        { medicalData, countryCode }
      );
      const data: CreateSessionResponse = await response.json();
      
      // Upload images after session is created
      if (images.length > 0) {
        await uploadImages(data.sessionId, images);
      }
      
      return data;
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      setExpiresAt(new Date(data.expiresAt));
      setStep("chat");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (error: Error) => {
      toast({
        title: "Errore nella creazione della sessione",
        description: error.message || "Si è verificato un errore. Riprova.",
        variant: "destructive",
      });
    },
  });

  const handleAcceptTerms = () => {
    setStep("medical-form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMedicalDataSubmit = (data: MedicalData, country: string, images: File[]) => {
    setCountryCode(country);
    createSessionMutation.mutate({ medicalData: data, countryCode: country, images });
  };

  const handleSessionExpired = () => {
    setSessionId(null);
    setExpiresAt(null);
    setStep("landing");
    toast({
      title: "Sessione terminata",
      description: "Tutti i tuoi dati sono stati cancellati dal sistema.",
    });
  };

  if (step === "landing") {
    return <LandingPage onAcceptTerms={handleAcceptTerms} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DisclaimerBanner />
      
      <header className="border-b bg-card shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === "medical-form" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setStep("landing")}
                className="mr-1"
                data-testid="button-back-home"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div 
              className="flex items-center gap-3 cursor-pointer hover-elevate rounded-lg px-2 py-1 -mx-2"
              onClick={() => step === "medical-form" && setStep("landing")}
              role={step === "medical-form" ? "button" : undefined}
              data-testid="link-logo-home"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                <Stethoscope className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Timedico</h1>
                <p className="text-xs text-muted-foreground">Orientamento Sanitario AI</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {step === "medical-form" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep("landing")}
                className="hidden sm:flex items-center gap-2"
                data-testid="button-back-home-text"
              >
                <HomeIcon className="h-4 w-4" />
                Torna a Home
              </Button>
            )}
            {expiresAt && sessionId && (
              <SessionTimer 
                sessionId={sessionId}
                expiresAt={expiresAt} 
                onSessionExpired={handleSessionExpired} 
              />
            )}
            {sessionId && (
              <div className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded hidden sm:block">
                Sessione: {sessionId.slice(0, 8)}
              </div>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        {step === "medical-form" && (
          <MedicalDataForm onSubmit={handleMedicalDataSubmit} />
        )}
        {step === "chat" && sessionId && (
          <ChatInterface sessionId={sessionId} />
        )}
      </main>

      <EmergencyButton countryCode={countryCode} />
    </div>
  );
}
