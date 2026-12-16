import { describe, expect, test } from 'bun:test';
import { Board } from '../src/board.ts';
import { Game } from '../src/game.ts';
import { Minimax } from '../src/minimax.ts';

function startGame(starter: Board.Player, depth = 1): Game {
  const game = new Game();
  game.start(starter, depth);
  return game;
}

describe('Game', () => {
  test('uses a default constructor and starts in parameter-selection status', () => {
    const game = new Game();

    expect(game.status).toBe(Game.Status.STARTING);
    expect(game.currentPlayer).toBeNull();
    expect(game.searchDepth).toBe(Minimax.DEFAULT_SEARCH_DEPTH);
    expect(game.board.getValidMoves()).toHaveLength(Board.COLUMNS);
  });

  test('starts a human game and stores the chosen search depth', () => {
    const game = startGame(Board.Player.HUMAN, 7);

    expect(game.status).toBe(Game.Status.HUMAN_TURN);
    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
    expect(game.searchDepth).toBe(7);
    expect(game.outcome).toBeNull();
    expect(game.isOver).toBe(false);
  });

  test('rejects unsupported search depths', () => {
    const game = new Game();

    expect(() => game.start(Board.Player.HUMAN, Minimax.MAX_SEARCH_DEPTH + 1)).toThrow(RangeError);
  });

  test('rejects an invalid starting player', () => {
    const game = new Game();

    expect(() => game.start(99 as Board.Player, 1)).toThrow(RangeError);
  });

  test('makes the computer opening move and finishes setup', () => {
    const game = startGame(Board.Player.COMPUTER, 2);

    expect(game.board.getCell(Board.ROWS - 1, Math.floor(Board.COLUMNS / 2))).toBe(
      Board.Player.COMPUTER,
    );
    expect(game.status).toBe(Game.Status.HUMAN_TURN);
    expect(game.outcome).toBeNull();
  });

  test('allows start exactly once per Game instance', () => {
    const game = startGame(Board.Player.HUMAN, 1);

    expect(() => game.start(Board.Player.COMPUTER, 1)).toThrow(Error);

    const newGame = new Game();
    expect(newGame.status).toBe(Game.Status.STARTING);
    expect(() => newGame.start(Board.Player.COMPUTER, 1)).not.toThrow();
  });

  test('plays the human move and computer reply as one turn', () => {
    const game = startGame(Board.Player.HUMAN);
    const result = game.playHumanMove(0);

    expect(result.kind).toBe('played');
    if (result.kind !== 'played') return;

    expect(game.board.getCell(Board.ROWS - 1, 0)).toBe(Board.Player.HUMAN);
    expect(result.computerColumn).not.toBeNull();
    expect(game.board.getCell(Board.ROWS - 1, result.computerColumn!)).toBe(Board.Player.COMPUTER);
    expect(result.outcome).toBeNull();
  });

  test('records a human win and rejects further moves', () => {
    const game = startGame(Board.Player.HUMAN);
    for (let move = 0; move < 3; move += 1) {
      expect(game.playHumanMove(0).kind).toBe('played');
    }

    const winningTurn = game.playHumanMove(0);
    expect(winningTurn).toEqual({
      kind: 'played',
      computerColumn: null,
      outcome: Board.Player.HUMAN,
    });
    expect(game.status).toBe(Game.Status.HUMAN_WON);
    expect(game.isOver).toBe(true);
    expect(game.playHumanMove(1)).toEqual({ kind: 'game-over', outcome: Board.Player.HUMAN });
  });

  test('does not make a computer move after an invalid human move', () => {
    const game = startGame(Board.Player.HUMAN);
    const result = game.playHumanMove(-1);

    expect(result).toEqual({ kind: 'invalid-move' });
    expect(game.board.getValidMoves()).toHaveLength(Board.COLUMNS);
  });

  test('tracks whose turn it is and the last move', () => {
    const game = startGame(Board.Player.HUMAN);

    expect(game.status).toBe(Game.Status.HUMAN_TURN);
    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
    expect(game.lastMove).toBeNull();

    game.playHumanMoveOnly(0);
    expect(game.status).toBe(Game.Status.COMPUTER_TURN);
    expect(game.currentPlayer).toBe(Board.Player.COMPUTER);
    expect(game.lastMove).toEqual({
      row: Board.ROWS - 1,
      column: 0,
      player: Board.Player.HUMAN,
    });

    game.playComputerMove();
    expect(game.status).toBe(Game.Status.HUMAN_TURN);
    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
  });

  test('game status and outcome after human move', () => {
    const game = startGame(Board.Player.HUMAN);
    game.playHumanMove(0);

    expect(game.status).toBe(Game.Status.HUMAN_TURN);
    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
    expect(game.outcome).toBeNull();
  });

  test('game status and outcome after computer move', () => {
    const game = startGame(Board.Player.HUMAN);
    game.playHumanMoveOnly(0);
    game.playComputerMove();

    expect(game.status).toBe(Game.Status.HUMAN_TURN);
    expect(game.currentPlayer).toBe(Board.Player.HUMAN);
    expect(game.outcome).toBeNull();
    expect(game.isOver).toBe(false);
  });

  test('game status and outcome when human wins', () => {
    const game = startGame(Board.Player.HUMAN);
    for (let move = 0; move < 4; move += 1) {
      game.playHumanMove(0);
    }

    expect(game.status).toBe(Game.Status.HUMAN_WON);
    expect(game.outcome).toBe(Board.Player.HUMAN);
    expect(game.isOver).toBe(true);
  });

  test('game status and outcome when computer wins', () => {
    const game = startGame(Board.Player.HUMAN);
    for (let row = Board.ROWS - 1; row >= Board.ROWS - 4; row -= 1) {
      game.board.dropDisc(6, Board.Player.COMPUTER);
    }

    game.playHumanMoveOnly(0);

    expect(game.status).toBe(Game.Status.COMPUTER_WON);
    expect(game.outcome).toBe(Board.Player.COMPUTER);
    expect(game.isOver).toBe(true);
  });

  test('a new Game instance provides a clean setup state', () => {
    const finishedGame = startGame(Board.Player.HUMAN);
    finishedGame.playHumanMove(0);

    const newGame = new Game();
    expect(newGame.status).toBe(Game.Status.STARTING);
    expect(newGame.outcome).toBeNull();
    expect(newGame.lastMove).toBeNull();
    expect(newGame.board.getValidMoves()).toHaveLength(Board.COLUMNS);
  });
});