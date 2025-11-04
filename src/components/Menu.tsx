import { useCFStore } from '../store/store';
import { exitGame } from '../logic/boardLogic';

export default function CFMenu() {
  const { setShowMenu } = useCFStore();

  return (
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
  );
}
