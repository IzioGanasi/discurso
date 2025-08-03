'use client';

import { formatISO } from 'date-fns';

export interface SpeechVersion {
  id: string;
  versionNumber: number;
  draft: string;
  createdAt: string;
  pdfDataUri?: string; // Store the original PDF for refinement
}

export interface Speech {
  id: string;
  theme: string;
  versions: SpeechVersion[];
}

const initialSpeeches: Speech[] = [
  {
    id: '1',
    theme: 'Como se manter achegado a Jeová?',
    versions: [
      {
        id: '1',
        versionNumber: 1,
        draft: 'Introdução: A vida pode nos apresentar muitos desafios que testam nossa fé. Como uma âncora que mantém um navio seguro durante uma tempestade, nossa amizade com Jeová pode nos manter firmes. Hoje, vamos explorar como podemos fortalecer essa amizade e permanecer achegados a ele...',
        createdAt: formatISO(new Date(2023, 10, 15)),
        pdfDataUri: '',
      },
    ],
  },
  {
    id: '2',
    theme: 'A ressurreição — uma esperança que consola',
    versions: [
      {
        id: '1',
        versionNumber: 1,
        draft: 'Ilustração inicial: Imagine perder uma herança de família valiosíssima. A dor da perda seria imensa. Agora, imagine descobrir que essa herança pode ser recuperada. A esperança da ressurreição é assim para nós. É a promessa de revermos nossos entes queridos que faleceram...',
        createdAt: formatISO(new Date(2023, 11, 2)),
        pdfDataUri: '',
      },
      {
        id: '2',
        versionNumber: 2,
        draft: 'A morte é como um sono profundo, e a ressurreição é o despertar. Jesus comparou a morte ao sono quando disse sobre Lázaro: “Vou despertá-lo do sono.” (João 11:11) Esta comparação nos ajuda a entender que a morte não é o fim, mas um estado temporário...',
        createdAt: formatISO(new Date(2023, 11, 5)),
        pdfDataUri: '',
      },
    ],
  },
];

const getSpeechesFromStorage = (): Speech[] => {
  if (typeof window === 'undefined') return initialSpeeches;
  const stored = localStorage.getItem('eloquence-ai-speeches');
  return stored ? JSON.parse(stored) : initialSpeeches;
};

const saveSpeechesToStorage = (speeches: Speech[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('eloquence-ai-speeches', JSON.stringify(speeches));
};

export const getAllSpeeches = (): Speech[] => {
  return getSpeechesFromStorage();
};

export const getSpeechById = (id: string): Speech | undefined => {
  return getSpeechesFromStorage().find((s) => s.id === id);
};

export const addSpeech = ({ theme, initialDraft, pdfDataUri }: { theme: string; initialDraft: string; pdfDataUri: string }): string => {
  const speeches = getSpeechesFromStorage();
  const newSpeech: Speech = {
    id: String(Date.now()),
    theme,
    versions: [
      {
        id: '1',
        versionNumber: 1,
        draft: initialDraft,
        createdAt: formatISO(new Date()),
        pdfDataUri,
      },
    ],
  };
  const updatedSpeeches = [...speeches, newSpeech];
  saveSpeechesToStorage(updatedSpeeches);
  return newSpeech.id;
};

export const addSpeechVersion = (speechId: string, { newDraft, pdfDataUri }: { newDraft: string; pdfDataUri: string }) => {
  const speeches = getSpeechesFromStorage();
  const speechIndex = speeches.findIndex((s) => s.id === speechId);
  if (speechIndex > -1) {
    const speech = speeches[speechIndex];
    const newVersionNumber = speech.versions.length > 0 ? Math.max(...speech.versions.map(v => v.versionNumber)) + 1 : 1;
    const newVersion: SpeechVersion = {
      id: String(Date.now()),
      versionNumber: newVersionNumber,
      draft: newDraft,
      createdAt: formatISO(new Date()),
      pdfDataUri,
    };
    speech.versions.push(newVersion);
    saveSpeechesToStorage(speeches);
  }
};

export const updateSpeechVersion = (speechId: string, versionId: string, updates: Partial<SpeechVersion>) => {
  const speeches = getSpeechesFromStorage();
  const speech = speeches.find((s) => s.id === speechId);
  if (speech) {
    const versionIndex = speech.versions.findIndex((v) => v.id === versionId);
    if (versionIndex > -1) {
      speech.versions[versionIndex] = { ...speech.versions[versionIndex], ...updates };
      saveSpeechesToStorage(speeches);
    }
  }
};

export const deleteSpeechVersion = (speechId: string, versionId: string) => {
    const speeches = getSpeechesFromStorage();
    const speech = speeches.find((s) => s.id === speechId);
    if (speech) {
        speech.versions = speech.versions.filter((v) => v.id !== versionId);
        // If no versions left, delete the speech? For now, we keep it.
        saveSpeechesToStorage(speeches);
    }
};
