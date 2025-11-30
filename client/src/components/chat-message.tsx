import { Info, AlertTriangle, CheckCircle2, HelpCircle, FileText, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ChatMessage as ChatMessageType } from "@shared/schema";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end" data-testid={`message-user-${message.id}`}>
        <div className="bg-primary text-primary-foreground rounded-2xl px-4 py-3 max-w-[85%]">
          <p className="text-base leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  const sections = parseAIResponse(message.content);

  return (
    <div className="flex justify-start" data-testid={`message-assistant-${message.id}`}>
      <Card className="max-w-[95%] overflow-visible">
        <div className="p-1">
          <div className="bg-muted/30 px-3 py-2 text-xs text-muted-foreground border-b">
            Risposta informativa - non diagnostica
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {sections.map((section, index) => (
            <ResponseSection key={index} section={section} />
          ))}
        </div>

        <div className="border-t bg-muted/20 p-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold">Disclaimer:</span> Questo è un assistente sanitario AI. 
            Il consulto è informativo e non ha valore medico. Per valutazioni cliniche rivolgiti a un medico. 
            In emergenza chiama il numero di emergenza locale.
          </p>
        </div>
      </Card>
    </div>
  );
}

interface Section {
  type: "sintesi" | "limiti" | "spiegazioni" | "azioni" | "red_flags" | "domande" | "other";
  title: string;
  content: string;
}

function parseAIResponse(content: string): Section[] {
  const sections: Section[] = [];
  const lines = content.split("\n");
  let currentSection: Section | null = null;
  let currentContent: string[] = [];

  const sectionMap: Record<string, Section["type"]> = {
    sintesi: "sintesi",
    "cosa posso": "limiti",
    "cosa non posso": "limiti",
    "possibili spiegazioni": "spiegazioni",
    "cosa fare": "azioni",
    "red flags": "red_flags",
    "bandiere rosse": "red_flags",
    "domande": "domande",
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let foundSection = false;
    for (const [key, type] of Object.entries(sectionMap)) {
      if (trimmed.toLowerCase().includes(key)) {
        if (currentSection) {
          currentSection.content = currentContent.join("\n").trim();
          sections.push(currentSection);
        }
        currentSection = {
          type,
          title: trimmed.replace(/^[•\-\*]\s*/, "").replace(/^#+\s*/, "").replace(/:$/, ""),
          content: "",
        };
        currentContent = [];
        foundSection = true;
        break;
      }
    }

    if (!foundSection) {
      currentContent.push(trimmed);
    }
  }

  if (currentSection) {
    currentSection.content = currentContent.join("\n").trim();
    sections.push(currentSection);
  }

  if (sections.length === 0) {
    sections.push({
      type: "other",
      title: "Risposta",
      content: content.trim(),
    });
  }

  return sections;
}

function ResponseSection({ section }: { section: Section }) {
  const icons = {
    sintesi: <FileText className="h-5 w-5 text-primary" aria-hidden="true" />,
    limiti: <Info className="h-5 w-5 text-primary" aria-hidden="true" />,
    spiegazioni: <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />,
    azioni: <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />,
    red_flags: <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />,
    domande: <HelpCircle className="h-5 w-5 text-primary" aria-hidden="true" />,
    other: <AlertCircle className="h-5 w-5 text-primary" aria-hidden="true" />,
  };

  const bgColors = {
    sintesi: "bg-primary/5",
    limiti: "bg-muted/50",
    spiegazioni: "bg-background",
    azioni: "bg-success/5",
    red_flags: "bg-destructive/10 border border-destructive/20",
    domande: "bg-primary/5",
    other: "bg-background",
  };

  return (
    <div className={`rounded-md p-4 ${bgColors[section.type]}`}>
      <div className="flex items-start gap-3 mb-3">
        {icons[section.type]}
        <h3 className="font-semibold text-base leading-tight flex-1">{section.title}</h3>
      </div>
      <div className="ml-8">
        <p className="text-base leading-relaxed whitespace-pre-wrap text-foreground">
          {section.content}
        </p>
      </div>
    </div>
  );
}
