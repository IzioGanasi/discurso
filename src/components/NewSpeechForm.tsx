'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateSpeechDraft } from '@/ai/flows/generate-speech-draft';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { FileUp, Loader2, Sparkles, Save } from 'lucide-react';
import { addSpeech } from '@/lib/firebase-data';

const formSchema = z.object({
  theme: z.string().min(5, { message: 'O tema deve ter pelo menos 5 caracteres.' }),
  pdf: z.any().refine((files) => files?.length > 0, 'O arquivo PDF é obrigatório.'),
  additionalInstructions: z.string().optional(),
});

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export function NewSpeechForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState('');
  const [pdfDataUri, setPdfDataUri] = useState('');
  const [fileName, setFileName] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      theme: '',
      additionalInstructions: '',
    },
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({
          variant: 'destructive',
          title: 'Arquivo inválido',
          description: 'Por favor, selecione um arquivo PDF.',
        });
        form.resetField('pdf');
        setFileName('');
        setPdfDataUri('');
        return;
      }
      form.setValue('pdf', event.target.files);
      setFileName(file.name);
      const dataUri = await fileToBase64(file);
      setPdfDataUri(dataUri);
    }
  };

  const onGenerate = async (values: z.infer<typeof formSchema>) => {
    setIsGenerating(true);
    setGeneratedDraft('');

    try {
      if (!pdfDataUri) {
        throw new Error('PDF data URI não está disponível.');
      }
      
      const result = await generateSpeechDraft({
        pdfDataUri: pdfDataUri,
        additionalInstructions: values.additionalInstructions || '',
      });
      
      setGeneratedDraft(result.speechDraft);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Erro ao gerar discurso',
        description: 'Não foi possível se comunicar com a IA. Tente novamente.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const onSave = async () => {
    setIsSaving(true);
    const theme = form.getValues('theme');
    if (!theme || !generatedDraft || !pdfDataUri) {
        toast({
            variant: 'destructive',
            title: 'Faltam dados para salvar',
            description: 'Tema, rascunho e PDF são necessários.',
        });
        setIsSaving(false);
        return;
    }

    try {
        const newSpeechId = await addSpeech({
            theme,
            initialDraft: generatedDraft,
            pdfDataUri
        });

        toast({
            title: 'Discurso Salvo!',
            description: 'Seu novo discurso foi salvo com sucesso.',
        });
        router.push(`/speeches/${newSpeechId}`);
    } catch (error) {
        console.error("Error saving speech:", error);
        toast({
            variant: 'destructive',
            title: 'Erro ao salvar',
            description: 'Não foi possível salvar o discurso no banco de dados.',
        });
        setIsSaving(false);
    }
  };
  
  const isLoading = isGenerating || isSaving;

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Gerar Novo Discurso</CardTitle>
        <CardDescription>
          Forneça um esboço em PDF e as instruções para a IA criar seu discurso.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onGenerate)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="theme"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tema do Discurso</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: A importância do amor fraternal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pdf"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Esboço em PDF</FormLabel>
                  <FormControl>
                    <div className="relative">
                       <Input id="pdf-upload" type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
                       <label htmlFor="pdf-upload" className="cursor-pointer">
                         <Button type="button" variant="outline" asChild>
                           <span>
                             <FileUp className="mr-2 h-4 w-4" />
                             Carregar PDF
                           </span>
                         </Button>
                       </label>
                      {fileName && <span className="ml-4 text-sm text-muted-foreground">{fileName}</span>}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="additionalInstructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instruções Adicionais (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ex: Use uma linguagem mais simples e direta."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isGenerating && (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 font-semibold text-foreground">A IA está preparando seu discurso...</p>
                  <p className="text-sm text-muted-foreground">Isso pode levar alguns instantes.</p>
              </div>
            )}
            
            {generatedDraft && !isGenerating && (
                 <div className="space-y-2">
                    <Label className="text-lg font-semibold font-headline">Rascunho Gerado</Label>
                    <Textarea 
                        value={generatedDraft}
                        onChange={(e) => setGeneratedDraft(e.target.value)}
                        className="min-h-[300px] text-base leading-relaxed"
                    />
                </div>
            )}

          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            {!generatedDraft ? (
                 <Button type="submit" disabled={isLoading}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Gerar Rascunho
                </Button>
            ) : (
                <>
                <Button type="submit" variant="outline" disabled={isLoading}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Gerar Novamente
                </Button>
                <Button type="button" onClick={onSave} disabled={isLoading}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Salvar Discurso
                </Button>
                </>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
