import { Board } from './board.ts';
import { Minimax } from './minimax.ts';

export class Game {
  private boardState = new Board();
  private selectedSearchDepth = Minimax.DEFAULT_SEARCH_DEPTH;
  private gameStatus = Game.Status.STARTING;
  private lastMoveState: Game.LastMove | null = null;

  constructor() {}

  get board(): Board {
    return this.boardState;
  }

  get searchDepth(): number {
    return this.selectedSearchDepth;
  }

  start(startingPlayer: Board.Player, searchDepth: number): void {
    if (this.gameStatus !== Game.Status.STARTING) {
      throw new Error('Game can only be started from the STARTING status.');
    }

    if (
      startingPlayer !== Board.Player.HUMAN
      && startingPlayer !== Board.Player.COMPUTER
    ) {
      throw new RangeError('Starting player must be HUMAN or COMPUTER.');
    }

    Minimax.validateDepth(searchDepth);
    this.boardState = new Board();
    this.selectedSearchDepth = searchDepth;
    this.lastMoveState = null;

    if (startingPlayer === Board.Player.COMPUTER) {
      this.gameStatus = Game.Status.COMPUTER_TURN;
      this.playComputerMove();
    } else if (startingPlayer === Board.Player.HUMAN) {
      this.gameStatus = Game.Status.HUMAN_TURN;
    }
  }

  get status(): Game.Status {
    return this.gameStatus;
  }

  get outcome(): Game.Outcome | null {
    switch (this.gameStatus) {
      case Game.Status.HUMAN_WON:
        return Board.Player.HUMAN;
      case Game.Status.COMPUTER_WON:
        return Board.Player.COMPUTER;
      case Game.Status.DRAW:
        return 'draw';
      default:
        return null;
    }
  }

  get isOver(): boolean {
    return this.gameStatus === Game.Status.HUMAN_WON
      || this.gameStatus === Game.Status.COMPUTER_WON
      || this.gameStatus === Game.Status.DRAW;
  }

  get currentPlayer(): Board.Player | null {
    if (this.gameStatus === Game.Status.HUMAN_TURN) return Board.Player.HUMAN;
    if (this.gameStatus === Game.Status.COMPUTER_TURN) return Board.Player.COMPUTER;
    return null;
  }

  get lastMove(): Game.LastMove | null {
    return this.lastMoveState;
  }

  playHumanMove(column: number): Game.TurnResult {
    const humanTurn = this.playHumanMoveOnly(column);
    if (humanTurn.kind !== 'played' || humanTurn.outcome !== null) {
      return humanTurn;
    }

    const computerColumn = this.playComputerMove();
    return { kind: 'played', computerColumn, outcome: this.outcome };
  }

  playHumanMoveOnly(column: number): Game.TurnResult {
    if (this.isOver) {
      return { kind: 'game-over', outcome: this.outcome! };
    }
    if (this.gameStatus !== Game.Status.HUMAN_TURN) {
      return { kind: 'invalid-move' };
    }

    const row = this.board.dropDisc(column, Board.Player.HUMAN);
    if (row === -1) {
      return { kind: 'invalid-move' };
    }

    this.lastMoveState = { row, column, player: Board.Player.HUMAN };
    this.updateStatus();
    if (this.isOver) {
      return { kind: 'played', computerColumn: null, outcome: this.outcome };
    }

    this.gameStatus = Game.Status.COMPUTER_TURN;
    return { kind: 'played', computerColumn: null, outcome: null };
  }

  playComputerMove(): number | null {
    if (this.isOver) return null;
    if (this.gameStatus !== Game.Status.COMPUTER_TURN) return null;

    const column = Minimax.findComputerMove(this.board, this.searchDepth);
    if (column === -1) {
      this.updateStatus();
      return null;
    }

    const row = this.board.dropDisc(column, Board.Player.COMPUTER);
    this.lastMoveState = { row, column, player: Board.Player.COMPUTER };
    this.updateStatus();
    if (!this.isOver) {
      this.gameStatus = Game.Status.HUMAN_TURN;
    }
    return column;
  }

  private updateStatus(): void {
    const winner = this.board.checkWinner();
    if (winner === Board.Player.HUMAN) {
      this.gameStatus = Game.Status.HUMAN_WON;
    } else if (winner === Board.Player.COMPUTER) {
      this.gameStatus = Game.Status.COMPUTER_WON;
    } else if (this.board.isFull()) {
      this.gameStatus = Game.Status.DRAW;
    }
  }
}

export namespace Game {
  export enum Status {
    STARTING = 'starting',
    HUMAN_TURN = 'human-turn',
    COMPUTER_TURN = 'computer-turn',
    HUMAN_WON = 'human-won',
    COMPUTER_WON = 'computer-won',
    DRAW = 'draw',
  }

  export type Outcome = Board.Player | 'draw';

  export interface LastMove {
    row: number;
    column: number;
    player: Board.Player;
  }

  export type TurnResult =
    | { kind: 'invalid-move' }
    | { kind: 'game-over'; outcome: Outcome }
    | { kind: 'played'; computerColumn: number | null; outcome: Outcome | null };
}