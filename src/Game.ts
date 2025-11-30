import Player from './Player';
import InputHandler from './InputHandler';
import Level from './Level';

export default class Game {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    width: number;
    height: number;
    input: InputHandler;
    player: Player;
    level: Level;
    currentLevel: number;
    lives: number;
    score: number;
    gameOver: boolean;
    lastTime: number;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext('2d')!;
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.input = new InputHandler();
        this.player = new Player(this);
        this.level = new Level(this);
        this.currentLevel = 0;

        this.lives = 3;
        this.score = 0;
        this.gameOver = false;

        this.lastTime = 0;
    }

    start() {
        this.gameLoop(0);
    }

    gameLoop(timestamp: number) {
        if (this.gameOver) return;

        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame(this.gameLoop.bind(this));
    }

    update(deltaTime: number) {
        this.player.update(this.input.keys, deltaTime);
        this.level.update(this.player.x); // Update level (for traps, etc.)

        // Check Win Condition
        if (this.checkCollision(this.player, this.level.finishZone)) {
            this.score += 100;
            this.nextLevel();
        }

        // Check Death (Fall off screen)
        if (this.player.y > this.height) {
            this.lives--;
            if (this.lives <= 0) {
                this.gameOver = true;
                alert("Game Over!");
                location.reload();
            } else {
                this.resetLevel();
            }
        }
    }

    resetLevel() {
        this.level.loadLevel(this.currentLevel); // Reload level to reset traps
        this.player.x = 100;
        this.player.y = this.height - this.player.height - 50;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.speed = 0; // Reset horizontal speed
        this.input.reset(); // Clear stuck keys
    }

    nextLevel() {
        this.currentLevel++;
        if (this.currentLevel >= this.level.getTotalLevels()) {
            alert("Congratulations! You beat all levels! Score: " + this.score);
            this.currentLevel = 0; // Restart from beginning
        } else {
            alert("Level Complete! Score: " + this.score);
        }
        this.level.loadLevel(this.currentLevel);
        this.resetLevel();
    }

    checkCollision(rect1: any, rect2: any) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.height + rect1.y > rect2.y
        );
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.level.draw(this.ctx);
        this.player.draw(this.ctx);

        this.drawUI();
    }

    drawUI() {
        this.ctx.fillStyle = 'white';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Lives: ' + this.lives, 20, 30);
        this.ctx.fillText('Score: ' + this.score, 20, 60);
        this.ctx.fillText('Level: ' + (this.currentLevel + 1), 20, 90);
    }
}
