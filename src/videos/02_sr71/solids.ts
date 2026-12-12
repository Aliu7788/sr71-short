type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-9.6, 9.8, 1.5, 3.1, -0.8, 0.8, 'jet hull'], [-9.4, -1.5, 1.6, 3.0, -2.7, 2.7, 'jet engines'], [-40, 28, 0, 9.6, -20.5, -13.9, 'hangar']];
export const LOGIC_SOLIDS: Box[] = [[-9.6, 9.8, 0, 3.1, -0.9, 0.9, 'jet'], [-40, 28, 0, 9.6, -20.5, -13.9, 'hangar']];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
