import Game from './Game';

export default class Player {
    game: Game;
    width: number;
    height: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    weight: number;
    speed: number;
    maxSpeed: number;
    jumpStrength: number;
    image: HTMLImageElement;

    // Animation properties
    frameX: number;
    frameY: number;
    maxFrame: number;
    fps: number;
    frameInterval: number;
    frameTimer: number;

    constructor(game: Game) {
        this.game = game;
        this.width = 30; // Reduced width to match sprite
        this.height = 50;
        this.x = 100;
        this.y = this.game.height - this.height - 50; // Start on ground
        this.vx = 0;
        this.vy = 0;
        this.weight = 1;
        this.speed = 0;
        this.maxSpeed = 5;
        this.jumpStrength = 20;

        this.image = new Image();
        this.image.src = "/player_walk.png";

        this.frameX = 0;
        this.frameY = 0;
        this.maxFrame = 2; // 3 frames total (0, 1, 2)
        this.fps = 10;
        this.frameInterval = 1000 / this.fps;
        this.frameTimer = 0;
    }

    update(input: string[], deltaTime: number) {
        // Horizontal Movement with Acceleration and Friction
        if (input.includes('ArrowRight') || input.includes('d')) {
            this.speed += 0.5; // Acceleration
        } else if (input.includes('ArrowLeft') || input.includes('a')) {
            this.speed -= 0.5; // Acceleration
        } else {
            // Friction
            this.speed *= 0.8;
            if (Math.abs(this.speed) < 0.1) this.speed = 0;
        }

        // Clamp speed
        if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
        if (this.speed < -this.maxSpeed) this.speed = -this.maxSpeed;

        this.x += this.speed;

        // Boundaries
        if (this.x < 0) this.x = 0;
        if (this.x > this.game.width - this.width) this.x = this.game.width - this.width;

        // Vertical Movement (Jumping & Gravity)
        if ((input.includes('ArrowUp') || input.includes('w') || input.includes(' ')) && this.onGround()) {
            this.vy -= this.jumpStrength;
        }
        this.y += this.vy;

        if (!this.onGround()) {
            this.vy += this.weight;
            this.frameX = 0; // Reset to standing frame when jumping/falling
        } else {
            this.vy = 0;
            // Animation Logic
            // Use absolute speed to check if moving
            if (Math.abs(this.speed) > 0.1) {
                if (this.frameTimer > this.frameInterval) {
                    this.frameTimer = 0;
                    if (this.frameX < this.maxFrame) this.frameX++;
                    else this.frameX = 0;
                } else {
                    this.frameTimer += deltaTime;
                }
            } else {
                this.frameX = 0; // Standing still
            }
        }

        this.checkVerticalCollision();
    }

    onGround() {
        // Check if player is on any platform
        return this.game.level.platforms.some(platform => {
            return (
                this.x < platform.x + platform.width &&
                this.x + this.width > platform.x &&
                this.y + this.height >= platform.y &&
                this.y + this.height <= platform.y + 10 && // Small threshold to detect ground
                this.vy >= 0
            );
        });
    }

    checkVerticalCollision() {
        this.game.level.platforms.forEach(platform => {
            if (
                this.x < platform.x + platform.width &&
                this.x + this.width > platform.x &&
                this.vy >= 0 // Only check when falling down
            ) {
                // Check if player is falling through the platform
                const playerBottom = this.y + this.height;
                const playerBottomPrev = playerBottom - this.vy;

                // If player crossed the platform surface this frame
                if (playerBottomPrev <= platform.y && playerBottom >= platform.y) {
                    this.y = platform.y - this.height;
                    this.vy = 0;
                }
            }
        });
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.image.complete) {
            // Sprite sheet has 3 frames horizontally. 
            // We assume the total width is divided by 3.
            // Original processed image size was (962, 514). 
            // So each frame width is approx 962 / 3 = 320.6.
            // Height is 514.
            // We need to scale this down to our player size (30, 50).

            const frameWidth = this.image.width / 3;
            const frameHeight = this.image.height;

            ctx.drawImage(
                this.image,
                this.frameX * frameWidth, 0, frameWidth, frameHeight,
                this.x, this.y, this.width, this.height
            );
        } else {
            // Fallback if image not loaded yet
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}
