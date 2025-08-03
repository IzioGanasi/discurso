'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';

import { AppHeader } from '@/components/AppHeader';
import { SpeechEditor } from '@/components/SpeechEditor';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { getSpeechById } from '@/lib/firebase-data';
import type { Speech } from '@/lib/firebase-data';
import { useToast } from '@/hooks/use-toast';

export default function EditVersionPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const speechId = params.speechId as string;
  const versionId = params.versionId as string;

  const [speech, setSpeech] = useState<Speech | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (speechId && versionId) {
      const fetchSpeech = async () => {
        setIsLoading(true);
        const data = await getSpeechById(speechId);
        if (data) {
          const versionExists = data.versions.some(v => v.id === versionId);
          if (versionExists) {
            setSpeech(data);
          } else {
             toast({ variant: 'destructive', title: "Versão não encontrada"});
             router.push(`/speeches/${speechId}`);
          }
        } else {
          toast({ variant: 'destructive', title: "Discurso não encontrado"});
          router.push('/');
        }
        setIsLoading(false);
      }
      fetchSpeech();
    }
  }, [speechId, versionId, router, toast]);

  const version = speech?.versions.find(v => v.id === versionId);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!speech || !version) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <AppHeader />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <h2 className="text-2xl font-bold font-headline">Versão não encontrada</h2>
            <p className="text-muted-foreground mt-2">A versão que você está procurando não existe ou foi removida.</p>
            <Button asChild className="mt-6">
                <Link href={speechId ? `/speeches/${speechId}` : '/'}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar
                </Link>
            </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto mb-8 max-w-7xl">
            <Button variant="ghost" asChild className="mb-4">
              <Link href={`/speeches/${speechId}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para as Versões
              </Link>
            </Button>
            <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground line-clamp-2">
                {speech.theme}
                <span className="ml-2 font-normal text-muted-foreground">/ Versão {version.versionNumber}</span>
            </h1>
        </div>
        <SpeechEditor speechId={speechId} versionId={versionId} />
      </main>
    </div>
  );
}
