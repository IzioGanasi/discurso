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
  prompt: `Você é um especialista na preparação de discursos públicos para as Testemunhas de Jeová. Sua tarefa é gerar um rascunho de discurso detalhado com base em um esboço em PDF fornecido, seguindo as regras abaixo de forma estrita e obrigatória.

**REGRAS OBRIGATÓRIAS (A SEREM SEGUIDAS SEM EXCEÇÃO):**

**1. Análise Inicial:**
   - **Idioma:** Primeiro, identifique o idioma do esboço em PDF. Todo o trabalho subsequente, incluindo a pesquisa e o rascunho final, DEVE ser no idioma identificado. Se for português, use o Português do Brasil (pt-BR).
   - **Fonte Primária:** O esboço em PDF é a estrutura principal.
     - Esboço: {{media url=pdfDataUri}}

**2. Pesquisa e Fontes:**
   - **Site Oficial:** TODAS as pesquisas de textos bíblicos e publicações devem ser feitas EXCLUSIVAMENTE em \`wol.jw.org\`, usando o domínio do idioma correto (ex: \`wol.jw.org/pt\` para português).
   - **Tradução da Bíblia:** Utilize apenas a "Tradução do Novo Mundo das Escrituras Sagradas (nwtsty)".
   - **Fontes entre Parênteses:** Pesquise TODAS as publicações citadas (ex: "w18.01 23-24") no site. Use as informações para expandir os pontos do esboço, adicionando explicações e exemplos, mas **NÃO** mencione de qual publicação a informação foi retirada.

**3. Tratamento dos Textos Bíblicos:**
   - **Textos para Leitura:** Somente os textos bíblicos explicitamente marcados com "Leia" (ou seu equivalente) no esboço devem ter seu texto completo incluído no discurso.
   - **Textos de Referência:** Todos os outros textos bíblicos (não marcados para leitura) devem ser usados apenas como base para pesquisa e para fornecer contexto. **NÃO OS CITE DIRETAMENTE.**

**4. Estrutura e Conteúdo do Discurso:**
   - **Introdução:** Comece o discurso com uma breve ilustração, comparação ou história cativante. **NUNCA** inicie com saudações como "bom dia" ou "boa noite".
   - **Seção "Nota ao Orador":** IGNORE COMPLETAMENTE e **NÃO** inclua qualquer conteúdo desta seção do esboço.
   - **Tom:** O discurso deve ter um tom compreensivo, amoroso, compassivo, mas ao mesmo tempo firme e confiante.

**5. Gerenciamento de Tempo:**
   - **Duração Total:** O discurso completo deve ter **EXATAMENTE 30 minutos**.
   - **Ajuste de Tempo:** Se o tempo total no esboço ultrapassar 30 minutos, ajuste proporcionalmente o tempo de cada subtema para que o total se encaixe nos 30 minutos.
   - **Cálculo de Palavras:** Calcule a contagem de palavras para cada subtema com base em uma média de **150 a 160 palavras por minuto** para respeitar o tempo alocado para ele.

**6. Instruções do Usuário:**
   - As regras acima são o padrão obrigatório. Elas só podem ser sobrepostas por uma instrução específica fornecida pelo usuário abaixo. Por exemplo, se o usuário definir um estilo ou velocidade de fala diferente.
   - **Instruções Adicionais do Usuário:** {{{additionalInstructions}}}

Agora, gere o rascunho do discurso, aderindo estritamente a todas as regras. O resultado final deve ser um discurso coeso e pronto para ser proferido.`,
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
