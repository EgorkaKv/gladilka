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

interface LevelData {
    platforms: Platform[];
    finishZone: Zone;
    hasTrap?: boolean;
    trapTriggerX?: number;
}

export default class Level {
    game: Game;
    platforms: Platform[];
    finishZone: Zone;
    private levelConfigs: LevelData[];
    private trapTriggered: boolean = false;
    private currentLevelIndex: number = 0;

    constructor(game: Game) {
        this.game = game;

        // Initialize level definitions after game is assigned
        this.levelConfigs = [
            // Level 1: Tutorial - Simple straight path
            {
                platforms: [
                    { x: 0, y: this.game.height - 50, width: this.game.width, height: 50 }, // Ground
                ],
                finishZone: { x: 700, y: this.game.height - 150, width: 50, height: 100 }
            },
            // Level 2: Platforming challenge
            {
                platforms: [
                    { x: 0, y: this.game.height - 50, width: 200, height: 50 }, // Starting platform
                    { x: 250, y: 400, width: 150, height: 20 },
                    { x: 450, y: 320, width: 150, height: 20 },
                    { x: 300, y: 220, width: 150, height: 20 },
                    { x: 550, y: 150, width: 150, height: 20 },
                    { x: 700, y: this.game.height - 50, width: this.game.width - 700, height: 50 }, // End platform (ground level)
                ],
                finishZone: { x: 750, y: this.game.height - 150, width: 50, height: 100 }
            },
            // Level 3: Trap level - looks simple but floor opens
            {
                platforms: [
                    { x: 0, y: this.game.height - 50, width: this.game.width, height: 50 }, // Whole ground initially
                ],
                finishZone: { x: 700, y: this.game.height - 150, width: 50, height: 100 },
                hasTrap: true,
                trapTriggerX: 260 // Trap triggers when player crosses X=220, gap appears ahead
            }
        ];

        this.platforms = [];
        this.finishZone = { x: 0, y: 0, width: 0, height: 0 };
        this.loadLevel(0); // Load first level by default
    }

    loadLevel(levelIndex: number) {
        if (levelIndex >= 0 && levelIndex < this.levelConfigs.length) {
            const config = this.levelConfigs[levelIndex];
            this.platforms = [...config.platforms];
            this.finishZone = { ...config.finishZone };
            this.trapTriggered = false;
            this.currentLevelIndex = levelIndex;
        }
    }

    update(playerX: number) {
        const currentLevel = this.levelConfigs[this.currentLevelIndex];

        // Check trap trigger for level 3
        if (currentLevel.hasTrap && !this.trapTriggered && currentLevel.trapTriggerX) {
            if (playerX >= currentLevel.trapTriggerX) {
                this.trapTriggered = true;
                // Split the floor: create gap from 300 to 500
                this.platforms = [
                    { x: 0, y: this.game.height - 50, width: 300, height: 50 }, // Left side
                    { x: 500, y: this.game.height - 50, width: this.game.width - 500, height: 50 }, // Right side
                ];
            }
        }
    }

    getTotalLevels(): number {
        return this.levelConfigs.length;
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
