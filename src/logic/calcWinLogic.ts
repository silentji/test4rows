import { useCFStore } from '../store/store';
import { checkWinPure } from './gameCore';
import { saveState } from './storageLogic';

export function checkWin(board: any[][], row: number, col: number, player: any): void {
  const { setStatus, setWinner } = useCFStore.getState();

  const win = checkWinPure(board, row, col, player);
  if (win) {
    setStatus('win');
    setWinner(win);
    saveState();
  } else if (board.every((r) => r.every((cell) => cell !== null))) {
    setStatus('draw');
    saveState();
  }
}
