import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Send, Loader2, MessageCircle, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "./chat-message";
import { EmergencyAlert } from "./emergency-alert";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage as ChatMessageType, SendMessageResponse } from "@shared/schema";

interface ChatInterfaceProps {
  sessionId: string;
}

export function ChatInterface({ sessionId }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const [showEmergency, setShowEmergency] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  // Fetch session info for country code
  const { data: sessionInfo } = useQuery({
    queryKey: [`/api/chat/session/${sessionId}`],
    enabled: !!sessionId,
  });

  const countryCode = sessionInfo?.countryCode || "IT";

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest(
        "POST",
        "/api/chat/message",
        { sessionId, message }
      );
      const data: SendMessageResponse = await response.json();
      return data;
    },
    onSuccess: (data) => {
      setMessages((prev) => [...prev, data.message]);
      
      if (data.isEmergency) {
        setShowEmergency(true);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Errore nell'invio del messaggio",
        description: error.message || "Si è verificato un errore. Riprova.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessageMutation.isPending) return;

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    sendMessageMutation.mutate(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  if (showEmergency) {
    return <EmergencyAlert onAcknowledge={() => setShowEmergency(false)} countryCode={countryCode} />;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex-1 overflow-hidden">
        <div className="max-w-3xl mx-auto h-full flex flex-col">
          <ScrollArea className="flex-1 px-4 py-6" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.length === 0 && (
                <div className="text-center py-16 space-y-6" data-testid="empty-state-chat">
                  <div className="flex justify-center mb-4">
                    <div className="relative">
                      <div className="bg-primary/10 rounded-full p-8">
                        <Stethoscope className="h-12 w-12 text-primary" aria-hidden="true" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-success rounded-full p-2">
                        <MessageCircle className="h-4 w-4 text-white" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-semibold text-foreground">Come posso aiutarti?</h3>
                    <p className="text-muted-foreground leading-relaxed max-w-md mx-auto">
                      Descrivi i tuoi sintomi o fai una domanda di salute generale. 
                      Ti fornirò informazioni e orientamento sanitario.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 mt-6">
                    <span className="text-xs px-3 py-1 bg-muted rounded-full text-muted-foreground">Sintomi comuni</span>
                    <span className="text-xs px-3 py-1 bg-muted rounded-full text-muted-foreground">Prevenzione</span>
                    <span className="text-xs px-3 py-1 bg-muted rounded-full text-muted-foreground">Quando vedere il medico</span>
                  </div>
                </div>
              )}
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {sendMessageMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-card border border-card-border rounded-2xl p-4 max-w-[85%] shadow-sm">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <div className="bg-primary/10 rounded-full p-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-medium">Sto elaborando la risposta...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="border-t bg-background p-4">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
              <div className="flex gap-2">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Descrivi i tuoi sintomi o fai una domanda..."
                  className="resize-none min-h-[60px] max-h-[200px]"
                  rows={2}
                  data-testid="input-chat-message"
                  disabled={sendMessageMutation.isPending}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim() || sendMessageMutation.isPending}
                  className="h-[60px] w-[60px] flex-shrink-0"
                  data-testid="button-send-message"
                >
                  <Send className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">Invia messaggio</span>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Premi Invio per inviare, Shift+Invio per andare a capo
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
