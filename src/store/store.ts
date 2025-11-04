import { create } from 'zustand';

export type Player = 'player_1' | 'player_2';
export type Cell = null | Player;
export type Status = 'waiting' | 'pending' | 'win' | 'draw';
export type Move = { player: Player; pos: [number, number] };
export type Winner = { who: Player; positions: [number, number][] } | null;

export const ROWS = 6;
export const COLS = 7;

type Setter<T> = (value: T | ((prev: T) => T)) => void;

interface CFState {
  board: Cell[][];
  setBoard: Setter<Cell[][]>;

  current: Player;
  setCurrent: Setter<Player>;

  selectedCol: number;
  setSelectedCol: Setter<number>;

  status: Status;
  setStatus: Setter<Status>;

  winner: Winner;
  setWinner: Setter<Winner>;

  fallingSet: Record<string, true>;
  setFallingSet: Setter<Record<string, true>>;

  showMenu: boolean;
  setShowMenu: Setter<boolean>;

  moves: Move[];
  setMoves: Setter<Move[]>;

  resetGame: () => void;
}

export const useCFStore = create<CFState>((set) => ({
  board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
  setBoard: (value) =>
    set((state) => ({
      board:
        typeof value === 'function'
          ? (value as (prev: Cell[][]) => Cell[][])(state.board)
          : value,
    })),

  current: 'player_1',
  setCurrent: (value) =>
    set((state) => ({
      current:
        typeof value === 'function'
          ? (value as (prev: Player) => Player)(state.current)
          : value,
    })),

  selectedCol: 0,
  setSelectedCol: (value) =>
    set((state) => ({
      selectedCol:
        typeof value === 'function'
          ? (value as (prev: number) => number)(state.selectedCol)
          : value,
    })),

  status: 'waiting',
  setStatus: (value) =>
    set((state) => ({
      status:
        typeof value === 'function'
          ? (value as (prev: Status) => Status)(state.status)
          : value,
    })),

  winner: null,
  setWinner: (value) =>
    set((state) => ({
      winner:
        typeof value === 'function'
          ? (value as (prev: Winner) => Winner)(state.winner)
          : value,
    })),

  fallingSet: {},
  setFallingSet: (value) =>
    set((state) => ({
      fallingSet:
        typeof value === 'function'
          ? (value as (prev: Record<string, true>) => Record<string, true>)(state.fallingSet)
          : value,
    })),

  showMenu: false,
  setShowMenu: (value) =>
    set((state) => ({
      showMenu:
        typeof value === 'function'
          ? (value as (prev: boolean) => boolean)(state.showMenu)
          : value,
    })),

  moves: [],
  setMoves: (value) =>
    set((state) => ({
      moves:
        typeof value === 'function'
          ? (value as (prev: Move[]) => Move[])(state.moves)
          : value,
    })),

  resetGame: () =>
    set(() => ({
      board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      current: 'player_1',
      selectedCol: 0,
      status: 'pending',
      winner: null,
      fallingSet: {},
      showMenu: false,
      moves: [],
    })),
}));
