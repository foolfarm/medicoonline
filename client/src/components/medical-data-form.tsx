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
import { ClipboardList, Globe } from "lucide-react";
import { AVAILABLE_COUNTRIES } from "@shared/emergency-numbers";
import type { MedicalData } from "@shared/schema";

const formSchema = z.object({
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
  countryCode: z.string().default("IT"),
});

interface MedicalDataFormProps {
  onSubmit: (data: MedicalData, countryCode: string) => void;
}

export function MedicalDataForm({ onSubmit }: MedicalDataFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      age: undefined,
      sex: undefined,
      pregnancy: "no",
      chronicConditions: "",
      medications: "",
      allergies: "",
      symptomDuration: "",
      countryCode: "IT",
    },
  });

  const selectedSex = form.watch("sex");

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-md mx-auto space-y-6">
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

        <Card>
          <CardHeader>
            <CardTitle>Informazioni di base</CardTitle>
            <CardDescription>
              Questi dati aiutano a fornire informazioni più accurate e sicure.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => {
              const { countryCode, ...medicalData } = data;
              onSubmit(medicalData as MedicalData, countryCode);
            })}>
              <CardContent className="space-y-6">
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
                          className="space-y-3"
                        >
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="male" id="male" data-testid="radio-sex-male" />
                            <label htmlFor="male" className="cursor-pointer flex-1">Maschio</label>
                          </div>
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="female" id="female" data-testid="radio-sex-female" />
                            <label htmlFor="female" className="cursor-pointer flex-1">Femmina</label>
                          </div>
                          <div className="flex items-center space-x-3">
                            <RadioGroupItem value="other" id="other" data-testid="radio-sex-other" />
                            <label htmlFor="other" className="cursor-pointer flex-1">Altro</label>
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
                            className="space-y-3"
                          >
                            <div className="flex items-center space-x-3">
                              <RadioGroupItem value="no" id="preg-no" data-testid="radio-pregnancy-no" />
                              <label htmlFor="preg-no" className="cursor-pointer flex-1">No</label>
                            </div>
                            <div className="flex items-center space-x-3">
                              <RadioGroupItem value="yes" id="preg-yes" data-testid="radio-pregnancy-yes" />
                              <label htmlFor="preg-yes" className="cursor-pointer flex-1">Sì</label>
                            </div>
                            <div className="flex items-center space-x-3">
                              <RadioGroupItem value="possible" id="preg-possible" data-testid="radio-pregnancy-possible" />
                              <label htmlFor="preg-possible" className="cursor-pointer flex-1">Possibile</label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="symptomDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Durata dei sintomi</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Es. 3 giorni, 2 settimane"
                          className="h-12"
                          data-testid="input-symptom-duration"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>Da quanto tempo hai questi sintomi?</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                          rows={3}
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
                          rows={3}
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
                          rows={3}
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
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
