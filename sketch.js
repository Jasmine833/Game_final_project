const settingsText = '{"width": 400, "height": 450, "playerSpeed": 6}';
const settings = JSON.parse(settingsText);

const gameBox = document.getElementById("game-box");
const canvas = document.createElement("canvas");
canvas.width = settings.width;
canvas.height = settings.height;
gameBox.appendChild(canvas);
const ctx = canvas.getContext("2d");

let playerX = 175;
let playerY = 400;
let playerWidth = 50;
let playerHeight = 20;

let items = [];
let score = 0;
let bestScore = 0;
let isPlaying = false;
let gameOver = false;
let frameCount = 0;
let keys = {};

const scoreText = document.getElementById("score-text");
const bestText = document.getElementById("best-text");
const startBtn = document.getElementById("start-btn");

startBtn.addEventListener("click", startGame);

const saved = localStorage.getItem("starCatcherSave");
if (saved) {
  const data = JSON.parse(saved);
  bestScore = data.bestScore;
  bestText.textContent = "Best: " + bestScore;
}

window.addEventListener("keydown", (e) => {
  keys[e.key] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});
canvas.addEventListener("mousemove", (e) => {
  if (isPlaying && !gameOver) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    playerX = Math.max(0, Math.min(canvas.width - playerWidth, mouseX - playerWidth / 2));
  }
});

function startGame() {
  score = 0;
  items = [];
  playerX = 175;
  isPlaying = true;
  gameOver = false;
  frameCount = 0;
  scoreText.textContent = "Score: 0";
}

function endGame() {
  gameOver = true;
  if (score > bestScore) {
    bestScore = score;
    bestText.textContent = "Best: " + bestScore;
    localStorage.setItem("starCatcherSave", JSON.stringify({ bestScore: bestScore }));
  }
}

function addNewItem() {
  const itemType = Math.random() < 0.6 ? "star" : "block";
  items.push({
    x: 20 + Math.random() * (canvas.width - 40),
    y: 0,
    speed: 3 + Math.random() * 2,
    type: itemType
  });
}

function movePlayer() {
  if (keys["ArrowLeft"]) {
    playerX -= settings.playerSpeed;
  }
  if (keys["ArrowRight"]) {
    playerX += settings.playerSpeed;
  }
  playerX = Math.max(0, Math.min(canvas.width - playerWidth, playerX));
}

function showMessage(textToShow) {
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(textToShow, canvas.width / 2, canvas.height / 2);
}

function gameLoop() {
  ctx.fillStyle = "rgb(15, 20, 40)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!isPlaying) {
    showMessage("Click Start Game to Play!");
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameOver) {
    showMessage("Game Over! Final Score: " + score);
    requestAnimationFrame(gameLoop);
    return;
  }

  frameCount++;
  movePlayer();

  ctx.fillStyle = "rgb(0, 200, 255)";
  ctx.fillRect(playerX, playerY, playerWidth, playerHeight);

  if (frameCount % 40 === 0) {
    addNewItem();
  }

  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    item.y += item.speed;

    if (item.type === "star") {
      ctx.fillStyle = "rgb(255, 216, 3)";
      ctx.beginPath();
      ctx.arc(item.x, item.y, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgb(255, 70, 70)";
      ctx.fillRect(item.x - 12, item.y - 12, 24, 24);
    }

    const hitX = item.x > playerX && item.x < playerX + playerWidth;
    const hitY = item.y + 10 > playerY && item.y - 10 < playerY + playerHeight;

    if (hitX && hitY) {
      if (item.type === "star") {
        score += 10;
        scoreText.textContent = "Score: " + score;
        items.splice(i, 1);
      } else {
        endGame();
      }
    } else if (item.y > canvas.height) {
      items.splice(i, 1);
    }
  }

  requestAnimationFrame(gameLoop);
}

gameLoop();
