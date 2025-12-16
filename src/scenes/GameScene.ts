import Phaser from 'phaser';
import InputManager from '../input/InputManager';
import Player from '../entities/Player';

export default class GameScene extends Phaser.Scene {
    private player!: Player;
    private inputManager!: InputManager;
    private isTransitioning = false;
    private currentRoom = 0;
    private readonly ROOM_WIDTH = 640;
    private map!: Phaser.Tilemaps.Tilemap;
    private worldLayer!: Phaser.Tilemaps.TilemapLayer;
    private spawnPoint: { x: number, y: number } = { x: 100, y: 300 };
    private debugText!: Phaser.GameObjects.Text;
    private scoreText!: Phaser.GameObjects.Text;

    // Game State
    private levelIndex = 1;
    private deathCount = 0;

    constructor() {
        super('GameScene');
    }

    init(data: { level?: number, deaths?: number }) {
        this.levelIndex = data.level ?? 1;
        this.deathCount = data.deaths ?? 0;
        this.isTransitioning = false; // Reset state on restart
    }

    preload() {
        // Tileset loading moved to create/preload consistent block
        this.load.image('edited320_190', 'assets/edited320_190.png');

        // Load Player Sprites
        this.load.image('player-idle', 'assets/sprite/sprite_32.png');
        this.load.spritesheet('player-run', 'assets/sprite/run_sprite_32.png', {
            frameWidth: 28,
            frameHeight: 32
        });

        // Load all levels
        this.load.tilemapTiledJSON('level-01', 'assets/level-01.json');
        this.load.tilemapTiledJSON('level-02', 'assets/level-02.json');
    }

    create() {
        this.inputManager = new InputManager(this);

        // Create Map
        const mapKey = `level-0${this.levelIndex}`;
        // Fallback if map not found, though we should handle this better
        if (!this.cache.tilemap.exists(mapKey)) {
            console.error(`Map ${mapKey} not found! Resetting to level-01.`);
            this.levelIndex = 1;
        }

        this.map = this.make.tilemap({ key: `level-0${this.levelIndex}` });
        const tileset = this.map.addTilesetImage('edited320_190', 'edited320_190');

        if (!tileset) {
            console.error('Tileset not found!');
            return;
        }

        // Create Layers
        this.map.createLayer('Background', tileset);
        this.worldLayer = this.map.createLayer('World', tileset)!;
        this.map.createLayer('Decoration', tileset);
        const trapsLayer = this.map.createLayer('Traps', tileset)!;

        // Setup Collisions
        this.worldLayer.setCollisionByExclusion([-1]);
        trapsLayer.setCollisionByExclusion([-1]);

        // Set World Bounds based on map size
        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setScroll(0, 0);

        // Parse Objects (Spawn Point and End Zone)
        const spawnPointObj = this.map.findObject('Objects', (obj) => obj.name === 'spawnPoint');
        if (spawnPointObj) {
            this.spawnPoint = { x: spawnPointObj.x ?? 100, y: spawnPointObj.y ?? 300 };
        }

        const endZoneObj = this.map.findObject('Objects', (obj) => obj.name === 'endZone');

        // Create Player
        this.player = new Player(this, this.spawnPoint.x, this.spawnPoint.y, this.inputManager);
        this.physics.add.collider(this.player, this.worldLayer);

        // Trap Collision
        this.physics.add.collider(this.player, trapsLayer, this.handlePlayerDeath, undefined, this);

        // End Zone Overlap
        if (endZoneObj) {
            const endZone = this.add.zone(endZoneObj.x!, endZoneObj.y!, endZoneObj.width!, endZoneObj.height!);
            endZone.setOrigin(0, 0);
            this.physics.add.existing(endZone, true); // Static body
            this.physics.add.overlap(this.player, endZone, this.handleLevelComplete, undefined, this);
        }

        // HUD
        this.createHUD();
    }

    update(time: number, delta: number) {
        if (!this.debugText) {
            this.debugText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, '', {
                font: '12px monospace',
                color: '#00ff00',
                backgroundColor: '#00000088',
                align: 'center'
            }).setScrollFactor(0).setDepth(1000).setOrigin(0.5);
        }

        const width = window.innerWidth;
        const height = window.innerHeight;
        const scaleX = this.game.canvas.style.width;
        const scaleY = this.game.canvas.style.height;
        const isDesktop = this.sys.game.device.os.desktop;

        this.debugText.setText(`
Window: ${width}x${height}
Canvas: ${scaleX}x${scaleY}
Desktop: ${isDesktop}
        `.trim());

        if (this.isTransitioning) return;

        this.player.update(time, delta);
        this.handleCameraTransition();

        // Fallback death if player falls out of world (though bounds should prevent this)
        if (this.player.y > this.map.heightInPixels) {
            this.handlePlayerDeath();
        }
    }

    private handlePlayerDeath() {
        if (this.isTransitioning) return; // Don't die during transition if possible

        console.log('Player Died!');

        // Death Particles
        const emitter = this.add.particles(0, 0, 'player', {
            x: this.player.x,
            y: this.player.y,
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            lifespan: 500,
            quantity: 20,
            tint: 0xff0000,
            emitting: false
        });
        emitter.explode();

        // Simple Respawn Logic
        this.player.setVelocity(0, 0);
        this.player.setPosition(this.spawnPoint.x, this.spawnPoint.y);

        // Update stats
        this.deathCount++;
        this.updateHUD();

        // Reset Camera
        this.currentRoom = 0;
        this.cameras.main.scrollX = 0;
        this.isTransitioning = false;
        this.physics.resume();
    }


    private handleLevelComplete() {
        console.log('Level Complete!');
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        // Progress to next level
        this.scene.restart({
            level: this.levelIndex + 1,
            deaths: this.deathCount
        });
    }

    private handleCameraTransition() {
        const playerX = this.player.x;
        const cameraX = this.cameras.main.scrollX;

        // Check for transition to next room (Right)
        if (playerX > cameraX + this.ROOM_WIDTH) {
            this.transitionToRoom(this.currentRoom + 1);
        }
        // Check for transition to previous room (Left)
        else if (playerX < cameraX) {
            this.transitionToRoom(this.currentRoom - 1);
        }
    }

    private transitionToRoom(roomIndex: number) {
        if (roomIndex < 0) return; // No negative rooms

        // Ensure we don't scroll past map bounds
        const maxRooms = Math.ceil(this.map.widthInPixels / this.ROOM_WIDTH);
        if (roomIndex >= maxRooms) return;

        this.isTransitioning = true;
        this.physics.pause();
        this.currentRoom = roomIndex;

        const targetScrollX = roomIndex * this.ROOM_WIDTH;

        this.tweens.add({
            targets: this.cameras.main,
            scrollX: targetScrollX,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                this.isTransitioning = false;
                this.physics.resume();
            }
        });
    }

    private createHUD() {
        const padding = 10;
        this.scoreText = this.add.text(padding, padding, '', {
            font: '14px monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2,
            align: 'left'
        })
            .setOrigin(0, 0)
            .setScrollFactor(0)
            .setDepth(1001);

        this.updateHUD();
    }

    private updateHUD() {
        this.scoreText.setText(`Lvl: ${this.levelIndex}\nDeaths: ${this.deathCount}`);
    }
}
