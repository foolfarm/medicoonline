import { useState, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, Globe, Upload, X, Image, AlertCircle, Trash2, FileText } from "lucide-react";
import { AVAILABLE_COUNTRIES } from "@shared/emergency-numbers";
import type { MedicalData } from "@shared/schema";

const formSchema = z.object({
  nickname: z.string().min(2, "Nickname troppo corto").max(30, "Nickname troppo lungo"),
  email: z.string().email("Inserisci un'email valida"),
  phone: z.string().min(8, "Numero di telefono non valido").max(20, "Numero troppo lungo"),
  age: z.coerce.number().min(16, "Età minima 16 anni").max(120, "Età non valida"),
  sex: z.enum(["male", "female", "other"], {
    required_error: "Seleziona un'opzione",
  }),
  pregnancy: z.enum(["no", "yes", "possible"], {
    required_error: "Seleziona un'opzione",
  }),
  chronicConditions: z.string().optional(),
  medications: z.string().optional(),
  allergies: z.string().optional(),
  symptomDuration: z.string().optional(),
  symptomDescription: z.string().min(10, "Descrivi i tuoi sintomi in almeno 10 caratteri per ricevere un orientamento accurato"),
  suspectedCondition: z.string().optional(),
  countryCode: z.string().default("IT"),
});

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

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface MedicalDataFormProps {
  onSubmit: (data: MedicalData, countryCode: string, images: File[]) => void;
}

