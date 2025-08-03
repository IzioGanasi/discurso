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
  prompt: `You are an AI assistant that refines speech drafts for Jehovah's Witnesses, based on user guidance, while adhering to the original outline's constraints.

**Original PDF Outline:**
{{media url=pdfDataUri}}

**Current Speech Draft:**
{{{speechDraft}}}

**User Guidance for Refinement:**
{{{guidance}}}

**REFINEMENT INSTRUCTIONS:**

1.  **Apply Guidance:** Carefully apply the user's guidance to the "Current Speech Draft".
2.  **Maintain Language:** The refined draft **MUST** remain in the same language as the original speech draft. **If the language is Portuguese, you MUST use Brazilian Portuguese (pt-BR).**
3.  **Adhere to Original Outline:** While refining, continue to respect all the implicit and explicit rules from the original PDF outline (e.g., read only the specified scriptures, follow the theme, maintain the correct tone).

Now, generate the refined speech draft, ensuring it uses Brazilian Portuguese (pt-BR) if the original language is Portuguese.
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
