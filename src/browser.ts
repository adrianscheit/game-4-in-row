import { Board } from './board.ts';
import { Game } from './game.ts';
import { Minimax } from './minimax.ts';

const boardElementCandidate = document.querySelector<HTMLDivElement>('#board');
const columnControlsCandidate = document.querySelector<HTMLDivElement>('#column-controls');
const statusElementCandidate = document.querySelector<HTMLParagraphElement>('#status');
const newGameButtonCandidate = document.querySelector<HTMLButtonElement>('#new-game');
const starterDialogCandidate = document.querySelector<HTMLDialogElement>('#starter-dialog');
const searchDepthInputCandidate = document.querySelector<HTMLInputElement>('#search-depth');
const resultBannerCandidate = document.querySelector<HTMLElement>('#result-banner');
const resultIconCandidate = document.querySelector<HTMLSpanElement>('#result-icon');
const resultTitleCandidate = document.querySelector<HTMLHeadingElement>('#result-title');
const resultMessageCandidate = document.querySelector<HTMLParagraphElement>('#result-message');

if (
  !boardElementCandidate ||
  !columnControlsCandidate ||
  !statusElementCandidate ||
  !newGameButtonCandidate ||
  !starterDialogCandidate ||
  !searchDepthInputCandidate ||
  !resultBannerCandidate ||
  !resultIconCandidate ||
  !resultTitleCandidate ||
  !resultMessageCandidate
) {
  throw new Error('Game UI elements are missing from the page.');
}

const boardElement: HTMLDivElement = boardElementCandidate;
const columnControls: HTMLDivElement = columnControlsCandidate;
const statusElement: HTMLParagraphElement = statusElementCandidate;
const newGameButton: HTMLButtonElement = newGameButtonCandidate;
const starterDialog: HTMLDialogElement = starterDialogCandidate;
const searchDepthInput: HTMLInputElement = searchDepthInputCandidate;
const resultBanner: HTMLElement = resultBannerCandidate;
const resultIcon: HTMLSpanElement = resultIconCandidate;
const resultTitle: HTMLHeadingElement = resultTitleCandidate;
const resultMessage: HTMLParagraphElement = resultMessageCandidate;
searchDepthInput.min = String(Minimax.MIN_SEARCH_DEPTH);
searchDepthInput.max = String(Minimax.MAX_SEARCH_DEPTH);
searchDepthInput.step = '1';
searchDepthInput.required = true;

let game: Game = new Game();
let isComputerThinking = false;

function render(board: Board, lastMove: Game.LastMove | null = null): void {
  boardElement.replaceChildren();

  for (let rowIndex = 0; rowIndex < Board.ROWS; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < Board.COLUMNS; columnIndex += 1) {
      const player = board.getCell(rowIndex, columnIndex);
      const isLastMove = lastMove?.row === rowIndex && lastMove?.column === columnIndex;
      const cell = document.createElement('button');
      cell.className = `cell ${player === Board.Player.HUMAN ? 'human' : player === Board.Player.COMPUTER ? 'computer' : ''}${isLastMove ? ' last-move' : ''}`;
      cell.type = 'button';
      cell.disabled = true;
      cell.dataset.column = String(columnIndex);
      cell.textContent = player === Board.Player.HUMAN ? 'X' : player === Board.Player.COMPUTER ? 'O' : '';
      const occupant = player === Board.Player.HUMAN ? 'X, human' : player === Board.Player.COMPUTER ? 'O, computer' : 'empty';
      cell.setAttribute('aria-label', `Column ${columnIndex + 1}, row ${rowIndex + 1}: ${occupant}${isLastMove ? ', last move' : ''}`);
      boardElement.append(cell);
    }
  }
}

function renderColumnControls(): void {
  columnControls.replaceChildren();

  for (let columnIndex = 0; columnIndex < Board.COLUMNS; columnIndex += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'column-button';
    button.dataset.column = String(columnIndex);
    button.textContent = String(columnIndex + 1);
    button.setAttribute('aria-label', `Drop a disc in column ${columnIndex + 1}`);

    const columnFull = !game.board.getValidMoves().includes(columnIndex);
    button.disabled =
      game.status !== Game.Status.HUMAN_TURN || columnFull || isComputerThinking;
    columnControls.append(button);
  }
}

