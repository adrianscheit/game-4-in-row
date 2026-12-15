import { Board } from './board.ts';
import { Minimax } from './minimax.ts';

export class Game {
  readonly board = new Board();
  readonly startingPlayer: Board.Player;
  readonly searchDepth: number;
  private currentPlayerState: Board.Player;
  private lastMoveState: Game.LastMove | null = null;
  private finalOutcome: Game.Outcome | null = null;

  constructor(startingPlayer: Board.Player, searchDepth = Minimax.DEFAULT_SEARCH_DEPTH) {
    Minimax.validateDepth(searchDepth);
    this.startingPlayer = startingPlayer;
    this.searchDepth = searchDepth;
    this.currentPlayerState = startingPlayer;

    if (startingPlayer === Board.Player.COMPUTER) this.playComputerMove();
  }

  get outcome(): Game.Outcome | null {
    return this.finalOutcome;
  }

  get isOver(): boolean {
    return this.finalOutcome !== null;
  }

  get turn(): Board.Player {
    return this.currentPlayerState;
  }

  get currentPlayer(): Board.Player {
    return this.currentPlayerState;
  }

  get whoseTurn(): Board.Player {
    return this.currentPlayerState;
  }

  get lastMove(): Game.LastMove | null {
    return this.lastMoveState;
  }

  get currentTurn(): Board.Player {
    return this.currentPlayerState;
  }

  playHumanMove(column: number): Game.TurnResult {
    const humanTurn = this.playHumanMoveOnly(column);
    if (humanTurn.kind !== 'played' || humanTurn.outcome !== null) {
      return humanTurn;
    }

    const computerColumn = this.playComputerMove();
    return { kind: 'played', computerColumn, outcome: this.finalOutcome };
  }

  playHumanMoveOnly(column: number): Game.TurnResult {
    if (this.finalOutcome !== null) {
      return { kind: 'game-over', outcome: this.finalOutcome };
    }
    if (this.currentPlayerState !== Board.Player.HUMAN) {
      return { kind: 'invalid-move' };
    }

    const row = this.board.dropDisc(column, Board.Player.HUMAN);
    if (row === -1) {
      return { kind: 'invalid-move' };
    }

    this.lastMoveState = { row, column, player: Board.Player.HUMAN };
    this.updateOutcome();
    if (this.finalOutcome !== null) {
      return { kind: 'played', computerColumn: null, outcome: this.finalOutcome };
    }

    this.currentPlayerState = Board.Player.COMPUTER;
    return { kind: 'played', computerColumn: null, outcome: null };
  }

  playComputerMove(): number | null {
    if (this.finalOutcome !== null) return null;
    if (this.currentPlayerState !== Board.Player.COMPUTER) return null;

    const column = Minimax.findComputerMove(this.board, this.searchDepth);
    if (column === -1) {
      this.updateOutcome();
      return null;
    }

    const row = this.board.dropDisc(column, Board.Player.COMPUTER);
    this.lastMoveState = { row, column, player: Board.Player.COMPUTER };
    this.updateOutcome();
    if (this.finalOutcome === null) {
      this.currentPlayerState = Board.Player.HUMAN;
    }
    return column;
  }

  private updateOutcome(): void {
    const winner = this.board.checkWinner();
    if (winner !== Board.EMPTY) {
      this.finalOutcome = winner;
    } else if (this.board.isFull()) {
      this.finalOutcome = 'draw';
    }
  }
}

export namespace Game {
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