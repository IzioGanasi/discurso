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
  pdfOutline: z.string().describe('The original PDF outline used to generate the speech draft.'),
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
  prompt: `You are an AI assistant that refines speech drafts based on user guidance.

  Original PDF Outline:
  {{pdfOutline}}

  Current Speech Draft:
  {{speechDraft}}

  Guidance:
  {{guidance}}

  Refine the speech draft based on the provided guidance. Consider the original PDF outline while refining the speech draft.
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
