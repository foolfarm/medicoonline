import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Stethoscope } from "lucide-react";
import { ConsentGate } from "@/components/consent-gate";
import { MedicalDataForm } from "@/components/medical-data-form";
import { ChatInterface } from "@/components/chat-interface";
import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { EmergencyButton } from "@/components/emergency-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MedicalData, CreateSessionResponse } from "@shared/schema";

type Step = "consent" | "medical-form" | "chat";

export default function Home() {
  const [step, setStep] = useState<Step>("consent");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState<string>("IT");
  const { toast } = useToast();

  const createSessionMutation = useMutation({
    mutationFn: async ({ medicalData, countryCode }: { medicalData: MedicalData; countryCode: string }) => {
      const response = await apiRequest(
        "POST",
        "/api/chat/session",
        { medicalData, countryCode }
      );
      const data: CreateSessionResponse = await response.json();
      return data;
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      setStep("chat");
    },
    onError: (error: Error) => {
      toast({
        title: "Errore nella creazione della sessione",
        description: error.message || "Si è verificato un errore. Riprova.",
        variant: "destructive",
      });
    },
  });

  const handleConsent = () => {
    setStep("medical-form");
  };

  const handleMedicalDataSubmit = (data: MedicalData, country: string) => {
    setCountryCode(country);
    createSessionMutation.mutate({ medicalData: data, countryCode: country });
  };

  if (step === "consent") {
    return <ConsentGate onConsent={handleConsent} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DisclaimerBanner />
      
      <header className="border-b bg-card shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
              <Stethoscope className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">Timedico</h1>
              <p className="text-xs text-muted-foreground">Orientamento Sanitario AI</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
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
