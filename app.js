
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

/* =========================
   ROYAL CHESS ENGINE
========================= */

const game = new Chess();

const boardElement = document.getElementById("chessboard");
const turnIndicator = document.getElementById("turnIndicator");
const dialogue = document.getElementById("kingDialogue");
const mouth = document.getElementById("kingMouth");

const gameMode = document.getElementById("gameMode");
const difficulty = document.getElementById("difficulty");

let selectedSquare = null;
let legalMoves = [];
let flipped = false;
let thinking = false;
let lastMove = null;

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];

const symbols = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",

  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟"
};

/* =========================
   KING DIALOGUE
========================= */

function kingSpeak(message) {
  dialogue.textContent = message;

  mouth.classList.add("talking");

  clearTimeout(kingSpeak.timer);

  kingSpeak.timer = setTimeout(() => {
    mouth.classList.remove("talking");
  }, Math.min(4500, message.length * 65));
}

function randomKingMessage() {
  const messages = [
    "Jangan remehkan kekuatan seorang raja!",
    "Hmm... langkah yang menarik.",
    "Kau harus berpikir lebih jauh!",
    "Papan ini adalah wilayah kekuasaanku!",
    "Berani sekali kau menantangku!",
    "Mari kita lihat kemampuanmu."
  ];

  return messages[Math.floor(Math.random() * messages.length)];
}

/* =========================
   DRAW CHESSBOARD
========================= */

function renderBoard() {
  boardElement.innerHTML = "";

  const ranks = flipped
    ? [1, 2, 3, 4, 5, 6, 7, 8]
    : [8, 7, 6, 5, 4, 3, 2, 1];

  const columns = flipped
    ? [...files].reverse()
    : files;

  for (let rank of ranks) {
    for (let file of columns) {
      const squareName = file + rank;
      const square = document.createElement("div");

      const fileIndex = files.indexOf(file);
      const isLight = (fileIndex + rank) % 2 === 0;

      square.className = "square " +
        (isLight ? "light" : "dark");

      square.dataset.square = squareName;

      if (
        lastMove &&
        (lastMove.from === squareName ||
         lastMove.to === squareName)
      ) {
        square.classList.add("last-move");
      }

      if (selectedSquare === squareName) {
        square.classList.add("selected");
      }

      const piece = game.get(squareName);

      if (piece) {
        const pieceElement = document.createElement("span");

        pieceElement.className =
          "piece " +
          (piece.color === "w" ? "white" : "black");

        pieceElement.textContent =
          symbols[piece.color + piece.type];

        square.appendChild(pieceElement);
      }

      const moveHere = legalMoves.find(
        move => move.to === squareName
      );

      if (moveHere) {
        square.classList.add(
          moveHere.captured
            ? "legal-capture"
            : "legal-move"
        );
      }

      square.addEventListener("click", () => {
        handleSquareClick(squareName);
      });

      boardElement.appendChild(square);
    }
  }

  updateTurn();
}

/* =========================
   TURN DISPLAY
========================= */

function updateTurn() {
  if (game.isCheckmate()) {
    turnIndicator.textContent = "Skakmat!";
    return;
  }

  if (game.isDraw()) {
    turnIndicator.textContent = "Pertandingan seri";
    return;
  }

  turnIndicator.textContent =
    game.turn() === "w"
      ? "Giliran emas"
      : "Giliran hitam";

  if (game.isCheck()) {
    turnIndicator.textContent += " — SKAK!";
  }
}

/* =========================
   SQUARE SELECTION
========================= */

function handleSquareClick(squareName) {
  if (thinking || game.isGameOver()) return;

  if (
    gameMode.value === "ai" &&
    game.turn() === "b"
  ) {
    return;
  }

  const piece = game.get(squareName);

  if (selectedSquare) {
    const chosenMove = legalMoves.find(
      move => move.to === squareName
    );

    if (chosenMove) {
      makeMove(chosenMove);
      return;
    }
  }

  if (piece && piece.color === game.turn()) {
    selectedSquare = squareName;

    legalMoves = game.moves({
      square: squareName,
      verbose: true
    });

    renderBoard();
    return;
  }

  selectedSquare = null;
  legalMoves = [];
  renderBoard();
}

/* =========================
   MAKE MOVE
========================= */

