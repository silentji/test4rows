import React, { useState, useEffect, useRef } from 'react';
import './ConnectFour.css';

type Player = 'player_1' | 'player_2';
type Cell = null | Player;

const ROWS = 6;
const COLS = 7;

export default function ConnectFour() {
  const [board, setBoard] = useState<Cell[][]>(
    Array.from({ length: ROWS }, () => Array(COLS).fill(null))
  );
  const [current, setCurrent] = useState<Player>('player_1');
  const [selectedCol, setSelectedCol] = useState(0);
  const [status, setStatus] = useState<'waiting' | 'pending' | 'win' | 'draw'>('waiting');
  const [winner, setWinner] = useState<{ who: Player; positions: [number, number][] } | null>(null);
  const [fallingSet, setFallingSet] = useState<Record<string, true>>({});
  const [showMenu, setShowMenu] = useState(false);
  const [moves, setMoves] = useState<{ player: Player; pos: [number, number] }[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('connect_four_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.board_state && parsed.board_state !== 'waiting') {
          setBoard(
            Array.from({ length: ROWS }, (_, r) =>
              Array.from({ length: COLS }, (_, c) => {
                if (parsed.player_1?.some(([pr, pc]: number[]) => pr === r && pc === c)) return 'player_1';
                if (parsed.player_2?.some(([pr, pc]: number[]) => pr === r && pc === c)) return 'player_2';
                return null;
              })
            )
          );
          setStatus(parsed.board_state);
          if (parsed.player_1 || parsed.player_2) {
            const restoredMoves = [
              ...(parsed.player_1?.map(([r, c]: number[]) => ({ player: 'player_1', pos: [r, c] as [number, number] })) || []),
              ...(parsed.player_2?.map(([r, c]: number[]) => ({ player: 'player_2', pos: [r, c] as [number, number] })) || []),
            ];
            setMoves(restoredMoves);
          }
          if (parsed.winner) {
            setWinner(parsed.winner);
          }
          setCurrent((parsed.player_1.length+parsed.player_2.length)%2 === 0 ? 'player_1' : 'player_2');
        }
      } catch (err) {
        console.error('Failed to restore state:', err);
      }
    }
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.focus();
    }
  }, [status, showMenu]);

  const startGame = () => {
    setStatus('pending');
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
    setCurrent('player_1');
    setWinner(null);
    setShowMenu(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (status !== 'pending') return;
    const boardRect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - boardRect.left;
    const col = Math.min(COLS - 1, Math.max(0, Math.floor((x / boardRect.width) * COLS)));
    setSelectedCol(col);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (status !== 'pending') return;
    if (e.key === 'Escape') { setShowMenu(!showMenu); }
    if (showMenu) return;

    if (e.key === 'ArrowLeft') {
      setSelectedCol((c) => (c > 0 ? c - 1 : c));
    } else if (e.key === 'ArrowRight') {
      setSelectedCol((c) => (c < COLS - 1 ? c + 1 : c));
    } else if (e.key === 'Enter' || e.key === ' ') {
      dropDisc(selectedCol);
    }
  };

  const dropDisc = (col: number) => {
    if (status !== 'pending' || showMenu) return;
    const newBoard = board.map((row) => [...row]);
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
        setCurrent((cur) => (cur === 'player_1' ? 'player_2' : 'player_1'));
        return;
      }
    }
  };

  const checkWin = (board: Cell[][], row: number, col: number, player: Player) => {
    const directions = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];

    for (let [dr, dc] of directions) {
      let positions: [number, number][] = [[row, col]];

      for (let dir of [-1, 1]) {
        let r = row + dr * dir;
        let c = col + dc * dir;
        while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
          positions.push([r, c]);
          r += dr * dir;
          c += dc * dir;
        }
      }

      if (positions.length >= 4) {
        setStatus('win');
        setWinner({ who: player, positions });
        return;
      }
    }

    if (board.every((r) => r.every((cell) => cell))) {
      setStatus('draw');
    }
  };

  const undoTurn = () => {
    if (status !== 'pending' || moves.length === 0) return;

    const lastMove = moves[moves.length - 1];
    const [r, c] = lastMove.pos;

    const cellId = `cell-${r}-${c}`;
    const discEl = document.getElementById(cellId);

    if (discEl) {
      discEl.classList.add('removing');
      setTimeout(() => {
        const newBoard = board.map((row) => [...row]);
        newBoard[r][c] = null;
        setBoard(newBoard);

        setMoves((prev) => prev.slice(0, -1));
        setCurrent(lastMove.player);
        setWinner(null);
        setStatus('pending');
      }, 100);
    } else {
      const newBoard = board.map((row) => [...row]);
      newBoard[r][c] = null;
      setBoard(newBoard);
      setMoves((prev) => prev.slice(0, -1));
      setCurrent(lastMove.player);
    }
  };

  const restartGame = () => {
    if (status === 'waiting') return;
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
    setStatus('pending');
    setWinner(null);
    setCurrent('player_1');
    setFallingSet({});
    setMoves([]);
    localStorage.setItem(
      'connect_four_state',
      JSON.stringify({
        player_1: [],
        player_2: [],
        board_state: 'pending',
      })
    );
    setShowMenu(false);
  };

  const exitGame = () => {
    localStorage.removeItem('connect_four_state');
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
    setStatus('waiting');
    setWinner(null);
    setCurrent('player_1');
    setFallingSet({});
    setMoves([]);
    setShowMenu(false);
  };

  useEffect(() => {
    const player_1_moves = moves.filter((m) => m.player === 'player_1').map((m) => m.pos);
    const player_2_moves = moves.filter((m) => m.player === 'player_2').map((m) => m.pos);

    const state = {
      player_1: player_1_moves,
      player_2: player_2_moves,
      board_state: status,
      ...(winner ? { winner } : {}),
    };
    localStorage.setItem('connect_four_state', JSON.stringify(state));
  }, [moves, board, status, winner]);

  return (
    <div
      className="cf-container"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      ref={containerRef}
    >
      <h1 className={`cf-status ${current} ${status}`}>
        {status === 'waiting' && 'Press Play'}
        {status === 'pending' && `${current === 'player_1' ? 'Player 1' : 'Player 2'}'s turn`}
        {status === 'win' && `${winner?.who === 'player_1' ? 'Player 1' : 'Player 2'} wins!`}
        {status === 'draw' && 'Draw!'}
      </h1>

      <div className="cf-topbar">
        <button className="cf-btn" onClick={undoTurn}>
          <img alt="undo" src="/icons/undo.svg" />
        </button>
        <button className="cf-btn" onClick={restartGame}>
          <img alt="restart" src="/icons/restart.svg" />
        </button>
        <button className="cf-btn" onClick={() => setShowMenu(true)}>
          <img alt="settings" src="/icons/settings.svg" />
        </button>
      </div>

      {status === 'pending' || status === 'win' ? (
        <div className={`cf-playground ${showMenu ? 'blurred' : ''}`}>
          <div className="cf-ghost-row">
            {Array.from({ length: COLS }).map((_, cIdx) => (
              <div key={cIdx} className="cf-ghost-cell" onMouseEnter={() => setSelectedCol(cIdx)}>
                {selectedCol === cIdx && <div className={`disc ${current}`}></div>}
              </div>
            ))}
          </div>

          <div
            className="cf-board"
            onMouseMove={handleMouseMove}
            onClick={() => dropDisc(selectedCol)}
          >
            {board.map((row, rIdx) => (
              <div key={rIdx} className="cf-row">
                {row.map((cell, cIdx) => {
                  const key = `${rIdx}-${cIdx}`;
                  const isFalling = Boolean(fallingSet[key]);
                  const isWinning =
                    winner?.positions.some(([r, c]) => r === rIdx && c === cIdx) ?? false;
                  return (
                    <div key={cIdx} className="cf-cell">
                      {cell && (
                        <div
                          id={`cell-${rIdx}-${cIdx}`}
                          className={`disc ${cell} ${isFalling ? 'falling' : ''}
                            ${isWinning ? 'winning' : ''}`}
                        />
                      )}
                      {!cell && <div className="cf-dot"></div>}
                    </div>
                  );
                })}
              </div>
            ))}

            {winner && (
              <svg className="cf-win-line">
                {(() => {
                  const [start, end] = [
                    winner.positions.sort()[0],
                    winner.positions.sort()[winner.positions.length - 1],
                  ];
                  const cellW = 100 / COLS;
                  const cellH = 100 / ROWS;

                  const x1 = (start[1] + 0.5) * cellW;
                  const y1 = (start[0] + 0.5) * cellH;
                  const x2 = (end[1] + 0.5) * cellW;
                  const y2 = (end[0] + 0.5) * cellH;

                  return (
                    <line
                      x1={`${x1}%`}
                      y1={`${y1}%`}
                      x2={`${x2}%`}
                      y2={`${y2}%`}
                      className="cf-win-stroke"
                    />
                  );
                })()}
              </svg>
            )}
          </div>
        </div>
      ) : (
        <button className="cf-play-btn" onClick={startGame}>
          Play
        </button>
      )}

      {showMenu && (
        <div className="cf-menu-overlay">
          <div className="cf-menu">
            <button className="cf-menu-btn" onClick={() => setShowMenu(false)}>
              Resume
            </button>
            <button className="cf-menu-btn" onClick={exitGame}>
              Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
