import { config } from 'dotenv';
config();

import '@/ai/flows/generate-speech-draft.ts';
import '@/ai/flows/refine-speech-draft.ts';