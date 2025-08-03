'use client';

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { SpeechVersion } from '@/lib/firebase-data';
import { ArrowRight, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface VersionCardProps {
  speechId: string;
  version: SpeechVersion;
}

export function VersionCard({ speechId, version }: VersionCardProps) {
  const formattedDate = format(parseISO(version.createdAt), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR });
  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader>
        <CardTitle className="font-headline text-lg">Versão {version.versionNumber}</CardTitle>
        <CardDescription className="flex items-center pt-1">
            <Calendar className="mr-2 h-4 w-4" />
            Criado em {formattedDate}
        </CardDescription>
      </CardHeader>
       <CardContent className="flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-3">
            {version.draft}
          </p>
       </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/speeches/${speechId}/versions/${version.id}`}>
            Abrir Editor
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
