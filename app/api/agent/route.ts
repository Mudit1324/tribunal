import { NextRequest, NextResponse } from 'next/server';
import { Role, getModelForRole } from '@/config/models';
import { buildAdvocatePrompt, buildJudgePrompt } from '@/lib/prompts';
import { callGemini } from '@/lib/model';
import { validateAdvocateOutput, validateJudgeOutput } from '@/lib/schemas';

export const maxDuration = 60;

function parseJsonOutput(rawText: string): any {
  let cleaned = rawText.trim();
  // Remove markdown code blocks if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
  }
  return JSON.parse(cleaned);
}

export async function POST(req: NextRequest) {
  let role: Role | undefined;
  let model: string | undefined;

  try {
    const body = await req.json();
    const { version, role: reqRole, advocateOutputs } = body as {
      version: 'version1' | 'version2';
      role: Role;
      advocateOutputs?: Record<string, any>;
    };

    role = reqRole;

    if (!version || !role) {
      return NextResponse.json({ error: 'Missing version or role' }, { status: 400 });
    }

    model = getModelForRole(version, role);
    const isJudge = role.startsWith('judge-');

    let prompt = isJudge
      ? buildJudgePrompt(role, advocateOutputs || {})
      : buildAdvocatePrompt(role);

    // Server-side logging
    console.log(`[AGENTS LOG] Role: ${role} | Version: ${version} | Model: ${model}`);
    console.log(`[AGENTS LOG] Prompt:\n${prompt.substring(0, 500)}...`);

    let callResult: Awaited<ReturnType<typeof callGemini>>;
    try {
      callResult = await callGemini(prompt, model);
    } catch (modelErr: any) {
      const errorMsg = modelErr?.message || String(modelErr);
      console.error(`[AGENTS LOG] Model call failed for role '${role}' on model '${model}': ${errorMsg}`);
      return NextResponse.json(
        {
          error: `Model call failed for role '${role}' on model '${model}': ${errorMsg}`,
          role,
          model,
        },
        { status: 502 }
      );
    }

    let parsedOutput: any;
    let validationResult: any;
    let valid = false;
    let tokens = { inputTokens: callResult.inputTokens, outputTokens: callResult.outputTokens };

    try {
      parsedOutput = parseJsonOutput(callResult.text);
      validationResult = isJudge
        ? validateJudgeOutput(parsedOutput)
        : validateAdvocateOutput(parsedOutput);
      valid = validationResult.success;
    } catch (err: any) {
      validationResult = { success: false, error: `JSON Parse Error: ${err.message}` };
      valid = false;
    }

    // Retry once with validation errors if validation failed
    if (!valid) {
      console.warn(`[AGENTS LOG] Validation failed for ${role}. Retrying once with error: ${validationResult.error}`);
      const retryPrompt = `${prompt}\n\nPREVIOUS OUTPUT FAILED VALIDATION:\n${validationResult.error}\nPlease correct the output to strictly match the requested JSON schema.`;
      
      try {
        const retryResult = await callGemini(retryPrompt, model);
        tokens.inputTokens += retryResult.inputTokens;
        tokens.outputTokens += retryResult.outputTokens;
        prompt = retryPrompt; // update prompt in protocol

        parsedOutput = parseJsonOutput(retryResult.text);
        validationResult = isJudge
          ? validateJudgeOutput(parsedOutput)
          : validateAdvocateOutput(parsedOutput);
        valid = validationResult.success;
      } catch (retryErr: any) {
        console.error(`[AGENTS LOG] Retry failed for ${role}:`, retryErr);
        if (!parsedOutput) {
          parsedOutput = { raw: retryErr?.message || 'Failed after validation retry' };
        }
      }
    }

    return NextResponse.json({
      output: parsedOutput || { raw: callResult.text },
      valid,
      errors: valid ? null : validationResult.error || 'Validation failed',
      role,
      model,
      prompt,
      inputTokens: tokens.inputTokens,
      outputTokens: tokens.outputTokens,
    });
  } catch (error: any) {
    console.error('[AGENTS LOG] API Route Error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Internal Server Error',
        role,
        model,
      },
      { status: 500 }
    );
  }
}
