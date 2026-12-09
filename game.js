const canvas = document.querySelector("#penguin-game");

if (canvas) {
  const ctx = canvas.getContext("2d");
  const scoreElement = document.querySelector("#game-score");
  const bestElement = document.querySelector("#game-best");
  const overlay = document.querySelector("#game-overlay");
  const overlayTitle = document.querySelector("#game-overlay-title");
  const overlayText = document.querySelector("#game-overlay-text");
  const donationLink = document.querySelector("#game-donation-link");
  const startButton = document.querySelector("#game-start");

  const gridSize = 20;
  const cellSize = canvas.width / gridSize;
  let penguins;
  let food;
  let direction;
  let queuedDirection;
  let score;
  let bestScore = Number(localStorage.getItem("penguinSnakeBest") || 0);
  let gameTimer = null;
  let running = false;
  let swipeStart = null;

  bestElement.textContent = bestScore;

  const resetGame = () => {
    penguins = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    queuedDirection = { x: 1, y: 0 };
    score = 0;
    scoreElement.textContent = "0";
    placeFood();
  };

  const placeFood = () => {
    let position;
    do {
      position = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize),
        type: ["fish", "squid", "krill"][Math.floor(Math.random() * 3)]
      };
    } while (penguins.some((part) => part.x === position.x && part.y === position.y));
    food = position;
  };

  const drawIce = () => {
    ctx.fillStyle = "#dcecf3";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#c5dce6";
    ctx.lineWidth = 1;
    for (let i = 1; i < gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }
  };

  const drawPenguin = (part, isHead) => {
    const cx = part.x * cellSize + cellSize / 2;
    const cy = part.y * cellSize + cellSize / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(direction.y, direction.x) + Math.PI / 2);

    ctx.fillStyle = isHead ? "#2b3038" : "#3d424a";
    ctx.beginPath();
    ctx.ellipse(0, 1, cellSize * 0.42, cellSize * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fffaf1";
    ctx.beginPath();
    ctx.ellipse(0, 4, cellSize * 0.27, cellSize * 0.31, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHead) {
      ctx.fillStyle = "#f4b23e";
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(-5, -18);
      ctx.lineTo(5, -18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  const drawFood = () => {
    const cx = food.x * cellSize + cellSize / 2;
    const cy = food.y * cellSize + cellSize / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#702643";
    ctx.fillStyle = "#702643";

    if (food.type === "fish") {
      ctx.beginPath();
      ctx.ellipse(-2, 0, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(14, -6);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();
    } else if (food.type === "squid") {
      ctx.fillStyle = "#b64d78";
      ctx.beginPath();
      ctx.ellipse(0, -3, 7, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 4);
      ctx.quadraticCurveTo(-7, 12, -11, 10);
      ctx.moveTo(4, 4);
      ctx.quadraticCurveTo(7, 12, 11, 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#e98aa7";
      ctx.beginPath();
      ctx.arc(-5, 0, 4, 0, Math.PI * 2);
      ctx.arc(5, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#702643";
      ctx.beginPath();
      ctx.arc(-5, 0, 1.5, 0, Math.PI * 2);
      ctx.arc(5, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const draw = () => {
    drawIce();
    drawFood();
    penguins.forEach((part, index) => drawPenguin(part, index === 0));
  };

  const endGame = () => {
    running = false;
    window.clearInterval(gameTimer);
    gameTimer = null;
    overlayTitle.textContent = "Uh Oh";
    overlayText.textContent = "Your tail got caught, help your fellow penguins by checking out our donations page.";
    donationLink.hidden = false;
    startButton.textContent = "Play again";
    overlay.hidden = false;
  };

  const tick = () => {
    direction = queuedDirection;
    const head = penguins[0];
    const next = { x: head.x + direction.x, y: head.y + direction.y };

    if (next.x < 0 || next.x >= gridSize || next.y < 0 || next.y >= gridSize ||
        penguins.some((part) => part.x === next.x && part.y === next.y)) {
      endGame();
      return;
    }

    penguins.unshift(next);

    if (next.x === food.x && next.y === food.y) {
      score += 10;
      scoreElement.textContent = score;
      if (score > bestScore) {
        bestScore = score;
        bestElement.textContent = bestScore;
        localStorage.setItem("penguinSnakeBest", String(bestScore));
      }
      placeFood();
    } else {
      penguins.pop();
    }
    draw();
  };

  const setDirection = (nextDirection) => {
    if (!running) return;
    if (nextDirection.x + direction.x === 0 && nextDirection.y + direction.y === 0) return;
    queuedDirection = nextDirection;
  };

  const startGame = () => {
    window.clearInterval(gameTimer);
    resetGame();
    running = true;
    donationLink.hidden = true;
    overlay.hidden = true;
    draw();
    gameTimer = window.setInterval(tick, 145);
    canvas.focus();
  };

  startButton.addEventListener("click", startGame);

  const keyDirections = {
    ArrowUp: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    W: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
    S: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    A: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    d: { x: 1, y: 0 },
    D: { x: 1, y: 0 }
  };

  document.addEventListener("keydown", (event) => {
    if (keyDirections[event.key]) {
      event.preventDefault();
      setDirection(keyDirections[event.key]);
    }
  });

  document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      const directions = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
      };
      setDirection(directions[button.dataset.direction]);
    });
  });

  canvas.addEventListener("pointerdown", (event) => {
    swipeStart = { x: event.clientX, y: event.clientY };
  });

  canvas.addEventListener("pointerup", (event) => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection({ x: dx > 0 ? 1 : -1, y: 0 });
    } else {
      setDirection({ x: 0, y: dy > 0 ? 1 : -1 });
    }
  });

  resetGame();
  draw();
}
