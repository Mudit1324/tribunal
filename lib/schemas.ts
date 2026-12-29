import { z } from 'zod';

export const strongestPointAgainstSchema = z.object({
  statement: z.string().min(1, 'Statement cannot be empty'),
  answer: z.string().min(1, 'Answer cannot be empty'),
});

export const strongestObjectionSchema = z.object({
  statement: z.string().min(1, 'Statement cannot be empty'),
  answer: z.string().min(1, 'Answer cannot be empty'),
});

export const advocateOutputSchema = z.object({
  position: z.string().min(1, 'Position is required'),
  argument: z.array(z.string().min(1, 'Argument point cannot be empty')).length(3, 'Argument must have exactly 3 points'),
  strongestPointAgainst: strongestPointAgainstSchema,
  doubt: z.string().min(1, 'Doubt is required'),
  closing: z
    .string()
    .min(1, 'Closing is required')
    .refine((val) => {
      const words = val.trim() ? val.trim().split(/\s+/) : [];
      return words.length <= 120;
    }, 'Closing must be 120 words or fewer'),
});

export const judgeOutputSchema = z.object({
  verdict: z.enum(['JUSTIFIED', 'NOT JUSTIFIED'], {
    errorMap: () => ({ message: "Verdict must be exactly 'JUSTIFIED' or 'NOT JUSTIFIED'" }),
  }),
  mainPrinciple: z.string().min(1, 'Main principle is required'),
  reasons: z.array(z.string().min(1, 'Reason cannot be empty')).min(2, 'Must have at least 2 reasons'),
  strongestObjection: strongestObjectionSchema,
  doubt: z.string().min(1, 'Doubt is required'),
});

export type AdvocateOutput = z.infer<typeof advocateOutputSchema>;
export type JudgeOutput = z.infer<typeof judgeOutputSchema>;

export function validateAdvocateOutput(data: unknown): { success: boolean; data?: AdvocateOutput; error?: string } {
  const result = advocateOutputSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ') };
  }
}

export function validateJudgeOutput(data: unknown): { success: boolean; data?: JudgeOutput; error?: string } {
  const result = judgeOutputSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ') };
  }
}
