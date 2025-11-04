import { useCFStore, ROWS, COLS } from '../store/store';

export const saveState = (reset = false) => {
  const { status, moves, winner } = useCFStore.getState();
  if (reset) {
    localStorage.setItem(
      'connect_four_state',
      JSON.stringify({ player_1: [], player_2: [], board_state: 'pending' })
    );
    return;
  }

  const player_1 = moves.filter(m => m.player === 'player_1').map(m => m.pos);
  const player_2 = moves.filter(m => m.player === 'player_2').map(m => m.pos);

  const state = { player_1, player_2, board_state: status, ...(winner ? { winner } : {}) };
  localStorage.setItem('connect_four_state', JSON.stringify(state));
};

export const restoreState = () => {
  const { setBoard, setStatus, setCurrent, setMoves, setWinner } = useCFStore.getState();
  const saved = localStorage.getItem('connect_four_state');
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    if (parsed.board_state && parsed.board_state !== 'waiting') {
      const board = Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => {
          if (parsed.player_1?.some(([pr, pc]: number[]) => pr === r && pc === c)) return 'player_1';
          if (parsed.player_2?.some(([pr, pc]: number[]) => pr === r && pc === c)) return 'player_2';
          return null;
        })
      );
      setBoard(board);
      setStatus(parsed.board_state);
      setMoves([
        ...(parsed.player_1 || []).map(([r, c]: number[]) => ({ player: 'player_1', pos: [r, c] })),
        ...(parsed.player_2 || []).map(([r, c]: number[]) => ({ player: 'player_2', pos: [r, c] })),
      ]);
      if (parsed.winner) setWinner(parsed.winner);
      const total = (parsed.player_1.length + parsed.player_2.length) % 2;
      setCurrent(total === 0 ? 'player_1' : 'player_2');
    }
  } catch (err) {
    console.error('Failed to restore:', err);
  }
};

export const clearState = () => localStorage.removeItem('connect_four_state');
