import { validator } from './validator';

describe('validator()', () => {
  it('возвращает корректный начальный шаг', () => {
    const result = validator([]);
    expect(result.step_0.board_state).toBe('waiting');
    expect(result.step_0.player_1).toEqual([]);
    expect(result.step_0.player_2).toEqual([]);
  });

  it('добавляет первый ход игрока', () => {
    const result = validator([3]);
    const step1 = result.step_1;
    expect(step1.player_1).toContainEqual([5, 3]);
    expect(step1.player_2).toEqual([]);
    expect(step1.board_state).toBe('pending');
  });

  it('корректно чередует игроков', () => {
    const result = validator([3, 2, 3, 2]);
    expect(result.step_1.player_1.length).toBe(1);
    expect(result.step_2.player_2.length).toBe(1);
    expect(result.step_3.player_1.length).toBe(2);
    expect(result.step_4.player_2.length).toBe(2);
  });

  it('распознаёт горизонтальную победу', () => {
    const result = validator([0, 6, 1, 6, 2, 6, 3]);
    const last = result.step_7;
    expect(last.board_state).toBe('win');
    expect(last.winner?.who).toBe('player_1');
    expect(last.winner?.positions).toHaveLength(4);
  });

  it('распознаёт вертикальную победу', () => {
    const result = validator([0, 1, 0, 1, 0, 1, 0]);
    const last = result.step_7;
    expect(last.board_state).toBe('win');
    expect(last.winner?.who).toBe('player_1');
  });

  it('распознаёт диагональную победу', () => {
    const result = validator([0, 1, 1, 2, 2, 3, 2, 3, 3, 5, 3]);
    const last = Object.values(result).pop()!;
    expect(last.board_state).toBe('win');
    expect(last.winner?.who).toBe('player_1');
  });

  it('останавливает симуляцию после победы', () => {
    const result = validator([0, 6, 1, 6, 2, 6, 3, 4, 5, 6]);
    const winStep = Object.values(result).find((s) => s.board_state === 'win');
    const afterWin = Object.values(result).pop()!;
    expect(winStep).toBeDefined();
    expect(afterWin.board_state).toBe('win');
    expect(afterWin.winner).toEqual(winStep!.winner);
  });

  it('игнорирует недопустимые столбцы', () => {
    const result = validator([-1, 99, 3]);
    expect(Object.keys(result)).toHaveLength(4);
    const last = result.step_3;
    expect(last.player_1.length + last.player_2.length).toBe(1);
  });

  it('корректно обрабатывает заполненный столбец', () => {
    const moves = Array(10).fill(0);
    const result = validator(moves);
    const final = Object.values(result).pop()!;
    expect(final.player_1.length + final.player_2.length).toBeLessThanOrEqual(6);
  });
});
