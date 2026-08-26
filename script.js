'use strict';

// WINNING_COMBOS, check, getNextPlayer, applyMove, createInitialState
// are provided by game.js, loaded before this script.

const cells    = document.querySelectorAll('.cell');
const status   = document.getElementById('status');
const restartBtn     = document.getElementById('restart');


const undoBtn = document.getElementById('undoBtn'); 
const redoBtn = document.getElementById('redoBtn');
let undoStack = [];
let redoStack = [];

let data = createInitialState();
const board = document.getElementById('board');

function render() {
  cells.forEach((cell, i) => {
    cell.textContent = data.board[i];
    cell.className   = 'cell' + (data.board[i] ? ` ${data.board[i].toLowerCase()}` : '');
    cell.disabled    = data.board[i] !== '' || data.gameOver;
  });
}

function setStatus(msg, cls = '') {
  status.textContent = msg;
  status.className   = 'status' + (cls ? ` ${cls}` : '');
}

function handleClick(e) {
  const idx = Number(e.currentTarget.dataset.index);
  if (data.board[idx] || data.gameOver) return;

  const nextBoard = applyMove(data.board, idx, data.current);
  if (!nextBoard) return;


  undoStack = [JSON.parse(JSON.stringify(data))];
  redoStack = [];


  data.board = nextBoard;
  render();

  // Animate the placed cell
  cells[idx].classList.add('placed');

  const result = check(data.board);

  if (result) {
    data.gameOver = true;
    if (result.winner) {
      result.combo.forEach(i => cells[i].classList.add('winning'));
      setStatus(`Player ${result.winner} wins!`, 'win');
    } else {
      setStatus("It's a draw!", 'draw');
    }
    // Disable all cells
    cells.forEach(c => (c.disabled = true));
    return;
  }

  data.current = getNextPlayer(data.current);
  setStatus(`Player ${data.current}'s turn`);
}





function undo() {
  if (undoStack.length === 0) return; 

  redoStack = [JSON.parse(JSON.stringify(data))];
  data = undoStack.pop();

  updateRedoUndo();
}

function redo() {
  if (redoStack.length === 0) return; 

  undoStack = [JSON.parse(JSON.stringify(data))];

  data = redoStack.pop();

  updateRedoUndo();
}


function updateRedoUndo() {
  render();
  cells.forEach(c => c.classList.remove('winning', 'placed')); 

  if (data.gameOver) {
    const result = check(data.board);
    if (result && result.winner) {
      result.combo.forEach(i => cells[i].classList.add('winning'));
      setStatus(`Player ${result.winner} wins!`, 'win');
    } else {
      setStatus("It's a draw!", 'draw');
    }
  } else {
    setStatus(`Player ${data.current}'s turn`);
  }
}





function restartGame() {
  data = createInitialState();

  undoStack = [];
  redoStack = [];
  cells.forEach(c => c.classList.remove('winning', 'placed'));

  render();
  setStatus(`Player ${data.current}'s turn`);
}

cells.forEach(cell => cell.addEventListener('click', handleClick));
restartBtn.addEventListener('click', restartGame);

undoBtn.addEventListener('click', undo);
redoBtn.addEventListener('click', redo);

// Initial render
render();
setStatus(`Player ${data.current}'s turn`);
