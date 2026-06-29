// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddle = {
    width: 10,
    height: 80,
    x: 15,
    y: canvas.height / 2 - 40,
    dy: 0,
    speed: 6
};

const computerPaddle = {
    width: 10,
    height: 80,
    x: canvas.width - 25,
    y: canvas.height / 2 - 40,
    dy: 0,
    speed: 4.5
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 8,
    dx: 5,
    dy: 5,
    speed: 5
};

const scores = {
    player: 0,
    computer: 0
};

// Game state
let gameRunning = false;
let keys = {};
let mouseY = canvas.height / 2;

// Input handling
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    // Spacebar to start/pause
    if (e.key === ' ') {
        e.preventDefault();
        gameRunning = !gameRunning;
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse tracking for paddle control
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Draw functions
function drawPaddle(x, y, width, height) {
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(x, y, width, height);
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 10;
    ctx.fillRect(x, y, width, height);
    ctx.shadowBlur = 0;
}

function drawBall(x, y, radius) {
    ctx.fillStyle = '#ffff00';
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawNet() {
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw net
    drawNet();

    // Draw paddles
    drawPaddle(paddle.x, paddle.y, paddle.width, paddle.height);
    drawPaddle(computerPaddle.x, computerPaddle.y, computerPaddle.width, computerPaddle.height);

    // Draw ball
    drawBall(ball.x, ball.y, ball.radius);
}

// Update functions
function updatePlayerPaddle() {
    // Arrow keys control
    if (keys['ArrowUp']) {
        paddle.y = Math.max(0, paddle.y - paddle.speed);
    }
    if (keys['ArrowDown']) {
        paddle.y = Math.min(canvas.height - paddle.height, paddle.y + paddle.speed);
    }

    // Mouse control
    if (mouseY >= 0 && mouseY <= canvas.height) {
        const paddleCenter = paddle.height / 2;
        const diff = mouseY - (paddle.y + paddleCenter);

        if (Math.abs(diff) > 5) {
            paddle.y += diff * 0.15;
            paddle.y = Math.max(0, Math.min(canvas.height - paddle.height, paddle.y));
        }
    }
}

function updateComputerPaddle() {
    const computerPaddleCenter = computerPaddle.y + computerPaddle.height / 2;
    const ballCenter = ball.y;
    const diff = ballCenter - computerPaddleCenter;
    const difficulty = 0.08; // Increase for harder AI

    if (Math.abs(diff) > 15) {
        computerPaddle.y += diff * difficulty;
        computerPaddle.y = Math.max(0, Math.min(canvas.height - computerPaddle.height, computerPaddle.y));
    }
}

function updateBall() {
    if (!gameRunning) return;

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top and bottom walls
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy *= -1;
        ball.y = Math.max(ball.radius, Math.min(canvas.height - ball.radius, ball.y));
    }

    // Ball collision with left paddle
    if (
        ball.x - ball.radius < paddle.x + paddle.width &&
        ball.y > paddle.y &&
        ball.y < paddle.y + paddle.height
    ) {
        ball.dx *= -1;
        ball.x = paddle.x + paddle.width + ball.radius;

        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (paddle.y + paddle.height / 2);
        ball.dy += deltaY * 0.08;
    }

    // Ball collision with right paddle
    if (
        ball.x + ball.radius > computerPaddle.x &&
        ball.y > computerPaddle.y &&
        ball.y < computerPaddle.y + computerPaddle.height
    ) {
        ball.dx *= -1;
        ball.x = computerPaddle.x - ball.radius;

        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (computerPaddle.y + computerPaddle.height / 2);
        ball.dy += deltaY * 0.08;
    }

    // Ball out of bounds (left side - computer scores)
    if (ball.x - ball.radius < 0) {
        scores.computer++;
        updateScore();
        resetBall();
    }

    // Ball out of bounds (right side - player scores)
    if (ball.x + ball.radius > canvas.width) {
        scores.player++;
        updateScore();
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed;
    gameRunning = false;
}

function updateScore() {
    document.getElementById('playerScore').textContent = scores.player;
    document.getElementById('computerScore').textContent = scores.computer;
}

// Main game loop
function gameLoop() {
    draw();

    if (gameRunning) {
        updatePlayerPaddle();
        updateComputerPaddle();
        updateBall();
    }

    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();