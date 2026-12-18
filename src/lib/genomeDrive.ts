import type { MutationState } from './mutation';

/* Live parameters the Three.js organism reads each frame. Kept in its own
   module so the app shell can set them without importing three. */

interface Drive {
  integrity: number;
  burning: boolean;
  burned: boolean;
  accent: string;
  chaos: number;
}

export const drive: Drive = {
  integrity: 1,
  burning: false,
  burned: false,
  accent: '#1f33ff',
  chaos: 0.5,
};

export function syncGenomeDrive(state: MutationState): void {
  drive.accent = state.theme.accent;
  drive.chaos = state.chaos;
}
