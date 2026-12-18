/** Design tokens (AGENTS.md §3.4). Use these names, never raw hex, outside character palettes. */
export const COLORS = {
  // night sky
  night: '#1A1433', // Ink: outlines, darkest background
  dusk: '#2B2160',
  violet: '#4B3A9E',
  // neon
  neonPink: '#FF4FA3',
  neonCyan: '#3FE0F0',
  bulbYellow: '#FFD23F',
  ticketCream: '#FFF4DC',
  // board spaces
  spaceBlu: '#3D7BFF',
  spaceRosso: '#FF4E5B',
  spaceEvento: '#3FD07A',
  spaceBlackout: '#120E24',
  spaceBancarella: '#FFB23F',
  spaceDuello: '#B46BFF',
  // character details shared by every animal
  eyeWhite: '#FFFFFF',
  pupil: '#1A1433',
  blush: '#FF8FB1',
  zooTag: '#FFD23F',
  gettone: '#FFC93C',
} as const;

export const INK = COLORS.night;

/** Outline thickness as a fraction of the mesh size (inverted hull). */
export const OUTLINE_SCALE = 0.04;

/** Per-character triangle budget (AGENTS.md §3.3). */
export const CHARACTER_TRIANGLE_BUDGET = 4000;
