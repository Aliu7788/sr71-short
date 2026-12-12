// SR-71 camera: one continuous take per beat. The jet never moves, so named props are static boxes.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  jet: [[1.5, 2.3, 1.5], [8, 2.4, 3.5]], nose: [[8.5, 2.3, 1.2], [3, 1.3, 1.0]], puddle: [[0.5, 0.2, 0.4], [3.4, 0.3, 1.9]], belly: [[0, 1.0, 0.4], [8, 1.1, 2.4]],
  panels: [[0, 2.3, 0.6], [6.5, 1.1, 1.2]], slabs: [[4.5, 5.7, 3.6], [3.6, 0.9, 1.3]], boom: [[3.4, 6.2, 0], [3.2, 3.6, 1.4]], both: [[8, 7.2, 0], [8.5, 5.2, 4]], matchzone: [[1.7, 0.8, 2.0], [1.3, 0.9, 1.0]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'wide on the parked jet, drift to the dripping belly', keys: [
    K(R.hook, 'prop:jet', 'WS', 18, 5, 46, {push: 1.04}),
    K(T('hook', 'leak'), 'prop:belly', 'MS', 10, 4, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'puddle', why: 'crew chief and the growing puddle', keys: [K(R.puddle, ['man', 'prop:puddle'], 'MS', 8, 14, 38, {push: 1.05})]},
  {name: 'generals', why: 'general vs engineer two-shot', keys: [K(R.generals, ['goldman', 'youngman'], 'MS', 0, 4, 38, {push: 1.04})]},
  {name: 'heat', why: 'jet at speed, glow rising, then the melting foil', keys: [
    K(R.heat, 'prop:jet', 'WS', 20, 4, 46, {push: 1.05}),
    K(T('heat', 'aluminum') - 0.2, 'prop:slabs', 'MS', 8, 3, 38, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.05}),
    K(T('heat', 'titanium') - 0.4, 'prop:jet', 'WS', -18, 4, 46, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.04})]},
  {name: 'grow', why: 'nose stretches past the red marker', keys: [K(R.grow, 'prop:nose', 'MS', 14, 3, 38, {push: 1.08})]},
  {name: 'loose', why: 'panel gaps and seeping fuel', keys: [
    K(R.loose, ['youngman', 'prop:panels'], 'MS', 12, 6, 38, {push: 1.04}),
    K(T('loose', 'gaps'), 'prop:belly', 'MS', 6, 3, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'takeoff', why: 'jet accelerates, lifts off, the gaps close', keys: [
    K(R.takeoff, 'prop:jet', 'WS', 14, 3, 46, {push: 1.0}),
    K(T('takeoff', 'swelled'), 'prop:panels', 'MS', 8, 3, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'safe', why: 'the lit match goes out in the puddle', keys: [K(R.safe, ['man', 'prop:matchzone'], 'MS', 10, 10, 38, {push: 1.05})]},
  {name: 'tanker', why: 'tanker above, boom connects', keys: [
    K(R.tanker, 'prop:both', 'WS', 16, 5, 50, {push: 1.03}),
    K(T('tanker', 'filled') - 0.6, 'prop:boom', 'MS', 10, 4, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'end', why: 'sealed jet cruising, glow fading', keys: [K(R.end, 'prop:jet', 'WS', 16, 4, 46, {push: 1.04})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
