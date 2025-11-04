import React, { useEffect, useRef } from 'react';
import { useCFStore, ROWS, COLS } from './store/store';
import { dropDisc } from './logic/boardLogic';
import { restoreState } from './logic/storageLogic';
import CFStatus from './components/Status';
import CFTopbar from './components/TopBar';
import CFBoard from './components/Board';
import CFMenu from './components/Menu';
import './ConnectFour.css';

export default function App() {
  const {
    status,
    showMenu,
    selectedCol,
    setSelectedCol,
    setShowMenu,
  } = useCFStore();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    restoreState();
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.focus();
    }
  }, [status, showMenu]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (status !== 'pending') return;

    if (e.key === 'Escape') {
      setShowMenu(!showMenu);
      return;
    }
    if (showMenu) return;

    if (e.key === 'ArrowLeft') {
      setSelectedCol((c) => (c > 0 ? c - 1 : c));
    } else if (e.key === 'ArrowRight') {
      setSelectedCol((c) => (c < COLS - 1 ? c + 1 : c));
    } else if (e.key === 'Enter' || e.key === ' ') {
      dropDisc(selectedCol);
    }
  };

  const startGame = () => {
    useCFStore.setState({
      status: 'pending',
      board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      current: 'player_1',
      winner: null,
      showMenu: false,
    });
  };

  return (
    <div className="cf-container" tabIndex={0} ref={containerRef} onKeyDown={handleKeyDown}>
      <CFStatus />
      <CFTopbar />

      {(status === 'waiting') ? (
        <button className="cf-play-btn" onClick={startGame}>
          Play
        </button>
      ) : (
        <CFBoard />
      )}
      
      {showMenu && <CFMenu />}
    </div>
  );
}
