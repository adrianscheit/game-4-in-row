import { describe, expect, test } from 'bun:test';
import { Board } from '../src/board.ts';
import { Minimax } from '../src/minimax.ts';

describe('computer player', () => {
  test('uses the default depth and rejects unsupported values', () => {
    expect(Minimax.findComputerMove(new Board())).toBe(
      Minimax.findComputerMove(new Board(), Minimax.DEFAULT_SEARCH_DEPTH),
    );
    expect(() => Minimax.findComputerMove(new Board(), Minimax.MIN_SEARCH_DEPTH - 1)).toThrow(RangeError);
    expect(() => Minimax.findComputerMove(new Board(), Minimax.MAX_SEARCH_DEPTH + 1)).toThrow(RangeError);
  });

  test('prefers the center column on an empty board', () => {
    const board = new Board();
    expect(Minimax.findComputerMove(board, 3)).toBe(3);
  });

  test('accepts the maximum search depth', () => {
    expect(Minimax.findComputerMove(new Board(), Minimax.MAX_SEARCH_DEPTH)).toBe(3);
  });

  test('takes a winning move', () => {
    const board = new Board();
    [0, 1, 2].forEach((column) => board.dropDisc(column, Board.Player.COMPUTER));
    expect(Minimax.findComputerMove(board, 4)).toBe(3);
  });

  test('blocks a direct human win without mutating the board', () => {
    const board = new Board();
    [0, 1, 2].forEach((column) => board.dropDisc(column, Board.Player.HUMAN));
    const originalBoard = Array.from({ length: Board.ROWS }, (_, row) =>
      Array.from({ length: Board.COLUMNS }, (_, column) => board.getCell(row, column))
    );

    expect(Minimax.findComputerMove(board, 4)).toBe(3);
    const currentBoard = Array.from({ length: Board.ROWS }, (_, row) =>
      Array.from({ length: Board.COLUMNS }, (_, column) => board.getCell(row, column))
    );
    expect(currentBoard).toEqual(originalBoard);
  });
});