const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const gameOverOverlay = document.getElementById('game-over');
const startScreenOverlay = document.getElementById('start-screen');
const restartBtn = document.getElementById('restart-btn');
const startBtn = document.getElementById('start-btn');

// Game Constants
const GRID_SIZE = 20;
const TILE_COUNT = 20; // 400 / 20
canvas.width = 400;
canvas.height = 400;

// Game State
let snake = [{ x: 10, y: 10 }];
let food = { x: 5, y: 5 };
let dx = 0;
let dy = 0;
let nextDx = 0;
let nextDy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop;
let isPaused = true;
let speed = 100;

highScoreElement.textContent = String(highScore).padStart(3, '0');

function initGame() {
    snake = [{ x: 10, y: 10 }];
    generateFood();
    dx = 1;
    dy = 0;
    nextDx = 1;
    nextDy = 0;
    score = 0;
    speed = 100;
    updateScore();
    gameOverOverlay.classList.add('hidden');
    startScreenOverlay.classList.add('hidden');
    isPaused = false;
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(draw, speed);
}

function generateFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    // Ensure food doesn't spawn on snake
    if (snake.some(segment => segment.x === food.x && segment.y === food.y)) {
        generateFood();
    }
}

function draw() {
    if (isPaused) return;

    moveSnake();
    
    if (checkCollision()) {
        endGame();
        return;
    }

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    drawFood();

    // Draw Snake
    drawSnake();
}

function moveSnake() {
    dx = nextDx;
    dy = nextDy;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        updateScore();
        generateFood();
        // Slightly increase speed
        if (speed > 50) {
            clearInterval(gameLoop);
            speed -= 1;
            gameLoop = setInterval(draw, speed);
        }
    } else {
        snake.pop();
    }
}

function drawSnake() {
    snake.forEach((segment, index) => {
        const isHead = index === 0;
        
        ctx.shadowBlur = isHead ? 15 : 5;
        ctx.shadowColor = '#00ff88';
        ctx.fillStyle = isHead ? '#00ff88' : 'rgba(0, 255, 136, 0.6)';
        
        // Draw rounded rectangle for snake
        const radius = isHead ? 6 : 4;
        const x = segment.x * GRID_SIZE + 2;
        const y = segment.y * GRID_SIZE + 2;
        const size = GRID_SIZE - 4;
        
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, radius);
        ctx.fill();
    });
    ctx.shadowBlur = 0; // Reset shadow
}

function drawFood() {
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f43f5e';
    ctx.fillStyle = '#f43f5e';
    
    const x = food.x * GRID_SIZE + 4;
    const y = food.y * GRID_SIZE + 4;
    const size = GRID_SIZE - 8;
    
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function checkCollision() {
    const head = snake[0];
    
    // Wall collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        return true;
    }
    
    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    
    return false;
}

function updateScore() {
    scoreElement.textContent = String(score).padStart(3, '0');
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = String(highScore).padStart(3, '0');
        localStorage.setItem('snakeHighScore', highScore);
    }
}

function endGame() {
    isPaused = true;
    clearInterval(gameLoop);
    finalScoreElement.textContent = score;
    gameOverOverlay.classList.remove('hidden');
}

// Input Handling
window.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
            if (dy === 0) { nextDx = 0; nextDy = -1; }
            break;
        case 'ArrowDown':
            if (dy === 0) { nextDx = 0; nextDy = 1; }
            break;
        case 'ArrowLeft':
            if (dx === 0) { nextDx = -1; nextDy = 0; }
            break;
        case 'ArrowRight':
            if (dx === 0) { nextDx = 1; nextDy = 0; }
            break;
    }
});

startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);
