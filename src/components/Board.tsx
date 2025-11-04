import React from 'react';
import { useCFStore, ROWS, COLS } from '../store/store';
import { dropDisc } from '../logic/boardLogic';

export default function CFBoard() {
  const {
    board,
    current,
    selectedCol,
    setSelectedCol,
    status,
    showMenu,
    fallingSet,
    winner,
  } = useCFStore();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (status !== 'pending') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const col = Math.min(COLS - 1, Math.max(0, Math.floor((x / rect.width) * COLS)));
    setSelectedCol(col);
  };

  return (
    <div className={`cf-playground ${showMenu ? 'blurred' : ''}`}>
      <div className="cf-ghost-row">
        {Array.from({ length: COLS }).map((_, cIdx) => (
          <div
            key={cIdx}
            className="cf-ghost-cell"
            onMouseEnter={() => setSelectedCol(cIdx)}
          >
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
                      className={`disc ${cell} ${isFalling ? 'falling' : ''} ${
                        isWinning ? 'winning' : ''
                      }`}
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
              const sorted = [...winner.positions].sort();
              const start = sorted[0];
              const end = sorted[sorted.length - 1];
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
  );
}
