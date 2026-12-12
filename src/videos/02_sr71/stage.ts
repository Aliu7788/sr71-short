// SR-71 staging: who stands where per shot (the jet itself lives in set.tsx and never moves).
import {TOTAL, shotAt, W} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const w = (shot: string, word: string, d = 0) => { try { return W(shot, word); } catch { return d; } };
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], Mt: MeterP[] = [];
  switch (s.name) {
    case 'puddle': P.push({who: 'man', p: [2.2, 0, 4.6], ...seq(lf, [[0, 'idle', 'neutral'], [w('puddle', 'hated', 20), 'slump', 'tired'], [w('puddle', 'hour', 90), 'shrug', 'worried']]), gaze: [0.6, 0.1, 0.5]}); break;
    case 'generals': {
      P.push({who: 'goldman', p: [-1.4, 0, 5.4], ...seq(lf, [[0, 'talk', 'angry'], [w('generals', 'engineers', 70), 'cross', 'smug']]), gaze: [0.9, 1.5, 5.4]});
      P.push({who: 'youngman', p: [1.1, 0, 5.4], ...seq(lf, [[0, 'idle', 'worried'], [w('generals', 'engineers', 70) + 5, 'shrug', 'worried']]), gaze: [-1.4, 1.5, 5.4]}); break; }
    case 'loose': P.push({who: 'youngman', p: [1.2, 0, 4.4], ...seq(lf, [[0, 'present', 'neutral'], [w('loose', 'gaps', 100), 'point', 'worried']]), gaze: [-0.5, 2, 0.8]}); break;
    case 'safe': P.push({who: 'man', p: [2.9, 0, 4.5], ...seq(lf, [[0, 'talk', 'surprised'], [w('safe', 'lit', 120) - 4, 'point', 'smirk'], [w('safe', 'lit', 120) + 40, 'cheer', 'happy']]), gaze: [1.5, 0.4, 3.3]}); break;
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: [], meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0};
}
