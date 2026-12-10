const settingsText = '{"width": 400, "height": 450, "playerSpeed": 6}';
const settings = JSON.parse(settingsText);

let playerX = 175;
let playerY = 400;
let playerWidth = 50;
let playerHeight = 20;

let items = [];
let score = 0;
let bestScore = 0;
let isPlaying = false;
let gameOver = false;

const scoreText = document.getElementById("score-text");
const bestText = document.getElementById("best-text");
const startBtn = document.getElementById("start-btn");

startBtn.addEventListener("click", startGame);

function setup() {
  let canvas = createCanvas(settings.width, settings.height);
  canvas.parent("game-box");

  let saved = localStorage.getItem("starCatcherSave");
  if (saved) {
    let data = JSON.parse(saved);
    bestScore = data.bestScore;
    bestText.textContent = "Best: " + bestScore;
  }
}

function draw() {
  background(15, 20, 40);

  if (isPlaying === false) {
    showMessage("Click Start Game to Play!");
    return;
  }

  if (gameOver === true) {
    showMessage("Game Over! Final Score: " + score);
    return;
  }

  movePlayer();
  fill(0, 200, 255);
  rect(playerX, playerY, playerWidth, playerHeight);

  if (frameCount % 40 === 0) {
    addNewItem();
  }

  for (let i = items.length - 1; i >= 0; i--) {
    let item = items[i];
    item.y = item.y + item.speed;

    if (item.type === "star") {
      fill(255, 216, 3);
      circle(item.x, item.y, 20);
    } else {
      fill(255, 70, 70);
      rect(item.x - 12, item.y - 12, 24, 24);
    }
    
    let hitX = item.x > playerX && item.x < playerX + playerWidth;
    let hitY = item.y + 10 > playerY && item.y - 10 < playerY + playerHeight;

    if (hitX && hitY) {
      if (item.type === "star") {
        score = score + 10;
        scoreText.textContent = "Score: " + score;
        items.splice(i, 1);
      } else {
        endGame();
      }
    } else if (item.y > height) {
      items.splice(i, 1);
    }
  }
}

function startGame() {
  score = 0;
  items = [];
  playerX = 175;
  isPlaying = true;
  gameOver = false;
  scoreText.textContent = "Score: 0";
}

function endGame() {
  gameOver = true;
  if (score > bestScore) {
    bestScore = score;
    bestText.textContent = "Best: " + bestScore;
    // Save best score using JSON.stringify
    localStorage.setItem("starCatcherSave", JSON.stringify({ bestScore: bestScore }));
  }
}

function addNewItem() {
  // Randomly pick between a good star or a bad block
  let itemType = random() < 0.6 ? "star" : "block";
  items.push({
    x: random(20, width - 20),
    y: 0,
    speed: random(3, 5),
    type: itemType
  });
}

function movePlayer() {
  if (keyIsDown(LEFT_ARROW)) {
    playerX = playerX - settings.playerSpeed;
  }
  if (keyIsDown(RIGHT_ARROW)) {
    playerX = playerX + settings.playerSpeed;
  }
  playerX = constrain(playerX, 0, width - playerWidth);
}

function showMessage(textToShow) {
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(20);
  text(textToShow, width / 2, height / 2);
}

function mouseMoved() {
  if (isPlaying && !gameOver && mouseX >= 0 && mouseX <= width) {
    playerX = constrain(mouseX - playerWidth / 2, 0, width - playerWidth);
  }
}

startBtn.addEventListener("click", startGame);
