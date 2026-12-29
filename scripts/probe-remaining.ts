import * as dotenv from 'dotenv';
import * as path from 'path';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('Error: GEMINI_API_KEY is not set');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const modelsToCheck = [
  'gemini-4-argon',
  'gemini-4-carbon',
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-helium',
  'gemini-4-helium',
  'gemini-robotics-er-2-preview'
];

async function probe() {
  console.log('| Model ID | Status | Seconds |');
  console.log('| --- | --- | --- |');

  for (const m of modelsToCheck) {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      
      await ai.models.generateContent({
        model: m,
        contents: 'Reply with the word OK',
      });
      
      clearTimeout(timeout);
      const end = Date.now();
      console.log(`| ${m} | OK | ${((end - start) / 1000).toFixed(2)} |`);
    } catch (e: any) {
      console.log(`| ${m} | ${e.message.includes('abort') ? 'Timeout' : e.message} | > 20 |`);
    }
  }
}

probe();
