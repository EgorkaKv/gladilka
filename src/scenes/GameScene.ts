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

    constructor() {
        super('GameScene');
    }

    preload() {
        // Load Tiled Map and Tileset
        this.load.tilemapTiledJSON('level-01', 'assets/level-01.json');
        this.load.image('edited320_190', 'assets/edited320_190.png');
    }

    create() {
        this.inputManager = new InputManager(this);

        // Create Map
        this.map = this.make.tilemap({ key: 'level-01' });
        const tileset = this.map.addTilesetImage('edited320_190', 'edited320_190');

        if (!tileset) {
            console.error('Tileset not found!');
            return;
        }

        // Create Layers
        this.map.createLayer('Background', tileset);
        this.worldLayer = this.map.createLayer('World', tileset)!;
        this.map.createLayer('Decoration', tileset);
        this.map.createLayer('Traps', tileset);

        // Setup Collisions
        this.worldLayer.setCollisionByExclusion([-1]);

        // Set World Bounds based on map size
        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setScroll(0, 0);

        // Parse Objects (Spawn Point)
        const spawnPoint = this.map.findObject('Objects', (obj) => obj.name === 'spawnPoint');

        let startX = 100;
        let startY = 300;

        if (spawnPoint) {
            startX = spawnPoint.x ?? 100;
            startY = spawnPoint.y ?? 300;
        }

        // Create Player
        this.player = new Player(this, startX, startY, this.inputManager);
        this.physics.add.collider(this.player, this.worldLayer);

        // UI Text (Optional debug)
        // this.add.text(10, 10, 'Level 1', { fontSize: '16px', color: '#ffffff' });
    }

    update(time: number, delta: number) {
        if (this.isTransitioning) return;

        this.player.update(time, delta);
        this.handleCameraTransition();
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
}
