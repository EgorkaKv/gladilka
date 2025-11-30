import Game from './Game';

interface Platform {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Zone {
    x: number;
    y: number;
    width: number;
    height: number;
}

export default class Level {
    game: Game;
    platforms: Platform[];
    finishZone: Zone;

    constructor(game: Game) {
        this.game = game;
        this.platforms = [
            { x: 0, y: this.game.height - 50, width: this.game.width, height: 50 }, // Ground
            { x: 200, y: 400, width: 200, height: 20 },
            { x: 500, y: 300, width: 200, height: 20 },
            { x: 100, y: 200, width: 150, height: 20 }
        ];
        this.finishZone = { x: 700, y: this.game.height - 150, width: 50, height: 100 };
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = 'green';
        this.platforms.forEach(platform => {
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        });

        // Draw door
        const door = this.finishZone;

        // Door frame (darker brown)
        ctx.fillStyle = '#654321';
        ctx.fillRect(door.x - 5, door.y - 5, door.width + 10, door.height + 5);

        // Door main body (lighter brown)
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(door.x, door.y, door.width, door.height);

        // Door panels (darker lines)
        ctx.strokeStyle = '#5C3317';
        ctx.lineWidth = 2;
        ctx.strokeRect(door.x + 5, door.y + 5, door.width - 10, door.height / 2 - 10);
        ctx.strokeRect(door.x + 5, door.y + door.height / 2 + 5, door.width - 10, door.height / 2 - 10);

        // Door knob (gold)
        ctx.fillStyle = 'gold';
        ctx.beginPath();
        ctx.arc(door.x + door.width - 12, door.y + door.height / 2, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}
