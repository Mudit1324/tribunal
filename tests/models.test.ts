import { describe, it, expect } from 'vitest';
import { version1Models, version2Models, Role } from '../config/models';

describe('Model Mappings (Version 1 & Version 2)', () => {
  const roles: Role[] = [
    'jon-snow',
    'tyrion-lannister',
    'daenerys-targaryen',
    'grey-worm',
    'judge-a',
    'judge-b',
    'judge-c',
  ];

  it('Version 1 maps all 7 roles to the same model ID', () => {
    const modelIds = roles.map((role) => version1Models[role]);
    const uniqueModels = new Set(modelIds);
    expect(uniqueModels.size).toBe(1);
  });

  it('Version 2 maps the 7 roles to 7 distinct model IDs', () => {
    const modelIds = roles.map((role) => version2Models[role]);
    const uniqueModels = new Set(modelIds);
    expect(uniqueModels.size).toBe(7);
  });
});
