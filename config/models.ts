export type Role =
  | 'jon-snow'
  | 'tyrion-lannister'
  | 'daenerys-targaryen'
  | 'grey-worm'
  | 'judge-a'
  | 'judge-b'
  | 'judge-c';

export const version1Models: Record<Role, string> = {
  'jon-snow': 'gemini-3.1-flash-lite',
  'tyrion-lannister': 'gemini-3.1-flash-lite',
  'daenerys-targaryen': 'gemini-3.1-flash-lite',
  'grey-worm': 'gemini-3.1-flash-lite',
  'judge-a': 'gemini-3.1-flash-lite',
  'judge-b': 'gemini-3.1-flash-lite',
  'judge-c': 'gemini-3.1-flash-lite',
};

export const version2Models: Record<Role, string> = {
  'jon-snow': 'gemini-3.5-flash-lite',
  'tyrion-lannister': 'gemini-3.1-flash-lite',
  'daenerys-targaryen': 'gemma-4-26b-a4b-it',
  'grey-worm': 'gemma-4-31b-it',
  'judge-a': 'gemini-3.8-flash',
  'judge-b': 'gemini-3.6-flash',
  'judge-c': 'gemini-3-flash-preview',
};

export function getModelForRole(version: 'version1' | 'version2', role: Role): string {
  if (version === 'version2') {
    return version2Models[role];
  }
  return version1Models[role];
}
