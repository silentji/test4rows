import { createEmptyBoard, dropDiscPure, GameState } from '../logic/gameCore';

type Player = 'player_1' | 'player_2';
type Winner = { who: Player; positions: [number, number][] };
type BoardState = 'waiting' | 'pending' | 'win' | 'draw';

export interface StepState {
  player_1: [number, number][];
  player_2: [number, number][];
  board_state: BoardState;
  winner?: Winner;
}

/**
 * Симулирует партию по массиву ходов и возвращает объект с состоянием после каждого шага:
 * step_0 - начальное состояние,
 * step_1 - состояние после первого хода, ...
 *
 * Правила:
 * - Ходы идут по очереди
 * - Если столбец переполнен — ход игнорируется.
 * - После нахождения победителя дальнейшие ходы не изменяют состояние.
 */
export function validator(moves: number[]): Record<string, StepState> {
  const result: Record<string, StepState> = {};

  result['step_0'] = {
    player_1: [],
    player_2: [],
    board_state: 'waiting',
  };

  let state: GameState = {
    board: createEmptyBoard(),
    moves: [],
    status: moves.length > 0 ? 'pending' : 'waiting',
    winner: null,
    current: 'player_1',
  };

  const extractPositions = (s: GameState) => {
    const p1: [number, number][] = [];
    const p2: [number, number][] = [];
    for (const m of s.moves) {
      if (m.player === 'player_1') p1.push(m.pos);
      else p2.push(m.pos);
    }
    return { p1, p2 };
  };

  for (let i = 0; i < moves.length; i++) {
    const col = moves[i];
    
    if (state.winner) {
      const { p1, p2 } = extractPositions(state);
      result[`step_${i + 1}`] = {
        player_1: [...p1],
        player_2: [...p2],
        board_state: 'win',
        winner: state.winner as Winner,
      };
      continue;
    }

    if (typeof col !== 'number' || col < 0 || col > 6) {
      const { p1, p2 } = extractPositions(state);
      result[`step_${i + 1}`] = {
        player_1: [...p1],
        player_2: [...p2],
        board_state: state.status,
        ...(state.winner ? { winner: state.winner as Winner } : {}),
      };
      continue;
    }

    const newState = dropDiscPure(state, col);
    state = newState;

    const { p1, p2 } = extractPositions(state);
    const entry: StepState = {
      player_1: [...p1],
      player_2: [...p2],
      board_state: state.status,
    };
    if (state.winner) entry.winner = state.winner as Winner;

    result[`step_${i + 1}`] = entry;
  }

  return result;
}
