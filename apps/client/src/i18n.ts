import base from './i18n/it.json';

/** All Italian strings: client strings + every character's i18n.it.json (discovered, never hand-listed). */
const characterStrings = import.meta.glob<Record<string, string>>('../../../packages/art/src/characters/*/i18n.it.json', {
  eager: true,
  import: 'default',
});

const STRINGS: Record<string, string> = { ...base };
for (const table of Object.values(characterStrings)) Object.assign(STRINGS, table);

export function t(key: string, vars: Record<string, string | number> = {}): string {
  const raw = STRINGS[key];
  if (raw === undefined) {
    if (import.meta.env.DEV) console.warn(`[i18n] missing key ${key}`);
    return key;
  }
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}
