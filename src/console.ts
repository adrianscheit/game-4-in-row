import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { Board } from './board.ts';
import { Game } from './game.ts';
import { Minimax } from './minimax.ts';

function printBoard(board: Board): void {
  console.log('  1 2 3 4 5 6 7');
  for (let row = 0; row < Board.ROWS; row += 1) {
    const cells = Array.from({ length: Board.COLUMNS }, (_, column) => board.getCell(row, column));
    console.log('  ' + cells.map((cell) => cell === Board.Player.HUMAN ? 'X' : cell === Board.Player.COMPUTER ? 'O' : '-').join(' '));
  }
}

function printOutcome(outcome: Game.Outcome): void {
  if (outcome === Board.Player.HUMAN) console.log('You win!');
  else if (outcome === Board.Player.COMPUTER) console.log('Computer wins!');
  else console.log('Draw!');
}

async function main(): Promise<void> {
  const rl = readline.createInterface({ input, output });

  console.log('Four in a Row — you are X');

  try {
    let starter: Board.Player;
    while (true) {
      const answer = (await rl.question('Who should start? (human/computer): ')).trim().toLowerCase();
      if (answer === 'human') {
        starter = Board.Player.HUMAN;
        break;
      }
      if (answer === 'computer') {
        starter = Board.Player.COMPUTER;
        break;
      }
      console.log('Please enter human or computer.');
    }

    let searchDepth = Minimax.DEFAULT_SEARCH_DEPTH;
    while (true) {
      const answer = (await rl.question(
        `Computer search depth (${Minimax.MIN_SEARCH_DEPTH}-${Minimax.MAX_SEARCH_DEPTH}, Enter for default ${Minimax.DEFAULT_SEARCH_DEPTH}): `,
      )).trim();
      if (answer === '') break;

      const selectedDepth = Number(answer);
      if (
        Number.isInteger(selectedDepth) &&
        selectedDepth >= Minimax.MIN_SEARCH_DEPTH &&
        selectedDepth <= Minimax.MAX_SEARCH_DEPTH
      ) {
        searchDepth = selectedDepth;
        break;
      }

      console.log(`Enter a whole number from ${Minimax.MIN_SEARCH_DEPTH} to ${Minimax.MAX_SEARCH_DEPTH}, or press Enter.`);
    }

    const game = new Game();
    game.start(starter, searchDepth);

    if (game.outcome !== null) {
      printBoard(game.board);
      printOutcome(game.outcome);
    }

    while (!game.isOver) {
      printBoard(game.board);

      let column: number | null = null;
      while (column === null) {
        const answer = await rl.question('Choose a column (1-7): ');
        const selection = Number(answer);
        if (!Number.isInteger(selection) || selection < 1 || selection > Board.COLUMNS) {
          console.log('Choose a whole number from 1 to 7.');
          continue;
        }
        column = selection - 1;
      }

      const turn = game.playHumanMove(column);
      if (turn.kind === 'invalid-move') {
        console.log('That column is full.');
        continue;
      }
      if (turn.kind === 'game-over') {
        printBoard(game.board);
        printOutcome(turn.outcome);
        break;
      }

      printBoard(game.board);
      if (turn.outcome !== null) {
        printOutcome(turn.outcome);
      }
    }
  } finally {
    rl.close();
  }
}

await main();