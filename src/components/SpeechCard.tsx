'use client';

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Speech } from '@/lib/firebase-data';
import { Layers, ArrowRight, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface SpeechCardProps {
  speech: Speech;
}

export function SpeechCard({ speech }: SpeechCardProps) {
    const formattedDate = speech.createdAt 
    ? format(parseISO(speech.createdAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
    : 'Data indisponível';

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader>
        <CardTitle className="font-headline text-lg line-clamp-2">{speech.theme}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow space-y-2">
        <div className="flex items-center text-sm text-muted-foreground">
          <Layers className="mr-2 h-4 w-4 flex-shrink-0" />
          <span>
            {speech.versions.length} {speech.versions.length === 1 ? 'versão' : 'versões'}
          </span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
          <span>
            Criado em {formattedDate}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" variant="outline">
          <Link href={`/speeches/${speech.id}`}>
            Ver Versões
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
