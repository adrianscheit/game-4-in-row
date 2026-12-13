import { describe, expect, test } from 'bun:test';
import { Board } from '../src/board.ts';

function emptyCells(): Board.Cell[][] {
  return Array.from({ length: Board.ROWS }, () => Array<Board.Cell>(Board.COLUMNS).fill(Board.EMPTY));
}

describe('Board', () => {
  test('creates an empty 6 by 7 board', () => {
    const board = new Board();
    const cells = Array.from({ length: Board.ROWS }, (_, row) =>
      Array.from({ length: Board.COLUMNS }, (_, column) => board.getCell(row, column))
    );
    expect(cells).toHaveLength(Board.ROWS);
    expect(cells.every((row) => row.length === Board.COLUMNS)).toBe(true);
    expect(cells.flat().every((cell) => cell === Board.EMPTY)).toBe(true);
  });

  test('copies initial cells and rejects invalid dimensions', () => {
    const initialCells = emptyCells();
    initialCells[Board.ROWS - 1][0] = Board.Player.HUMAN;
    const board = new Board(initialCells);
    initialCells[Board.ROWS - 1][0] = Board.Player.COMPUTER;

    expect(board.getCell(Board.ROWS - 1, 0)).toBe(Board.Player.HUMAN);
    expect(() => new Board([[Board.EMPTY]])).toThrow(RangeError);
  });

  test('drops a disc into the lowest empty row', () => {
    const board = new Board();
    expect(board.dropDisc(3, Board.Player.HUMAN)).toBe(5);
    expect(board.dropDisc(3, Board.Player.COMPUTER)).toBe(4);
  });

  test('rejects invalid and full columns', () => {
    const board = new Board();
    expect(board.dropDisc(-1, Board.Player.HUMAN)).toBe(-1);
    expect(board.dropDisc(Board.COLUMNS, Board.Player.HUMAN)).toBe(-1);

    for (let row = 0; row < Board.ROWS; row += 1) {
      expect(board.dropDisc(0, Board.Player.HUMAN)).toBe(Board.ROWS - row - 1);
    }
    expect(board.dropDisc(0, Board.Player.COMPUTER)).toBe(-1);
  });

  test('detects horizontal, vertical, and diagonal wins', () => {
    const board = new Board();
    [0, 1, 2, 3].forEach((column) => board.dropDisc(column, Board.Player.HUMAN));
    expect(board.checkWinner()).toBe(Board.Player.HUMAN);

    const verticalCells = emptyCells();
    [Board.Player.HUMAN, Board.Player.HUMAN, Board.Player.HUMAN, Board.Player.HUMAN].forEach((_, rowOffset) => {
      verticalCells[Board.ROWS - 1 - rowOffset][2] = Board.Player.HUMAN;
    });
    expect(new Board(verticalCells).checkWinner()).toBe(Board.Player.HUMAN);

    const diagonalCells = emptyCells();
    diagonalCells[5][0] = Board.Player.COMPUTER;
    diagonalCells[5][1] = Board.Player.HUMAN;
    diagonalCells[4][1] = Board.Player.COMPUTER;
    diagonalCells[5][2] = Board.Player.HUMAN;
    diagonalCells[4][2] = Board.Player.HUMAN;
    diagonalCells[3][2] = Board.Player.COMPUTER;
    diagonalCells[5][3] = Board.Player.HUMAN;
    diagonalCells[4][3] = Board.Player.HUMAN;
    diagonalCells[3][3] = Board.Player.HUMAN;
    diagonalCells[2][3] = Board.Player.COMPUTER;
    expect(new Board(diagonalCells).checkWinner()).toBe(Board.Player.COMPUTER);
  });

  test('reports valid moves and full boards', () => {
    const board = new Board();
    expect(board.getValidMoves()).toEqual(Array.from({ length: Board.COLUMNS }, (_, column) => column));

    const full = new Board(
      Array.from({ length: Board.ROWS }, () => Array<Board.Cell>(Board.COLUMNS).fill(Board.Player.HUMAN)),
    );
    expect(full.isFull()).toBe(true);
  });
});