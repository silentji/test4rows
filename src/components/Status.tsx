import { useCFStore } from '../store/store';

export default function CFStatus() {
  const { current, status, winner } = useCFStore();

  return (
    <h1 className={`cf-status ${current} ${status}`}>
      {status === 'waiting' && 'Press Play'}
      {status === 'pending' && `${current === 'player_1' ? 'Player 1' : 'Player 2'}'s turn`}
      {status === 'win' &&
        `${winner?.who === 'player_1' ? 'Player 1' : 'Player 2'} wins!`}
      {status === 'draw' && 'Draw!'}
    </h1>
  );
}
