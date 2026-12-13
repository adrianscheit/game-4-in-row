import { Board } from '../src/board.ts';
import { Minimax } from '../src/minimax.ts';

const RUNS = 3;
const positions = [
  { name: 'opening', plies: 0, seed: 1 },
  { name: 'early', plies: 8, seed: 41 },
  { name: 'midgame', plies: 18, seed: 83 },
  { name: 'late', plies: 28, seed: 137 },
];
const depths = [...new Set([Minimax.DEFAULT_SEARCH_DEPTH, Minimax.MAX_SEARCH_DEPTH])];

function createPosition(targetPlies: number, seed: number): { board: Board; plies: number } {
  const board = new Board();
  let player = Board.Player.HUMAN;
  let randomState = seed;
  let plies = 0;

  while (plies < targetPlies) {
    const moves = board.getValidMoves();
    if (moves.length === 0) break;

    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    const startIndex = randomState % moves.length;
    let movePlayed = false;

    for (let offset = 0; offset < moves.length; offset += 1) {
      const column = moves[(startIndex + offset) % moves.length];
      const row = board.dropDisc(column, player);
      if (board.checkWinner() === Board.EMPTY) {
        player = player === Board.Player.HUMAN ? Board.Player.COMPUTER : Board.Player.HUMAN;
        plies += 1;
        movePlayed = true;
        break;
      }
      board.undoDisc(row, column);
    }

    if (!movePlayed) break;
  }

  return { board, plies };
}

function median(values: number[]): number {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

console.log(`Minimax benchmark: median of ${RUNS} runs; timings are informational, not test thresholds.`);

for (const position of positions) {
  const { board, plies } = createPosition(position.plies, position.seed);

  for (const depth of depths) {
    const durations: number[] = [];
    let move = -1;

    for (let run = 0; run < RUNS; run += 1) {
      const startedAt = performance.now();
      move = Minimax.findComputerMove(board, depth);
      durations.push(performance.now() - startedAt);
    }

    const fastest = Math.min(...durations);
    const slowest = Math.max(...durations);
    console.log(
      `${position.name} (${plies} plies), depth ${depth}: median ${median(durations).toFixed(2)} ms ` +
        `(min ${fastest.toFixed(2)}, max ${slowest.toFixed(2)}); move ${move + 1}`,
    );
  }
}