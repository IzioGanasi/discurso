import { NewSpeechForm } from '@/components/NewSpeechForm';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NewSpeechPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto mb-8 max-w-3xl">
          <Button variant="ghost" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar para Meus Discursos
            </Link>
          </Button>
        </div>
        <NewSpeechForm />
      </main>
    </div>
  );
}
