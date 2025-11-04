import { useCFStore, ROWS, COLS } from '../store/store';
import { checkWin } from './calcWinLogic';
import { saveState, clearState } from './storageLogic';

export const dropDisc = (col: number) => {
  const {
    board,
    current,
    status,
    showMenu,
    setBoard,
    setFallingSet,
    setMoves,
    setCurrent,
  } = useCFStore.getState();

  if (status !== 'pending' || showMenu) return;
  const newBoard = board.map((r) => [...r]);

  for (let r = ROWS - 1; r >= 0; r--) {
    if (!newBoard[r][col]) {
      newBoard[r][col] = current;
      setBoard(newBoard);

      const key = `${r}-${col}`;
      setFallingSet((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setFallingSet((prev) => {
          const copy = { ...prev };
          delete copy[key];
          return copy;
        });
      }, 500);
      setMoves((prev) => [...prev, { player: current, pos: [r, col] }]);
      checkWin(newBoard, r, col, current);
      setCurrent(current === 'player_1' ? 'player_2' : 'player_1');
      saveState();
      return;
    }
  }
};

export const undoTurn = () => {
  const { board, moves, setBoard, setMoves, setCurrent, setWinner, setStatus, status } = useCFStore.getState();
  if (status !== 'pending' || moves.length === 0) return;

  const last = moves[moves.length - 1];
  const [r, c] = last.pos;

  const discEl = document.getElementById(`cell-${r}-${c}`);
  if (discEl) discEl.classList.add('removing');

  setTimeout(() => {
    const newBoard = board.map((row) => [...row]);
    newBoard[r][c] = null;
    setBoard(newBoard);
    setMoves(moves.slice(0, -1));
    setCurrent(last.player);
    setWinner(null);
    setStatus('pending');
    saveState();
  }, 100);
};

export const restartGame = () => {
  const { setBoard, setStatus, setWinner, setCurrent, setFallingSet, setMoves, setShowMenu } = useCFStore.getState();
  setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
  setStatus('pending');
  setWinner(null);
  setCurrent('player_1');
  setFallingSet({});
  setMoves([]);
  setShowMenu(false);
  saveState(true);
};

export const exitGame = () => {
  const { setBoard, setStatus, setWinner, setCurrent, setFallingSet, setMoves, setShowMenu } = useCFStore.getState();
  clearState();
  setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
  setStatus('waiting');
  setWinner(null);
  setCurrent('player_1');
  setFallingSet({});
  setMoves([]);
  setShowMenu(false);
  saveState(false);
};
