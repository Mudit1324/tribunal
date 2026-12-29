import { describe, it, expect } from 'vitest';
import { buildJudgePrompt } from '../lib/prompts';

describe('Judge Isolation Test', () => {
  it('asserts that each judge prompt contains all 4 advocate outputs and no judge output', () => {
    const mockAdvocateOutputs = {
      'jon-snow': { position: 'Jon position', argument: ['A1', 'A2', 'A3'] },
      'tyrion-lannister': { position: 'Tyrion position', argument: ['B1', 'B2', 'B3'] },
      'daenerys-targaryen': { position: 'Daenerys position', argument: ['C1', 'C2', 'C3'] },
      'grey-worm': { position: 'Grey Worm position', argument: ['D1', 'D2', 'D3'] },
    };

    const promptA = buildJudgePrompt('judge-a', mockAdvocateOutputs);
    const promptB = buildJudgePrompt('judge-b', mockAdvocateOutputs);
    const promptC = buildJudgePrompt('judge-c', mockAdvocateOutputs);

    for (const prompt of [promptA, promptB, promptC]) {
      // Contains all 4 advocate outputs
      expect(prompt).toContain('Jon position');
      expect(prompt).toContain('Tyrion position');
      expect(prompt).toContain('Daenerys position');
      expect(prompt).toContain('Grey Worm position');

      // Does not contain any judge output or mention of another judge's ruling
      expect(prompt).not.toContain('judge-a ruling');
      expect(prompt).not.toContain('judge-b ruling');
      expect(prompt).not.toContain('judge-c ruling');
    }
  });
});
