import { useState, useEffect, useCallback } from "react";
import { Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface SessionTimerProps {
  sessionId: string;
  expiresAt: Date;
  onSessionExpired: () => void;
}

export function SessionTimer({ sessionId, expiresAt, onSessionExpired }: SessionTimerProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [showWarning, setShowWarning] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const calculateTimeLeft = useCallback(() => {
    const now = new Date().getTime();
    const expiry = new Date(expiresAt).getTime();
    return Math.max(0, Math.floor((expiry - now) / 1000));
  }, [expiresAt]);

  const deleteSessionOnServer = useCallback(async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await apiRequest("DELETE", `/api/chat/session/${sessionId}`);
      console.log("Session deleted from server - all data purged");
    } catch (error) {
      console.error("Error deleting session:", error);
    }
  }, [sessionId, isDeleting]);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());

    const interval = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);

      if (remaining <= 60 && remaining > 0 && !showWarning && !showExpired) {
        setShowWarning(true);
      }

      if (remaining <= 0 && !showExpired) {
        setShowExpired(true);
        setShowWarning(false);
        deleteSessionOnServer();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [calculateTimeLeft, showWarning, showExpired, deleteSessionOnServer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getTimerColor = () => {
    if (timeLeft <= 60) return "text-destructive";
    if (timeLeft <= 180) return "text-warning";
    return "text-muted-foreground";
  };

  const handleExpiredClose = () => {
    setShowExpired(false);
    onSessionExpired();
  };

  return (
    <>
      <div 
        className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono ${getTimerColor()}`}
        data-testid="session-timer"
      >
        <Clock className="h-3.5 w-3.5" />
        <span>{formatTime(timeLeft)}</span>
      </div>

      <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5" />
              Sessione in Scadenza
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              La tua sessione scadrà tra <strong className="text-foreground">{formatTime(timeLeft)}</strong>.
              <br /><br />
              Al termine, tutti i tuoi dati verranno automaticamente cancellati dal sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowWarning(false)}>
              Ho capito, continua
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showExpired}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Clock className="h-5 w-5" />
              Sessione Terminata
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              La tua sessione di 15 minuti è terminata.
              <br /><br />
              <strong>Tutti i tuoi dati sono stati cancellati dal sistema</strong> come da nostra politica sulla privacy.
              <br /><br />
              Puoi iniziare una nuova consultazione in qualsiasi momento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button onClick={handleExpiredClose} data-testid="button-new-session">
              Inizia Nuova Sessione
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
