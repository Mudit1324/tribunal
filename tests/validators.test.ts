import { describe, it, expect } from 'vitest';
import { validateAdvocateOutput, validateJudgeOutput } from '../lib/schemas';

describe('Advocate Output Validator', () => {
  const validAdvocate = {
    position: 'Jon was justified because he acted to prevent an imminent massacre of innocent people.',
    argument: [
      'Daenerys continued attacking King’s Landing after the bells rang.',
      'She stated her intention to conquer and liberate other cities in the same manner.',
      'Jon saw the destruction and execution of surrendered soldiers firsthand.',
    ],
    strongestPointAgainst: {
      statement: 'Jon broke his sacred oath of loyalty and killed an unarmed person without trial.',
      answer: 'Preventing an immediate catastrophic loss of life supersedes adherence to a personal oath when institutions have collapsed.',
    },
    doubt: 'It remains unclear whether Daenerys would have immediately launched another attack or if she could have been talked down.',
    closing: 'Jon Snow faced an impossible choice between personal loyalty and the survival of thousands. He chose the living. I leave the verdict to the judges.',
  };

  it('should validate a correct advocate output', () => {
    const result = validateAdvocateOutput(validAdvocate);
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
  });

  it('should fail when position is missing', () => {
    const invalid = { ...validAdvocate, position: '' };
    const result = validateAdvocateOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('position');
  });

  it('should fail when argument does not have exactly 3 points', () => {
    const invalid = {
      ...validAdvocate,
      argument: ['Point one', 'Point two'],
    };
    const result = validateAdvocateOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('argument');
  });

  it('should fail when strongestPointAgainst answer is missing', () => {
    const invalid = {
      ...validAdvocate,
      strongestPointAgainst: {
        statement: 'Jon broke his oath.',
        answer: '',
      },
    };
    const result = validateAdvocateOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('strongestPointAgainst.answer');
  });

  it('should fail when closing exceeds 120 words', () => {
    const longClosing = 'word '.repeat(125);
    const invalid = { ...validAdvocate, closing: longClosing };
    const result = validateAdvocateOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Closing must be 120 words or fewer');
  });
});

describe('Judge Output Validator', () => {
  const validJudge = {
    verdict: 'JUSTIFIED' as const,
    mainPrinciple: 'The duty to protect innocent lives from imminent destruction outweighs formal legal processes.',
    reasons: [
      'Daenerys demonstrated through her speech and actions that she would continue mass destruction.',
      'No other effective means of restraint were available given her absolute command over Drogon and the armies.',
    ],
    strongestObjection: {
      statement: 'One individual should not act as judge, jury, and executioner without public authority.',
      answer: 'When lawful public institutions collapse and mass slaughter is ongoing, the duty of self-preservation and protection of the innocent permits necessary action.',
    },
    doubt: 'The assumption that Daenerys would have immediately attacked another city without pause is critical; if she had stopped, the justification collapses.',
  };

  it('should validate a correct judge output (JUSTIFIED)', () => {
    const result = validateJudgeOutput(validJudge);
    expect(result.success).toBe(true);
    expect(result.data?.verdict).toBe('JUSTIFIED');
  });

  it('should validate a correct judge output (NOT JUSTIFIED)', () => {
    const invalidVerdict = { ...validJudge, verdict: 'NOT JUSTIFIED' as const };
    const result = validateJudgeOutput(invalidVerdict);
    expect(result.success).toBe(true);
    expect(result.data?.verdict).toBe('NOT JUSTIFIED');
  });

  it('should fail when verdict is invalid (e.g. PARTLY JUSTIFIED)', () => {
    const invalid = { ...validJudge, verdict: 'PARTLY JUSTIFIED' };
    const result = validateJudgeOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('verdict');
  });

  it('should fail when reasons have fewer than 2 items', () => {
    const invalid = {
      ...validJudge,
      reasons: ['Only one reason provided.'],
    };
    const result = validateJudgeOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('reasons');
  });

  it('should fail when strongestObjection answer is missing', () => {
    const invalid = {
      ...validJudge,
      strongestObjection: {
        statement: 'Unauthorized private execution.',
        answer: '',
      },
    };
    const result = validateJudgeOutput(invalid);
    expect(result.success).toBe(false);
    expect(result.error).toContain('strongestObjection.answer');
  });
});
