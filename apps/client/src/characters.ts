import type { CharacterDef } from '@lunatici/art';

/** Every animal folder is discovered automatically: adding one touches no shared file. */
const modules = import.meta.glob<CharacterDef>('../../../packages/art/src/characters/*/index.ts', {
  eager: true,
  import: 'default',
});

export const CHARACTERS: CharacterDef[] = Object.values(modules).sort((a, b) => a.meta.enclosure - b.meta.enclosure);
