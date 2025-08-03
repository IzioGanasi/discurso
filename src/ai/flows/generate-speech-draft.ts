'use server';

/**
 * @fileOverview An AI agent to generate speech drafts from PDF outlines, incorporating research from wol.jw.org/pt.
 *
 * - generateSpeechDraft - A function that handles the speech draft generation process.
 * - GenerateSpeechDraftInput - The input type for the generateSpeechDraft function.
 * - GenerateSpeechDraftOutput - The return type for the generateSpeechDraft function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSpeechDraftInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF speech outline, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  additionalInstructions: z
    .string()
    .describe('Additional instructions for the AI.'),
});
export type GenerateSpeechDraftInput = z.infer<typeof GenerateSpeechDraftInputSchema>;

const GenerateSpeechDraftOutputSchema = z.object({
  speechDraft: z.string().describe('The generated speech draft.'),
});
export type GenerateSpeechDraftOutput = z.infer<typeof GenerateSpeechDraftOutputSchema>;

export async function generateSpeechDraft(
  input: GenerateSpeechDraftInput
): Promise<GenerateSpeechDraftOutput> {
  return generateSpeechDraftFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSpeechDraftPrompt',
  input: {schema: GenerateSpeechDraftInputSchema},
  output: {schema: GenerateSpeechDraftOutputSchema},
  prompt: `You are an expert speech writer specializing in preparing public talks based on PDF outlines.

You will use the information in the PDF outline to generate a speech draft, incorporating research from wol.jw.org/pt as needed.

You will adhere to the following instructions:
- Only include Bible texts preceded by 'Leia' in the speech body.
- Use all Bible texts to search the official website of Jehovah's Witnesses: wol.jw.org/pt. Use the New World Translation of the Holy Scriptures (nwtsty).
- Research all sources in parentheses at wol.jw.org/pt and use the information to expand the outline.
- Do not include the 'Nota ao Orador' section.
- Adhere to the time allotted to each subtheme.
- Use an average of 150-160 words per minute for each subtheme.
- The total speech time should be 30 minutes. Adjust subtheme times accordingly if the outline exceeds this limit.
- Do not start with greetings.
- Begin with a brief illustration, comparison, or story.
- Be understanding, loving, compassionate, firm, and confident.
- Use these instructions as standard instructions.
- Incorporate any additional instructions provided by the user.

Additional Instructions: {{{additionalInstructions}}}

PDF Outline: {{media url=pdfDataUri}}

Speech Draft:`,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_CIVIC_INTEGRITY',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const generateSpeechDraftFlow = ai.defineFlow(
  {
    name: 'generateSpeechDraftFlow',
    inputSchema: GenerateSpeechDraftInputSchema,
    outputSchema: GenerateSpeechDraftOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
