import { useState, useRef, useEffect, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Send, Loader2, MessageCircle, Stethoscope, Paperclip, X, FileText, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "./chat-message";
import { EmergencyAlert } from "./emergency-alert";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage as ChatMessageType, SendMessageResponse } from "@shared/schema";

interface WelcomeResponse {
  message: ChatMessageType;
  isEmergency: boolean;
  alreadySent?: boolean;
}

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
  type: "image" | "pdf";
}

const ACCEPTED_FILE_TYPES = [
  "image/jpeg",
  "image/png", 
  "image/gif",
  "image/webp",
  "application/pdf"
];

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

interface ChatInterfaceProps {
  sessionId: string;
}

export function ChatInterface({ sessionId }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const [showEmergency, setShowEmergency] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingWelcome, setIsLoadingWelcome] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Fetch welcome message on mount
  useEffect(() => {
    const fetchWelcome = async () => {
      try {
        const response = await apiRequest(
          "POST",
          `/api/chat/session/${sessionId}/welcome`,
          {}
        );
        const data: WelcomeResponse = await response.json();
        
        if (data.message) {
          setMessages([data.message]);
          if (data.isEmergency) {
            setShowEmergency(true);
          }
        }
      } catch (error) {
        console.error("Error fetching welcome message:", error);
        // Don't show error toast - just let user start chatting
      } finally {
        setIsLoadingWelcome(false);
      }
    };

    fetchWelcome();
  }, [sessionId]);

  const processFiles = useCallback((fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    const newFiles: UploadedFile[] = [];
    
    for (const file of files) {
      if (uploadedFiles.length + newFiles.length >= 5) break;
      
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        toast({
          title: "Tipo file non supportato",
          description: "Sono accettati solo immagini e PDF",
          variant: "destructive",
        });
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast({
          title: "File troppo grande",
          description: "Dimensione massima 25MB",
          variant: "destructive",
        });
        continue;
      }
      
      const isImage = file.type.startsWith("image/");
      newFiles.push({
        id: crypto.randomUUID(),
        file,
        preview: isImage ? URL.createObjectURL(file) : "",
        type: isImage ? "image" : "pdf",
      });
    }

    if (newFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  }, [uploadedFiles.length, toast]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    processFiles(files);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove && fileToRemove.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const uploadFilesToSession = async (files: File[]) => {
    if (files.length === 0) return;
    
    const formData = new FormData();
    files.forEach(file => {
      formData.append("images", file);
    });

    try {
      const response = await fetch(`/api/chat/session/${sessionId}/images`, {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Errore nel caricamento dei file");
      }
    } catch (error) {
      console.error("Error uploading files:", error);
      toast({
        title: "Avviso",
        description: "Alcuni file non sono stati caricati.",
        variant: "destructive",
      });
    }
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent double submission
    if (isSubmitting || sendMessageMutation.isPending) return;
    if (!input.trim() && uploadedFiles.length === 0) return;
    
    setIsSubmitting(true);

    try {
      // Capture current files before clearing state
      const filesToUpload = [...uploadedFiles];
      const currentInput = input.trim();
      
      // Clear input immediately to prevent double submit
      setInput("");
      setUploadedFiles([]);
      
      // Upload files first if any
      if (filesToUpload.length > 0) {
        await uploadFilesToSession(filesToUpload.map(f => f.file));
        // Clean up previews
        filesToUpload.forEach(f => {
          if (f.preview) URL.revokeObjectURL(f.preview);
        });
      }

      const messageContent = currentInput || "Ho allegato dei file per la valutazione.";
      const userMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "user",
        content: messageContent + (filesToUpload.length > 0 ? ` [${filesToUpload.length} file allegati]` : ""),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      sendMessageMutation.mutate(messageContent);
    } finally {
      setIsSubmitting(false);
    }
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
              {messages.length === 0 && isLoadingWelcome && (
                <div className="text-center py-16 space-y-6" data-testid="loading-welcome">
                  <div className="flex justify-center mb-4">
                    <div className="relative">
                      <div className="bg-primary/10 rounded-full p-8">
                        <Loader2 className="h-12 w-12 text-primary animate-spin" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold text-foreground">Sto preparando la tua consulenza...</h3>
                    <p className="text-muted-foreground leading-relaxed max-w-md mx-auto">
                      Analizzo i dati e le immagini che hai caricato.
                    </p>
                  </div>
                </div>
              )}
              {messages.length === 0 && !isLoadingWelcome && (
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
              {uploadedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {uploadedFiles.map((file) => (
                    <div
                      key={file.id}
                      className="relative group flex items-center gap-2 px-3 py-2 bg-muted rounded-lg border"
                    >
                      {file.type === "image" ? (
                        <img
                          src={file.preview}
                          alt={file.file.name}
                          className="w-8 h-8 object-cover rounded"
                        />
                      ) : (
                        <FileText className="w-8 h-8 text-destructive" />
                      )}
                      <span className="text-sm max-w-[120px] truncate">{file.file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(file.id)}
                        className="ml-1 p-1 rounded-full hover:bg-destructive/20 transition-colors"
                        data-testid={`button-remove-chat-file-${file.id}`}
                      >
                        <X className="h-3 w-3 text-destructive" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  id="chat-file-upload"
                  data-testid="input-chat-file-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting || sendMessageMutation.isPending || uploadedFiles.length >= 5}
                  className="h-[60px] w-[60px] flex-shrink-0"
                  data-testid="button-attach-file"
                >
                  <Paperclip className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">Allega file</span>
                </Button>
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Descrivi i tuoi sintomi o fai una domanda..."
                  className="resize-none min-h-[60px] max-h-[200px]"
                  rows={2}
                  data-testid="input-chat-message"
                  disabled={isSubmitting || sendMessageMutation.isPending}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={(!input.trim() && uploadedFiles.length === 0) || isSubmitting || sendMessageMutation.isPending}
                  className="h-[60px] w-[60px] flex-shrink-0"
                  data-testid="button-send-message"
                >
                  <Send className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">Invia messaggio</span>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Premi Invio per inviare, Shift+Invio per andare a capo • Puoi allegare immagini o PDF
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
