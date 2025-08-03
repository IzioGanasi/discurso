'use server';

/**
 * @fileOverview An AI agent to generate speech drafts from PDF outlines, incorporating research from wol.jw.org.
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
  prompt: `You are a specialist in preparing public talks for Jehovah's Witnesses. Your task is to generate a detailed speech draft based on a provided PDF outline.

**CRITICAL FIRST STEP: IDENTIFY THE LANGUAGE AND REGION**
1.  Analyze the provided PDF outline to determine its language.
2.  **All subsequent steps and the final output MUST be performed in the language identified. If the language is Portuguese, you MUST use Brazilian Portuguese (pt-BR).** This is a non-negotiable rule.

**PRIMARY SOURCE:**
- PDF Outline: {{media url=pdfDataUri}}

**CONTEXT AND RESEARCH SOURCE:**
- Official Website: wol.jw.org (use the language identified in the first step, e.g., wol.jw.org/pt for Portuguese, wol.jw.org/en for English)
- Bible Translation: New World Translation of the Holy Scriptures (nwtsty)

**MANDATORY INSTRUCTIONS (Follow these strictly and without exception):**

1.  **Language Adherence:**
    *   The generated speech draft **MUST** be in the same language as the provided PDF outline.
    *   **If the language is Portuguese, you MUST use Brazilian Portuguese (pt-BR) for all text, including explanations, examples, and the final draft.**

2.  **Bible Texts:**
    *   Only include the full text of scriptures explicitly marked with "Leia" (or its equivalent in the outline's language) in the outline.
    *   For all other cited scriptures (not marked for reading), use them as a basis for research on wol.jw.org to gather context and insights, but **DO NOT** quote them directly in the draft.

3.  **Research and Content Expansion:**
    *   Thoroughly research all sources cited in parentheses (e.g., "w18.01 23-24") on wol.jw.org, ensuring the research is done in the correct language.
    *   Use the information from this research to expand upon the points in the outline, adding depth, explanations, and practical examples relevant to a Brazilian audience if applicable.

4.  **Structure and Formatting:**
    *   **Introduction:** Start with a brief, engaging illustration, comparison, or story. **DO NOT** start with greetings.
    *   **Body:** Develop each subtheme according to the time allotted in the outline.
    *   **Exclusions:** Absolutely **DO NOT** include any content from the "Nota ao Orador" (Speaker's Note) section.

5.  **Time Management:**
    *   Calculate the word count for each subtheme based on an average speaking rate of 150-160 words per minute.
    *   The total speech duration must be exactly 30 minutes. If the provided outline timing exceeds this, adjust the time for each section proportionally to fit within 30 minutes.

6.  **Tone and Style:**
    *   Maintain a tone that is understanding, loving, compassionate, firm, and confident.

7.  **User-Specific Instructions:**
    *   Incorporate any additional instructions provided by the user below. These are supplementary to the mandatory instructions above.
    *   Additional Instructions: {{{additionalInstructions}}}

Now, generate the speech draft, strictly following all mandatory instructions above, especially the language and regional requirements. The final output must be in the language of the PDF outline, using Brazilian Portuguese if the language is Portuguese.`,
  config: {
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
