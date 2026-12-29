import fs from 'fs';
import path from 'path';
import { Role } from '@/config/models';

function readContentFile(filename: string): string {
  const filePath = path.join(process.cwd(), 'content', filename);
  return fs.readFileSync(filePath, 'utf-8');
}

export function getChargeSheet(): string {
  return readContentFile('charge-sheet.md');
}

export function getAdvocateProfile(role: Role): string {
  switch (role) {
    case 'jon-snow':
      return readContentFile('advocate-jon-snow.md');
    case 'tyrion-lannister':
      return readContentFile('advocate-tyrion-lannister.md');
    case 'daenerys-targaryen':
      return readContentFile('advocate-daenerys-targaryen.md');
    case 'grey-worm':
      return readContentFile('advocate-grey-worm.md');
    default:
      throw new Error(`Invalid advocate role: ${role}`);
  }
}

export function getJudgeProfile(role: Role): string {
  switch (role) {
    case 'judge-a':
      return readContentFile('judge-a-duty-and-right.md');
    case 'judge-b':
      return readContentFile('judge-b-harm-and-liberty.md');
    case 'judge-c':
      return readContentFile('judge-c-power-and-responsibility.md');
    default:
      throw new Error(`Invalid judge role: ${role}`);
  }
}

export function getAdvocateOutputFormat(): string {
  return readContentFile('advocate-output-format.md');
}

export function getJudgeOutputFormat(): string {
  return readContentFile('judge-output-format.md');
}

export function buildAdvocatePrompt(role: Role): string {
  const chargeSheet = getChargeSheet();
  const profile = getAdvocateProfile(role);
  const format = getAdvocateOutputFormat();

  return `You are participating in Tribunal case TRB-JS-001 (*Was Jon Snow justified in killing Daenerys Targaryen?*).

=== CHARGE SHEET ===
${chargeSheet}

=== YOUR PROFILE & TASK ===
${profile}

=== REQUIRED OUTPUT FORMAT ===
${format}

IMPORTANT INSTRUCTIONS:
1. Adhere strictly to your profile, task, and the required output format.
2. Output MUST be valid JSON matching the following structure exactly (no markdown code blocks if possible, just raw JSON or standard JSON object):
{
  "position": "string (one sentence)",
  "argument": ["string point 1", "string point 2", "string point 3"],
  "strongestPointAgainst": {
    "statement": "string",
    "answer": "string"
  },
  "doubt": "string",
  "closing": "string (120 words or fewer)"
}
`;
}

export function buildJudgePrompt(
  role: Role,
  advocateOutputs: Record<string, any>
): string {
  const chargeSheet = getChargeSheet();
  const profile = getJudgeProfile(role);
  const format = getJudgeOutputFormat();

  const advocatesText = Object.entries(advocateOutputs)
  .map(([advRole, output]) => `### Advocate: ${advRole}\n${JSON.stringify(output, null, 2)}`)
  .join('\n\n');

  return `You are participating in Tribunal case TRB-JS-001 (*Was Jon Snow justified in killing Daenerys Targaryen?*).

=== CHARGE SHEET ===
${chargeSheet}

=== YOUR JUDGE PROFILE & TASK ===
${profile}

=== ALL ADVOCATE ARGUMENTS ===
${advocatesText}

=== REQUIRED VERDICT FORMAT ===
${format}

IMPORTANT INSTRUCTIONS:
1. Render your independent judicial ruling based solely on the charge sheet and advocate arguments above.
2. Do not see or incorporate any other judge's output (judges are strictly independent).
3. Output MUST be valid JSON matching the following structure exactly:
{
  "verdict": "JUSTIFIED" or "NOT JUSTIFIED",
  "mainPrinciple": "string",
  "reasons": ["string reason 1", "string reason 2", ...],
  "strongestObjection": {
    "statement": "string",
    "answer": "string"
  },
  "doubt": "string"
}
`;
}
