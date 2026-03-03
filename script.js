const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');

const groundY = canvas.height - 40;
const gravity = 0.75;
const jumpVelocity = -14;

let bestScore = Number(localStorage.getItem('dinoBest') || 0);
let score = 0;
let gameSpeed = 6;
let frame = 0;
let started = false;
let gameOver = false;

const dino = {
  x: 70,
  y: groundY,
  width: 42,
  height: 46,
  velocityY: 0,
  onGround: true
};

const obstacles = [];

function resetGame() {
  score = 0;
  gameSpeed = 6;
  frame = 0;
  started = false;
  gameOver = false;
  dino.y = groundY;
  dino.velocityY = 0;
  dino.onGround = true;
  obstacles.length = 0;
  statusEl.textContent = 'Press Space to start';
}

function jump() {
  if (!dino.onGround || gameOver) return;
  if (!started) {
    started = true;
    statusEl.textContent = '';
  }
  dino.velocityY = jumpVelocity;
  dino.onGround = false;
}

function spawnObstacle() {
  const height = 28 + Math.random() * 30;
  const width = 18 + Math.random() * 18;
  obstacles.push({
    x: canvas.width + width,
    y: groundY + dino.height - height,
    width,
    height
  });
}

function checkCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function drawGround() {
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY + dino.height);
  ctx.lineTo(canvas.width, groundY + dino.height);
  ctx.stroke();

  for (let i = 0; i < canvas.width; i += 28) {
    const offset = ((frame * gameSpeed) / 2) % 28;
    ctx.fillStyle = '#bbb';
    ctx.fillRect(i - offset, groundY + dino.height + 7, 14, 2);
  }
}

function drawDino() {
  ctx.fillStyle = '#2f2f2f';
  ctx.fillRect(dino.x, dino.y, dino.width, dino.height);

  ctx.fillRect(dino.x + 30, dino.y + 8, 10, 10);
  ctx.clearRect(dino.x + 36, dino.y + 12, 2, 2);

  const legLift = Math.floor(frame / 6) % 2 === 0 ? 0 : 6;
  ctx.fillRect(dino.x + 4, dino.y + dino.height, 10, 10 - legLift);
  ctx.fillRect(dino.x + 25, dino.y + dino.height, 10, 10 - (6 - legLift));
}

function drawObstacle(obstacle) {
  ctx.fillStyle = '#1f1f1f';
  ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

  ctx.fillRect(obstacle.x - 4, obstacle.y + 10, 4, 10);
  ctx.fillRect(obstacle.x + obstacle.width, obstacle.y + 14, 4, 12);
}

function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  frame += 1;

  if (started && !gameOver) {
    dino.velocityY += gravity;
    dino.y += dino.velocityY;

    if (dino.y >= groundY) {
      dino.y = groundY;
      dino.velocityY = 0;
      dino.onGround = true;
    }

    if (frame % Math.max(40, 120 - Math.floor(gameSpeed * 6)) === 0) {
      spawnObstacle();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];
      obstacle.x -= gameSpeed;

      if (checkCollision(dino, obstacle)) {
        gameOver = true;
        statusEl.textContent = 'Game over! Press Restart or Space';
      }

      if (obstacle.x + obstacle.width < 0) {
        obstacles.splice(i, 1);
        score += 1;
        gameSpeed += 0.08;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem('dinoBest', String(bestScore));
    }
  }

  drawGround();
  drawDino();
  obstacles.forEach(drawObstacle);

  scoreEl.textContent = String(score);
  bestEl.textContent = String(bestScore);

  requestAnimationFrame(update);
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowUp') {
    event.preventDefault();

    if (gameOver) {
      resetGame();
      started = true;
      statusEl.textContent = '';
      jump();
      return;
    }

    jump();
  }
});

canvas.addEventListener('pointerdown', () => {
  if (gameOver) {
    resetGame();
    started = true;
    statusEl.textContent = '';
  }
  jump();
});

restartBtn.addEventListener('click', () => {
  resetGame();
});

resetGame();
update();