function showOutcome(outcome: Game.Outcome): void {
  if (outcome === Board.Player.HUMAN) {
    showResult('You win!', '🎉', 'Four in a row. Nicely played.', 'win');
  } else if (outcome === Board.Player.COMPUTER) {
    showResult('You lose!', '😔', 'The computer connected four.', 'loss');
  } else {
    showResult("It's a draw!", '🤝', 'The board is full.', 'draw');
  }
}

function showResult(
  title: string,
  icon: string,
  message: string,
  outcome: 'win' | 'loss' | 'draw',
): void {
  statusElement.textContent = title;
  resultTitle.textContent = title;
  resultIcon.textContent = icon;
  resultMessage.textContent = message;
  resultBanner.className = `result-banner ${outcome}`;
  resultBanner.hidden = false;
}

function renderGameState(): void {
  render(game.board, game.lastMove);
  renderColumnControls();

  if (game.outcome !== null) {
    showOutcome(game.outcome);
  } else if (game.status === Game.Status.HUMAN_TURN) {
    statusElement.textContent = `Your turn · Computer search depth: ${game.searchDepth}`;
  } else if (game.status === Game.Status.COMPUTER_TURN) {
    statusElement.textContent = `Computer is thinking… · Computer search depth: ${game.searchDepth}`;
  }
}

function startGame(starter: Board.Player, selectedDepth: number): void {
  game.start(starter, selectedDepth);
  isComputerThinking = false;
  boardElement.removeAttribute('aria-busy');
  resultBanner.hidden = true;
  resultBanner.className = 'result-banner';

  renderGameState();
}

function askWhoStarts(): void {
  game = new Game();
  isComputerThinking = false;
  resultBanner.hidden = true;
  resultBanner.className = 'result-banner';
  statusElement.textContent = 'Choose who starts';
  render(game.board, null);
  renderColumnControls();
  searchDepthInput.value = String(Minimax.DEFAULT_SEARCH_DEPTH);
  starterDialog.showModal();
}

columnControls.addEventListener('click', (event: MouseEvent) => {
  if (game.isOver || isComputerThinking || !(event.target instanceof Element)) return;

  const button = event.target.closest<HTMLButtonElement>('.column-button');
  if (!button || button.disabled) return;

  const column = Number(button.dataset.column);
  const turn = game.playHumanMoveOnly(column);
  if (turn.kind === 'invalid-move') {
    renderColumnControls();
    statusElement.textContent = `That column is full. · Computer search depth: ${game.searchDepth}`;
    return;
  }
  if (turn.kind === 'game-over') return;

  render(game.board, game.lastMove);
  renderColumnControls();
  if (turn.outcome !== null) {
    showOutcome(turn.outcome);
    return;
  }

  statusElement.textContent = `Computer is thinking… · Computer search depth: ${game.searchDepth}`;
  isComputerThinking = true;
  boardElement.setAttribute('aria-busy', 'true');
  renderColumnControls();

  requestAnimationFrame(() => {
    window.setTimeout(() => {
      game.playComputerMove();
      isComputerThinking = false;
      boardElement.removeAttribute('aria-busy');
      render(game.board, game.lastMove);
      renderColumnControls();

      if (game.outcome !== null) showOutcome(game.outcome);
      else statusElement.textContent = `Your turn · Computer search depth: ${game.searchDepth}`;
    }, 0);
  });
});

starterDialog.addEventListener('cancel', (event: Event) => {
  event.preventDefault();
});

starterDialog.addEventListener('close', () => {
  const selectedDepth = searchDepthInput.valueAsNumber;
  if (starterDialog.returnValue === 'human') startGame(Board.Player.HUMAN, selectedDepth);
  if (starterDialog.returnValue === 'computer') startGame(Board.Player.COMPUTER, selectedDepth);
});

newGameButton.addEventListener('click', askWhoStarts);

renderColumnControls();
askWhoStarts();