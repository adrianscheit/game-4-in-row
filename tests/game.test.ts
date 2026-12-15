import { describe, expect, test } from 'bun:test';
import { Board } from '../src/board.ts';
import { Game } from '../src/game.ts';
import { Minimax } from '../src/minimax.ts';

describe('Game', () => {
  test('stores the starter and chosen search depth', () => {
    const game = new Game(Board.Player.HUMAN, 7);

    expect(game.startingPlayer).toBe(Board.Player.HUMAN);
    expect(game.searchDepth).toBe(7);
    expect(game.board.getValidMoves()).toHaveLength(Board.COLUMNS);
    expect(game.outcome).toBeNull();
    expect(game.isOver).toBe(false);
  });

  test('rejects unsupported search depths', () => {
    expect(() => new Game(Board.Player.HUMAN, Minimax.MAX_SEARCH_DEPTH + 1)).toThrow(RangeError);
  });

  test('makes the computer opening move when it starts', () => {
    const game = new Game(Board.Player.COMPUTER, 2);

    expect(game.board.getCell(Board.ROWS - 1, Math.floor(Board.COLUMNS / 2))).toBe(
      Board.Player.COMPUTER,
    );
    expect(game.outcome).toBeNull();
  });

  test('plays the human move and computer reply as one turn', () => {
    const game = new Game(Board.Player.HUMAN, 1);
    const result = game.playHumanMove(0);

    expect(result.kind).toBe('played');
    if (result.kind !== 'played') return;

    expect(game.board.getCell(Board.ROWS - 1, 0)).toBe(Board.Player.HUMAN);
    expect(result.computerColumn).not.toBeNull();
    expect(game.board.getCell(Board.ROWS - 1, result.computerColumn!)).toBe(Board.Player.COMPUTER);
    expect(result.outcome).toBeNull();
  });

  test('records a human win and rejects further moves', () => {
    const game = new Game(Board.Player.HUMAN, 1);
    for (let move = 0; move < 3; move += 1) {
      expect(game.playHumanMove(0).kind).toBe('played');
    }

    const winningTurn = game.playHumanMove(0);
    expect(winningTurn).toEqual({
      kind: 'played',
      computerColumn: null,
      outcome: Board.Player.HUMAN,
    });
    expect(game.isOver).toBe(true);
    expect(game.playHumanMove(1)).toEqual({ kind: 'game-over', outcome: Board.Player.HUMAN });
  });

  test('does not make a computer move after an invalid human move', () => {
    const game = new Game(Board.Player.HUMAN, 1);
    const result = game.playHumanMove(-1);

    expect(result).toEqual({ kind: 'invalid-move' });
    expect(game.board.getValidMoves()).toHaveLength(Board.COLUMNS);
  });

  test('tracks whose turn it is and the last move', () => {
    const game = new Game(Board.Player.HUMAN, 1);

    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
    expect(game.turn).toBe(Board.Player.HUMAN);
    expect(game.lastMove).toBeNull();

    game.playHumanMoveOnly(0);
    expect(game.currentPlayer).toBe(Board.Player.COMPUTER);
    expect(game.lastMove).toEqual({
      row: Board.ROWS - 1,
      column: 0,
      player: Board.Player.HUMAN,
    });

    game.playComputerMove();
    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
  });
});