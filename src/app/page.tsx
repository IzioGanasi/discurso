'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SpeechCard } from '@/components/SpeechCard';
import type { Speech } from '@/lib/mock-data';
import { getAllSpeeches } from '@/lib/mock-data';
import { FilePlus } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';

export default function Home() {
  const [speeches, setSpeeches] = useState<Speech[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Simulate fetching data and avoid hydration mismatch
    const storedSpeeches = localStorage.getItem('eloquence-ai-speeches');
    if (storedSpeeches) {
      setSpeeches(JSON.parse(storedSpeeches));
    } else {
      setSpeeches(getAllSpeeches());
    }
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('eloquence-ai-speeches', JSON.stringify(speeches));
    }
  }, [speeches, isMounted]);

  if (!isMounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">
            Meus Discursos
          </h1>
          <Button asChild>
            <Link href="/speeches/new">
              <FilePlus className="mr-2 h-4 w-4" />
              Novo Discurso
            </Link>
          </Button>
        </div>

        {speeches.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {speeches.map((speech) => (
              <SpeechCard key={speech.id} speech={speech} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
            <div className="mb-4 text-6xl text-muted-foreground">🎤</div>
            <h3 className="font-headline text-xl font-semibold text-foreground">
              Nenhum discurso encontrado
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Comece a criar seu primeiro discurso clicando em &quot;Novo Discurso&quot;.
            </p>
            <Button asChild className="mt-6">
              <Link href="/speeches/new">
                <FilePlus className="mr-2 h-4 w-4" />
                Criar Novo Discurso
              </Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
