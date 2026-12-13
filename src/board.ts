export class Board {
  static readonly ROWS = 6;
  static readonly COLUMNS = 7;
  static readonly EMPTY = 0;

  private readonly cells: Board.Cell[][];

  constructor(initialCells?: readonly (readonly Board.Cell[])[]) {
    if (
      initialCells &&
      (initialCells.length !== Board.ROWS || initialCells.some((row) => row.length !== Board.COLUMNS))
    ) {
      throw new RangeError(`A board must have ${Board.ROWS} rows and ${Board.COLUMNS} columns.`);
    }

    this.cells = initialCells
      ? initialCells.map((row) => [...row])
      : Array.from({ length: Board.ROWS }, () => Array<Board.Cell>(Board.COLUMNS).fill(Board.EMPTY));
  }

  getCell(row: number, column: number): Board.Cell {
    return this.cells[row][column];
  }

  getValidMoves(): number[] {
    return Array.from({ length: Board.COLUMNS }, (_, column) => column)
      .filter((column) => this.cells[0][column] === Board.EMPTY);
  }

  dropDisc(column: number, player: Board.Player): number {
    if (!Number.isInteger(column) || column < 0 || column >= Board.COLUMNS) return -1;

    for (let row = Board.ROWS - 1; row >= 0; row -= 1) {
      if (this.cells[row][column] === Board.EMPTY) {
        this.cells[row][column] = player;
        return row;
      }
    }

    return -1;
  }

  undoDisc(row: number, column: number): void {
    this.cells[row][column] = Board.EMPTY;
  }

  checkWinner(): Board.Cell {
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1]] as const;

    for (let row = 0; row < Board.ROWS; row += 1) {
      for (let column = 0; column < Board.COLUMNS; column += 1) {
        const player = this.cells[row][column];
        if (player === Board.EMPTY) continue;

        for (const [rowStep, columnStep] of directions) {
          const endRow = row + rowStep * 3;
          const endColumn = column + columnStep * 3;
          if (
            endRow < 0 ||
            endRow >= Board.ROWS ||
            endColumn < 0 ||
            endColumn >= Board.COLUMNS
          ) continue;

          if (
            this.cells[row + rowStep][column + columnStep] === player &&
            this.cells[row + rowStep * 2][column + columnStep * 2] === player &&
            this.cells[endRow][endColumn] === player
          ) {
            return player;
          }
        }
      }
    }

    return Board.EMPTY;
  }

  isFull(): boolean {
    return this.getValidMoves().length === 0;
  }
}

export namespace Board {
  export enum Player {
    HUMAN = 1,
    COMPUTER = 2,
  }

  export type Cell = typeof Board.EMPTY | Player;
}