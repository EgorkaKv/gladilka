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

    constructor(game: Game) {
        this.game = game;
        this.width = 50;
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
        this.image.src = "/player.png";
    }

    update(input: string[], _deltaTime: number) {
        // Horizontal Movement
        this.x += this.speed;
        if (input.includes('ArrowRight') || input.includes('d')) {
            this.speed = this.maxSpeed;
        } else if (input.includes('ArrowLeft') || input.includes('a')) {
            this.speed = -this.maxSpeed;
        } else {
            this.speed = 0;
        }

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
        } else {
            this.vy = 0;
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
                this.y + this.height <= platform.y + this.vy + this.weight && // Check if we are "falling onto" it
                this.vy >= 0
            );
        });
    }

    checkVerticalCollision() {
        this.game.level.platforms.forEach(platform => {
            if (
                this.x < platform.x + platform.width &&
                this.x + this.width > platform.x &&
                this.y + this.height >= platform.y &&
                this.y + this.height <= platform.y + this.vy + this.weight &&
                this.vy >= 0
            ) {
                this.y = platform.y - this.height;
                this.vy = 0;
            }
        });
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.image.complete) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            // Fallback if image not loaded yet
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}
