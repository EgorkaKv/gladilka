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

        ctx.fillStyle = 'gold';
        ctx.fillRect(this.finishZone.x, this.finishZone.y, this.finishZone.width, this.finishZone.height);
    }
}
