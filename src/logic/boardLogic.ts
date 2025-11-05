import { useCFStore, ROWS, COLS } from '../store/store';
import { dropDiscPure } from './gameCore'; // чистая логика, возвращает новый GameState
import { clearState, saveState } from './storageLogic';

export const dropDisc = (col: number) => {
  const state = useCFStore.getState();

  if (state.status !== 'pending' || state.showMenu) return;

  const { board, moves, current } = state;
  const inputState = {
    board,
    moves,
    status: state.status,
    winner: state.winner,
    current,
  };
  const simulated = dropDiscPure(inputState as any, col);

  if ((simulated.moves ?? []).length === (moves ?? []).length) return;

  const lastMove = simulated.moves[simulated.moves.length - 1];
  const [r, c] = lastMove.pos;
  const key = `${r}-${c}`;

  useCFStore.setState({
    board: simulated.board,
    moves: simulated.moves,
    current: simulated.current,
    status: simulated.status,
    winner: simulated.winner ?? null,
  });

  useCFStore.getState().setFallingSet((prev) => ({ ...(prev ?? {}), [key]: true }));

  setTimeout(() => {
    useCFStore.getState().setFallingSet((prev) => {
      const copy = { ...(prev ?? {}) };
      delete copy[key];
      return copy;
    });
  }, 500);

  saveState();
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