export function MedicalDataForm({ onSubmit }: MedicalDataFormProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nickname: "",
      email: "",
      phone: "",
      age: undefined,
      sex: undefined,
      pregnancy: "no",
      chronicConditions: "",
      medications: "",
      allergies: "",
      symptomDuration: "",
      symptomDescription: "",
      suspectedCondition: "",
      countryCode: "IT",
    },
  });

  const selectedSex = form.watch("sex");

  const processFiles = useCallback((fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    const newFiles: UploadedFile[] = [];
    
    for (const file of files) {
      if (uploadedFiles.length + newFiles.length >= 5) break;
      
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) continue;
      if (file.size > MAX_FILE_SIZE) continue;
      
      const isImage = file.type.startsWith("image/");
      const isPdf = file.type === "application/pdf";
      
      if (isImage || isPdf) {
        newFiles.push({
          id: crypto.randomUUID(),
          file,
          preview: isImage ? URL.createObjectURL(file) : "",
          type: isPdf ? "pdf" : "image",
        });
      }
    }

    if (newFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  }, [uploadedFiles.length]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    processFiles(files);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  }, [processFiles]);

  const removeFile = (id: string) => {
    setUploadedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove && fileToRemove.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const handleFormSubmit = (data: z.infer<typeof formSchema>) => {
    const { countryCode, ...medicalData } = data;
    const files = uploadedFiles.map(f => f.file);
    onSubmit(medicalData as MedicalData, countryCode, files);
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <ClipboardList className="h-12 w-12 text-primary" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-form-title">
            Dati medici essenziali
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Raccogliamo solo le informazioni necessarie per orientarti al meglio.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informazioni di base</CardTitle>
                <CardDescription>
                  Questi dati aiutano a fornire informazioni più accurate e sicure.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="nickname"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nickname *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Come vuoi essere chiamato/a? Es. Marco, Giulia..."
                          className="h-12"
                          data-testid="input-nickname"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Un nome o pseudonimo per la sessione.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="esempio@email.com"
                            className="h-12"
                            data-testid="input-email"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Per verificare il limite consulti
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefono *</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder="+39 333 1234567"
                            className="h-12"
                            data-testid="input-phone"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Per verificare il limite consulti
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border">
                  <AlertCircle className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    <strong>Limite consulti:</strong> Puoi effettuare massimo 3 consulti in 30 giorni con lo stesso email/telefono. 
                    I dati di contatto sono usati solo per questo limite e vengono cancellati dopo 30 giorni.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Età *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Es. 35"
                            className="h-12"
                            data-testid="input-age"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>Età minima: 16 anni</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="countryCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Paese *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12" data-testid="select-country">
                              <SelectValue placeholder="Seleziona paese" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {AVAILABLE_COUNTRIES.map((country) => (
                              <SelectItem 
                                key={country.countryCode} 
                                value={country.countryCode}
                                data-testid={`select-country-${country.countryCode}`}
                              >
                                <div className="flex items-center gap-2">
                                  <Globe className="h-4 w-4" aria-hidden="true" />
                                  <span>{country.countryName} ({country.emergencyNumber})</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>Per mostrarti il numero emergenza corretto</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="sex"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sesso alla nascita *</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex flex-wrap gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="male" id="male" data-testid="radio-sex-male" />
                            <label htmlFor="male" className="cursor-pointer">Maschio</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="female" id="female" data-testid="radio-sex-female" />
                            <label htmlFor="female" className="cursor-pointer">Femmina</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="other" id="other" data-testid="radio-sex-other" />
                            <label htmlFor="other" className="cursor-pointer">Altro</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {(selectedSex === "female" || selectedSex === "other") && (
                  <FormField
                    control={form.control}
                    name="pregnancy"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gravidanza *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex flex-wrap gap-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="no" id="preg-no" data-testid="radio-pregnancy-no" />
                              <label htmlFor="preg-no" className="cursor-pointer">No</label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="yes" id="preg-yes" data-testid="radio-pregnancy-yes" />
                              <label htmlFor="preg-yes" className="cursor-pointer">Sì</label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="possible" id="preg-possible" data-testid="radio-pregnancy-possible" />
                              <label htmlFor="preg-possible" className="cursor-pointer">Possibile</label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </CardContent>
            </Card>

            <Card className="border-primary/30 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <AlertCircle className="h-5 w-5" />
                  Cosa vuoi chiederci oggi?
                </CardTitle>
                <CardDescription className="text-base">
                  Raccontaci i tuoi sintomi o cosa ti preoccupa. L'assistente AI ti fornirà un orientamento basato su quello che scrivi qui.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="symptomDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Racconta cosa senti o quali sintomi hai *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={`Descrivi liberamente cosa stai provando. Ad esempio:

• Dove senti il fastidio o il dolore?
• Come si manifesta? (bruciore, fitte, pressione, prurito...)
• Quanto è intenso da 1 a 10?
• È iniziato improvvisamente o gradualmente?
• C'è qualcosa che lo peggiora o lo migliora?
• Hai altri sintomi associati? (febbre, nausea, stanchezza...)`}
                          className="min-h-[180px] resize-none text-base"
                          data-testid="input-symptom-description"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Scrivi liberamente tutto quello che vuoi condividere. Più dettagli fornisci, più accurato sarà l'orientamento.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="symptomDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Da quanto tempo hai questi sintomi?</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Es. 3 giorni, 2 settimane, da stamattina"
                          className="h-12"
                          data-testid="input-symptom-duration"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="suspectedCondition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cosa pensi possa essere? (opzionale)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Es. Potrebbe essere un'allergia, ho paura sia..."
                          className="h-12"
                          data-testid="input-suspected-condition"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Se hai un sospetto, condividilo per avere un orientamento mirato
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-3">
                  <FormLabel>Allega file (opzionale)</FormLabel>
                  <div 
                    className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
                      isDragging 
                        ? "border-primary bg-primary/10" 
                        : "border-border hover:border-primary/50 bg-muted/30"
                    }`}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    data-testid="dropzone-files"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      data-testid="input-file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <div className="flex flex-col items-center gap-3">
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                          isDragging ? "bg-primary/20" : "bg-primary/10"
                        }`}>
                          <Upload className={`h-6 w-6 ${isDragging ? "text-primary animate-bounce" : "text-primary"}`} />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {isDragging ? "Rilascia i file qui" : "Trascina o clicca per caricare"}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Immagini (JPEG, PNG, GIF, WebP) o PDF • Max 10MB • Max 5 file
                          </p>
                        </div>
                        {uploadedFiles.length < 5 && !isDragging && (
                          <Button type="button" variant="outline" size="sm" className="mt-2">
                            <Upload className="h-4 w-4 mr-2" />
                            Seleziona file
                          </Button>
                        )}
                      </div>
                    </label>
                  </div>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          File caricati ({uploadedFiles.length}/5)
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            uploadedFiles.forEach(f => {
                              if (f.preview) URL.revokeObjectURL(f.preview);
                            });
                            setUploadedFiles([]);
                          }}
                          className="text-destructive hover:text-destructive"
                          data-testid="button-remove-all-files"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Rimuovi tutti
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {uploadedFiles.map((file) => (
                          <div
                            key={file.id}
                            className="relative group rounded-lg overflow-hidden border bg-muted"
                          >
                            {file.type === "image" ? (
                              <img
                                src={file.preview}
                                alt={file.file.name}
                                className="w-full h-24 object-cover"
                              />
                            ) : (
                              <div className="w-full h-24 flex items-center justify-center bg-destructive/10">
                                <FileText className="h-10 w-10 text-destructive" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                onClick={() => removeFile(file.id)}
                                data-testid={`button-remove-file-${file.id}`}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
                              <p className="text-xs text-white truncate">{file.file.name}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 border border-warning/20">
                    <AlertCircle className="h-4 w-4 text-warning flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-warning">Privacy garantita:</strong> I file verranno 
                      automaticamente eliminati al termine della sessione di 15 minuti insieme a tutti gli altri dati.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informazioni mediche aggiuntive</CardTitle>
                <CardDescription>
                  Queste informazioni ci aiutano a fornirti orientamenti più sicuri.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="chronicConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condizioni croniche</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Es. Diabete, ipertensione, asma..."
                          className="resize-none"
                          rows={2}
                          data-testid="input-chronic-conditions"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>Malattie croniche o condizioni preesistenti</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="medications"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Farmaci attuali</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Es. Aspirina 100mg, Eutirox..."
                          className="resize-none"
                          rows={2}
                          data-testid="input-medications"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>Farmaci che assumi regolarmente</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="allergies"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Allergie note</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Es. Penicillina, polline, lattice..."
                          className="resize-none"
                          rows={2}
                          data-testid="input-allergies"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>Allergie a farmaci, alimenti o altre sostanze</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold"
                  data-testid="button-submit-medical-data"
                >
                  Continua alla chat
                </Button>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>
    </div>
  );
}
