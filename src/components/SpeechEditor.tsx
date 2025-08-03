'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { refineSpeechDraft } from '@/ai/flows/refine-speech-draft';
import type { Speech, SpeechVersion } from '@/lib/firebase-data';
import { getSpeechById, updateSpeechVersion, deleteSpeechVersion } from '@/lib/firebase-data';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, Save, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface SpeechEditorProps {
  speechId: string;
  versionId: string;
}

export function SpeechEditor({ speechId, versionId }: SpeechEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [speech, setSpeech] = useState<Speech | null>(null);
  const [version, setVersion] = useState<SpeechVersion | null>(null);
  const [draft, setDraft] = useState('');
  const [guidance, setGuidance] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchSpeechData = async () => {
      const speechData = await getSpeechById(speechId);
      if (speechData) {
        const versionData = speechData.versions.find((v) => v.id === versionId);
        if (versionData) {
          setSpeech(speechData);
          setVersion(versionData);
          setDraft(versionData.draft);
        } else {
          router.push(`/speeches/${speechId}`);
        }
      } else {
        router.push('/');
      }
    };
    fetchSpeechData();
  }, [speechId, versionId, router]);

  const handleRefine = async () => {
    if (!draft || !guidance || !version?.pdfDataUri) {
        toast({
            variant: 'destructive',
            title: 'Faltam informações',
            description: 'Por favor, forneça o rascunho, as orientações e certifique-se de que o PDF original está associado.',
        });
        return;
    }
    
    setIsRefining(true);
    try {
        const result = await refineSpeechDraft({
            speechDraft: draft,
            guidance: guidance,
            pdfDataUri: version.pdfDataUri,
        });
        setDraft(result.refinedSpeechDraft);
        toast({
            title: 'Rascunho Refinado!',
            description: 'A IA aplicou suas orientações ao discurso.',
        });
    } catch (error) {
        console.error(error);
        toast({
            variant: 'destructive',
            title: 'Erro ao refinar',
            description: 'Não foi possível refinar o discurso. Tente novamente.',
        });
    } finally {
        setIsRefining(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSpeechVersion(speechId, versionId, { draft });
      toast({
          title: 'Salvo com sucesso!',
          description: 'Suas alterações foram salvas no banco de dados.',
      });
    } catch (error) {
      console.error('Save error:', error);
       toast({
            variant: 'destructive',
            title: 'Erro ao salvar',
            description: 'Não foi possível salvar as alterações.',
        });
    } finally {
        setIsSaving(false);
    }
  };
  
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
        await deleteSpeechVersion(speechId, versionId);
        toast({
          title: "Versão excluída",
          description: "Esta versão do discurso foi removida.",
        });
        router.push(`/speeches/${speechId}`);
        router.refresh(); // Refresh the page to show the speech is gone if it was the last version
    } catch (error) {
        console.error('Delete error:', error);
        toast({
            variant: 'destructive',
            title: 'Erro ao excluir',
            description: 'Não foi possível excluir a versão.',
        });
        setIsDeleting(false);
    }
  };

  if (!speech || !version) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-7xl mx-auto">
        <div className="lg:col-span-2 space-y-4">
            <h2 className="font-headline text-2xl font-bold">Editor de Discurso</h2>
            <Textarea 
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Seu discurso aparecerá aqui..."
                className="min-h-[60vh] text-base leading-relaxed p-6 rounded-lg shadow-sm"
            />
        </div>

        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Refinar com IA</CardTitle>
                    <CardDescription>Dê instruções para a IA melhorar seu rascunho.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="guidance">Instruções para Refinamento</Label>
                        <Textarea 
                            id="guidance"
                            value={guidance}
                            onChange={(e) => setGuidance(e.target.value)}
                            placeholder="Ex: Torne a introdução mais cativante."
                            className="resize-none h-32"
                        />
                    </div>
                    <Button onClick={handleRefine} disabled={isRefining || isSaving || isDeleting} className="w-full">
                        {isRefining ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Refinar Rascunho
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Ações</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                     <Button onClick={handleSave} disabled={isRefining || isSaving || isDeleting} className="w-full">
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Salvar Alterações
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full" disabled={isRefining || isSaving || isDeleting}>
                           {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                           Excluir Versão
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente esta versão do discurso. Se for a última versão, o discurso inteiro será removido.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
