import { Board } from './board.ts';
import { Minimax } from './minimax.ts';

export class Game {
  readonly board = new Board();
  readonly startingPlayer: Board.Player;
  readonly searchDepth: number;
  private finalOutcome: Game.Outcome | null = null;

  constructor(startingPlayer: Board.Player, searchDepth = Minimax.DEFAULT_SEARCH_DEPTH) {
    Minimax.validateDepth(searchDepth);
    this.startingPlayer = startingPlayer;
    this.searchDepth = searchDepth;

    if (startingPlayer === Board.Player.COMPUTER) this.playComputerMove();
  }

  get outcome(): Game.Outcome | null {
    return this.finalOutcome;
  }

  get isOver(): boolean {
    return this.finalOutcome !== null;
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
    if (this.board.dropDisc(column, Board.Player.HUMAN) === -1) {
      return { kind: 'invalid-move' };
    }

    this.updateOutcome();
    if (this.finalOutcome !== null) {
      return { kind: 'played', computerColumn: null, outcome: this.finalOutcome };
    }

    return { kind: 'played', computerColumn: null, outcome: null };
  }

  playComputerMove(): number | null {
    const column = Minimax.findComputerMove(this.board, this.searchDepth);
    if (column === -1) {
      this.updateOutcome();
      return null;
    }

    this.board.dropDisc(column, Board.Player.COMPUTER);
    this.updateOutcome();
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

  export type TurnResult =
    | { kind: 'invalid-move' }
    | { kind: 'game-over'; outcome: Outcome }
    | { kind: 'played'; computerColumn: number | null; outcome: Outcome | null };
}