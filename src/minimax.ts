import { Board } from './board.ts';

export class Minimax {
  static readonly DEFAULT_SEARCH_DEPTH = 5;
  static readonly MIN_SEARCH_DEPTH = 1;
  static readonly MAX_SEARCH_DEPTH = 10;

  private static readonly WIN_SCORE = 100000;
  private static readonly CENTER_WEIGHT = 3;
  private static readonly CENTER_COLUMN = Math.floor(Board.COLUMNS / 2);
  private static readonly CENTER_FIRST_COLUMNS = Array.from(
    { length: Board.COLUMNS },
    (_, index) => {
      const distance = Math.ceil(index / 2);
      return index % 2 === 0
        ? Minimax.CENTER_COLUMN + distance
        : Minimax.CENTER_COLUMN - distance;
    },
  ).filter((column) => column >= 0 && column < Board.COLUMNS);

  static validateDepth(depth: number): void {
    if (
      !Number.isInteger(depth) ||
      depth < Minimax.MIN_SEARCH_DEPTH ||
      depth > Minimax.MAX_SEARCH_DEPTH
    ) {
      throw new RangeError(
        `Search depth must be between ${Minimax.MIN_SEARCH_DEPTH} and ${Minimax.MAX_SEARCH_DEPTH}.`,
      );
    }
  }

  static findComputerMove(board: Board, depth = Minimax.DEFAULT_SEARCH_DEPTH): number {
    Minimax.validateDepth(depth);

    const moves = Minimax.getOrderedMoves(board);
    if (moves.length === 0) return -1;

    let bestScore = -Infinity;
    let bestMove = moves[0];

    for (const column of moves) {
      const row = board.dropDisc(column, Board.Player.COMPUTER);
      const score = Minimax.minimax(board, depth - 1, -Infinity, Infinity, false);
      board.undoDisc(row, column);

      if (score > bestScore) {
        bestScore = score;
        bestMove = column;
      }
    }

    return bestMove;
  }

  private static getOrderedMoves(board: Board): number[] {
    const validMoves = new Set(board.getValidMoves());
    return Minimax.CENTER_FIRST_COLUMNS.filter((column) => validMoves.has(column));
  }

  private static minimax(
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    maximizing: boolean,
  ): number {
    const winner = board.checkWinner();
    if (winner === Board.Player.COMPUTER) return Minimax.WIN_SCORE + depth;
    if (winner === Board.Player.HUMAN) return -Minimax.WIN_SCORE - depth;

    const moves = Minimax.getOrderedMoves(board);
    if (depth === 0 || moves.length === 0) return Minimax.evaluateBoard(board);

    if (maximizing) {
      let value = -Infinity;
      for (const column of moves) {
        const row = board.dropDisc(column, Board.Player.COMPUTER);
        value = Math.max(value, Minimax.minimax(board, depth - 1, alpha, beta, false));
        board.undoDisc(row, column);
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      return value;
    }

    let value = Infinity;
    for (const column of moves) {
      const row = board.dropDisc(column, Board.Player.HUMAN);
      value = Math.min(value, Minimax.minimax(board, depth - 1, alpha, beta, true));
      board.undoDisc(row, column);
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return value;
  }

  private static evaluateBoard(board: Board): number {
    let score = 0;

    for (let row = 0; row < Board.ROWS; row += 1) {
      if (board.getCell(row, Minimax.CENTER_COLUMN) === Board.Player.COMPUTER) {
        score += Minimax.CENTER_WEIGHT;
      }
      if (board.getCell(row, Minimax.CENTER_COLUMN) === Board.Player.HUMAN) {
        score -= Minimax.CENTER_WEIGHT;
      }
    }

    return score;
  }
}