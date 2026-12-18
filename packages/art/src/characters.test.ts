/**
 * Conformance for every animal in src/characters/<id>/. Runs automatically for new folders.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ANIM_CLIPS } from '@lunatici/shared/contracts';
import { buildCharacter } from './rig/bean';
import { countTriangles } from './rig/shapes';
import { CHARACTER_TRIANGLE_BUDGET } from './tokens';
import type { CharacterDef } from './rig/types';

const dir = fileURLToPath(new URL('./characters', import.meta.url));
const ids = readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name);

const enclosures = new Map<number, string>();

describe.each(ids)('character %s', (id) => {
  it('conforms to the rig contract', async () => {
    const mod = (await import(`./characters/${id}/index.ts`)) as { default: CharacterDef };
    const def = mod.default;
    expect(def.meta.id).toBe(id);
    expect(def.meta.nameKey).toBe(`char.${id}.name`);
    expect(def.meta.animalKey).toBe(`char.${id}.animal`);

    const other = enclosures.get(def.meta.enclosure);
    expect(other, `enclosure ${def.meta.enclosure} already used by ${other}`).toBeUndefined();
    enclosures.set(def.meta.enclosure, id);

    const i18nPath = join(dir, id, 'i18n.it.json');
    expect(existsSync(i18nPath), 'missing i18n.it.json').toBe(true);
    const strings = JSON.parse(readFileSync(i18nPath, 'utf8')) as Record<string, string>;
    expect(strings[def.meta.nameKey]).toBeTruthy();
    expect(strings[def.meta.animalKey]).toBeTruthy();

    for (let variant = 0; variant < 6; variant++) {
      const rig = buildCharacter(def, { variant });
      expect(countTriangles(rig.root)).toBeLessThanOrEqual(CHARACTER_TRIANGLE_BUDGET);
      for (const clip of ANIM_CLIPS) {
        rig.play(clip);
        for (let i = 0; i < 120; i++) rig.update(16);
        rig.root.traverse((o) => {
          expect(Number.isFinite(o.position.x + o.position.y + o.position.z)).toBe(true);
          expect(Number.isFinite(o.scale.x + o.scale.y + o.scale.z)).toBe(true);
        });
      }
      rig.dispose();
    }
  });
});
