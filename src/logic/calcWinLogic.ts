import { useCFStore, Player, Cell, ROWS, COLS } from '../store/store';
import { saveState } from './storageLogic';

export function checkWin(board: Cell[][], row: number, col: number, player: Player): void {
  const { setStatus, setWinner } = useCFStore.getState();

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

      setStatus('win');
      setWinner({ who: player, positions });
      saveState();
      return;
    }
  }

  if (board.every((r) => r.every((cell) => cell !== null))) {
    setStatus('draw');
    saveState();
  }
}
