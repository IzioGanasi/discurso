'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { VersionCard } from '@/components/VersionCard';
import { AppHeader } from '@/components/AppHeader';
import type { Speech } from '@/lib/firebase-data';
import { getSpeechById } from '@/lib/firebase-data';
import { ArrowLeft, FilePlus, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SpeechVersionsPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const speechId = params.speechId as string;
  
  const [speech, setSpeech] = useState<Speech | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (speechId) {
      const fetchSpeech = async () => {
        setIsLoading(true);
        const data = await getSpeechById(speechId);
        if (data) {
          setSpeech(data);
        } else {
          toast({ variant: 'destructive', title: "Discurso não encontrado" });
          router.push('/');
        }
        setIsLoading(false);
      }
      fetchSpeech();
    }
  }, [speechId, router, toast]);
  
  const handleNewVersion = () => {
    toast({
        title: "Função em desenvolvimento",
        description: "Em breve você poderá adicionar novas versões a um discurso existente.",
    })
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!speech) {
     return (
        <div className="flex min-h-screen w-full flex-col">
            <AppHeader />
            <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <h2 className="text-2xl font-bold font-headline">Discurso não encontrado</h2>
                <p className="text-muted-foreground mt-2">O discurso que você está procurando não existe ou foi removido.</p>
                <Button asChild className="mt-6">
                    <Link href="/">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Voltar para o Início
                    </Link>
                </Button>
            </main>
        </div>
     )
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mb-8">
            <Button variant="ghost" asChild className="mb-4">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Meus Discursos
              </Link>
            </Button>
            <div className="flex items-center justify-between">
                <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground line-clamp-2">
                    {speech.theme}
                </h1>
                <Button onClick={handleNewVersion}>
                    <FilePlus className="mr-2 h-4 w-4" />
                    Nova Versão
                </Button>
            </div>
        </div>

        {speech.versions.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {speech.versions
                .slice() // Create a shallow copy to avoid mutating original data
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((version) => (
                    <VersionCard key={version.id} speechId={speech.id} version={version} />
             ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
            <div className="mb-4 text-6xl text-muted-foreground">📜</div>
            <h3 className="font-headline text-xl font-semibold text-foreground">
              Nenhuma versão preparada
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Adicione uma nova versão para começar a trabalhar neste discurso.
            </p>
            <Button onClick={handleNewVersion} className="mt-6">
              <FilePlus className="mr-2 h-4 w-4" />
              Adicionar Nova Versão
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
