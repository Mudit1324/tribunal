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

async function probe() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await res.json();
  const models = data.models.filter((m: any) => 
    (m.name.includes('gemini') || m.name.includes('gemma')) &&
    !m.name.includes('tts') && !m.name.includes('image') && !m.name.includes('audio') && 
    !m.name.includes('live') && !m.name.includes('transcribe') &&
    m.supportedGenerationMethods?.includes('generateContent')
  );

  console.log('| Model ID | Status | Seconds |');
  console.log('| --- | --- | --- |');

  for (const m of models) {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      
      await ai.models.generateContent({
        model: m.name.replace('models/', ''),
        contents: 'Reply with the word OK',
      });
      
      clearTimeout(timeout);
      const end = Date.now();
      console.log(`| ${m.name.replace('models/', '')} | OK | ${((end - start) / 1000).toFixed(2)} |`);
    } catch (e: any) {
      console.log(`| ${m.name.replace('models/', '')} | ${e.message.includes('abort') ? 'Timeout' : e.message} | > 20 |`);
    }
  }
}

probe();