function makeMove(move) {
  try {
    const result = game.move({
      from: move.from,
      to: move.to,
      promotion: "q"
    });

    if (!result) return;

    lastMove = {
      from: result.from,
      to: result.to
    };

    selectedSquare = null;
    legalMoves = [];

    renderBoard();

    if (game.isCheckmate()) {
      kingSpeak("SKAKMAT! Pertandingan telah berakhir!");
      return;
    }

    if (game.isDraw()) {
      kingSpeak("Pertandingan berakhir seri.");
      return;
    }

    if (result.color === "w") {
      kingSpeak(randomKingMessage());
    } else {
      kingSpeak("Aku sudah melangkah. Giliranmu!");
    }

    if (game.isCheck()) {
      kingSpeak("SKAK! Rajamu sedang terancam!");
    }

    if (
      gameMode.value === "ai" &&
      game.turn() === "b"
    ) {
      setTimeout(makeAIMove, 500);
    }

  } catch (error) {
    console.error("Move error:", error);
  }
}

/* =========================
   AI EVALUATION
========================= */

const pieceValues = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

function evaluatePosition(position) {
  let score = 0;

  const board = position.board();

  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;

      const value = pieceValues[piece.type];

      score += piece.color === "b"
        ? value
        : -value;
    }
  }

  return score;
}

function minimax(position, depth, alpha, beta) {
  if (depth === 0 || position.isGameOver()) {
    if (position.isCheckmate()) {
      return position.turn() === "b"
        ? -100000 - depth
        : 100000 + depth;
    }

    return evaluatePosition(position);
  }

  const maximizing = position.turn() === "b";

  let bestScore = maximizing
    ? -Infinity
    : Infinity;

  const moves = position.moves({ verbose: true });

  for (const move of moves) {
    const copy = new Chess(position.fen());

    copy.move({
      from: move.from,
      to: move.to,
      promotion: "q"
    });

    const score = minimax(
      copy,
      depth - 1,
      alpha,
      beta
    );

    if (maximizing) {
      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);
    } else {
      bestScore = Math.min(bestScore, score);
      beta = Math.min(beta, bestScore);
    }

    if (beta <= alpha) break;
  }

  return bestScore;
}

/* =========================
   AI MOVE
========================= */

function makeAIMove() {
  if (
    game.isGameOver() ||
    game.turn() !== "b"
  ) {
    return;
  }

  thinking = true;
  kingSpeak("Hmm... biarkan aku berpikir.");

  const moves = game.moves({ verbose: true });

  if (!moves.length) {
    thinking = false;
    return;
  }

  const level = difficulty.value;

  let chosenMove;

  if (level === "easy") {
    chosenMove =
      moves[Math.floor(Math.random() * moves.length)];

  } else {
    const depth = level === "hard" ? 2 : 1;

    let bestScore = -Infinity;
    const candidates = [];

    for (const move of moves) {
      const copy = new Chess(game.fen());

      copy.move({
        from: move.from,
        to: move.to,
        promotion: "q"
      });

      const score = minimax(
        copy,
        depth,
        -Infinity,
        Infinity
      );

      if (score > bestScore) {
        bestScore = score;
        candidates.length = 0;
        candidates.push(move);
      } else if (score === bestScore) {
        candidates.push(move);
      }
    }

    chosenMove =
      candidates[
        Math.floor(Math.random() * candidates.length)
      ];
  }

  thinking = false;

  if (chosenMove) {
    makeMove(chosenMove);
  }
}

/* =========================
   NEW GAME
========================= */

function newGame() {
  game.reset();

  selectedSquare = null;
  legalMoves = [];
  lastMove = null;
  thinking = false;

  renderBoard();

  kingSpeak("Pertandingan baru dimulai. Bersiaplah!");
}

/* =========================
   UNDO
========================= */

function undoMove() {
  if (thinking) return;

  if (game.history().length === 0) return;

  game.undo();

  if (
    gameMode.value === "ai" &&
    game.turn() === "b" &&
    game.history().length > 0
  ) {
    game.undo();
  }

  selectedSquare = null;
  legalMoves = [];

  const history = game.history({ verbose: true });
  const previous = history[history.length - 1];

  lastMove = previous
    ? { from: previous.from, to: previous.to }
    : null;

  renderBoard();

  kingSpeak("Silakan pikirkan langkahmu kembali.");
}

/* =========================
   BUTTON EVENTS
========================= */

document.getElementById("newGame")
  .addEventListener("click", newGame);

document.getElementById("startGame")
  .addEventListener("click", newGame);

document.getElementById("undoMove")
  .addEventListener("click", undoMove);

document.getElementById("flipBoard")
  .addEventListener("click", () => {
    flipped = !flipped;
    renderBoard();
  });

gameMode.addEventListener("change", () => {
  newGame();
});

/* =========================
   START
========================= */

renderBoard();

kingSpeak(
  "Selamat datang di Royal Chess! Tantang aku jika berani."
);
