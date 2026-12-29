import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY is not set in environment or .env/.env.local');
    process.exit(1);
  }

  console.log('Fetching available models from Gemini REST API...');
  
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await res.json();
    if (data.models) {
      console.log('Available Models:');
      for (const m of data.models) {
        console.log(`- ${m.name} (display: ${m.displayName}, supported: ${m.supportedGenerationMethods?.join(', ')})`);
      }
    } else {
      console.log('Response:', data);
    }
  } catch (error: any) {
    console.error('Failed to fetch models:', error?.message || error);
  }
}

listModels();
