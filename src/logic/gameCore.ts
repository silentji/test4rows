import { Player, Cell, Status, Move, Winner, ROWS, COLS } from '../store/store';

export function createEmptyBoard(): Cell[][] {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

export interface GameState {
  board: Cell[][];
  moves: Move[];
  status: Status;
  winner: Winner;
  current: Player;
}

export function checkWinPure(board: Cell[][], row: number, col: number, player: Player): Winner {
  const directions: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (const [dr, dc] of directions) {
    const positions: [number, number][] = [[row, col]];

    for (const dir of [-1, 1] as const) {
      let r = row + dr * dir;
      let c = col + dc * dir;
      while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        positions.push([r, c]);
        r += dr * dir;
        c += dc * dir;
      }
    }

    if (positions.length >= 4) {
      positions.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
      return { who: player, positions };
    }
  }

  return null;
}

export function dropDiscPure(state: GameState, col: number): GameState {
  if (state.status !== 'pending' || state.winner) return state;

  const newBoard = state.board.map((r) => [...r]);
  const current = state.current;

  for (let r = ROWS - 1; r >= 0; r--) {
    if (!newBoard[r][col]) {
      newBoard[r][col] = current;

      const newMove: Move = { player: current, pos: [r, col] };
      const newMoves = [...state.moves, newMove];

      const win = checkWinPure(newBoard, r, col, current);

      let newStatus: Status = 'pending';
      let newWinner: Winner = null;

      if (win) {
        newStatus = 'win';
        newWinner = win;
      } else if (newBoard.every((row) => row.every((cell) => cell !== null))) {
        newStatus = 'draw';
        newWinner = null;
      }

      const nextPlayer: Player = current === 'player_1' ? 'player_2' : 'player_1';

      return {
        board: newBoard,
        moves: newMoves,
        status: newStatus,
        winner: newWinner,
        current: nextPlayer,
      };
    }
  }

  return state;
}

/**
 * Простая симуляция последовательности ходов.
 * Возвращает финальное состояние.
 */
export function simulateGame(moves: number[]): GameState {
  let state: GameState = {
    board: createEmptyBoard(),
    moves: [],
    status: moves.length > 0 ? 'pending' : 'waiting',
    winner: null,
    current: 'player_1',
  };

  for (const col of moves) {
    if (typeof col !== 'number' || col < 0 || col >= COLS) continue;
    state = dropDiscPure(state, col);
  }

  return state;
}
