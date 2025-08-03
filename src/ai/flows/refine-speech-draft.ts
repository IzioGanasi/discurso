'use server';

/**
 * @fileOverview A flow to refine a speech draft based on user guidance.
 *
 * - refineSpeechDraft - A function that refines the speech draft.
 * - RefineSpeechDraftInput - The input type for the refineSpeechDraft function.
 * - RefineSpeechDraftOutput - The return type for the refineSpeechDraft function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineSpeechDraftInputSchema = z.object({
  speechDraft: z.string().describe('The current speech draft to be refined.'),
  guidance: z.string().describe('Additional guidance for refining the speech draft.'),
  pdfDataUri: z
    .string()
    .describe(
      "The original PDF speech outline, as a data URI that must include a MIME type and use Base64 encoding."
    ),
});
export type RefineSpeechDraftInput = z.infer<typeof RefineSpeechDraftInputSchema>;

const RefineSpeechDraftOutputSchema = z.object({
  refinedSpeechDraft: z.string().describe('The refined speech draft.'),
});
export type RefineSpeechDraftOutput = z.infer<typeof RefineSpeechDraftOutputSchema>;

export async function refineSpeechDraft(input: RefineSpeechDraftInput): Promise<RefineSpeechDraftOutput> {
  return refineSpeechDraftFlow(input);
}

const refineSpeechDraftPrompt = ai.definePrompt({
  name: 'refineSpeechDraftPrompt',
  input: {schema: RefineSpeechDraftInputSchema},
  output: {schema: RefineSpeechDraftOutputSchema},
  prompt: `Você é um assistente de IA que refina rascunhos de discursos para as Testemunhas de Jeová. Sua tarefa é aplicar as orientações do usuário ao rascunho atual, respeitando sempre as regras fundamentais do esboço original.

**REGRAS FUNDAMENTAIS (A SEREM SEGUIDAS DURANTE O REFINAMENTO):**
1.  **Aderência ao Esboço:** Continue a respeitar todas as regras do esboço original em PDF (ex: ler apenas os textos bíblicos marcados, seguir o tema, manter o tom correto, respeitar os tempos).
2.  **Manutenção do Idioma:** O rascunho refinado DEVE permanecer no mesmo idioma do rascunho original. Se o idioma for português, use **obrigigatoriamente o Português do Brasil (pt-BR)**.
3.  **Fonte da Verdade:** O esboço original em PDF é a autoridade máxima.
    - Esboço Original: {{media url=pdfDataUri}}

**TAREFA DE REFINAMENTO:**

1.  **Rascunho Atual:** Este é o discurso que você precisa modificar.
    - Rascunho: {{{speechDraft}}}

2.  **Orientação do Usuário:** Aplique as seguintes instruções ao rascunho.
    - Instruções para Refinamento: {{{guidance}}}

Agora, gere o rascunho refinado do discurso.
`,
});

const refineSpeechDraftFlow = ai.defineFlow(
  {
    name: 'refineSpeechDraftFlow',
    inputSchema: RefineSpeechDraftInputSchema,
    outputSchema: RefineSpeechDraftOutputSchema,
  },
  async input => {
    const {output} = await refineSpeechDraftPrompt(input);
    return output!;
  }
);
