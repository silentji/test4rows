import { useCFStore } from '../store/store';
import { undoTurn, restartGame } from '../logic/boardLogic';

export default function CFTopbar() {
  const { setShowMenu } = useCFStore();

  return (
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
  );
}
