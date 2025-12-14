import Phaser from 'phaser';
import InputManager from '../input/InputManager';

export default class Player extends Phaser.Physics.Arcade.Sprite {
    private inputManager: InputManager;
    private speed = 150;
    private jumpSpeed = -400;

    // Advanced Physics State
    private coyoteTime = 100; // ms
    private jumpBufferTime = 100; // ms
    private coyoteTimer = 0;
    private jumpBufferTimer = 0;
    private isCrouching = false;
    private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

    constructor(scene: Phaser.Scene, x: number, y: number, inputManager: InputManager) {
        super(scene, x, y, 'player');
        this.inputManager = inputManager;

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.initPhysics();
        this.createTexture();
        this.createParticles();
    }

    private createParticles() {
        this.dustEmitter = this.scene.add.particles(0, 0, 'player', {
            speed: { min: 10, max: 50 },
            angle: { min: 180, max: 360 },
            scale: { start: 0.2, end: 0 },
            lifespan: 300,
            gravityY: -50,
            quantity: 1,
            emitting: false,
            tint: 0xcccccc
        });
        this.dustEmitter.setDepth(this.depth - 1);
    }

    private initPhysics() {
        this.setCollideWorldBounds(true);
        this.setGravityY(1500);

        // Hitbox setup (12x14)
        (this.body as Phaser.Physics.Arcade.Body).setSize(12, 14);
        (this.body as Phaser.Physics.Arcade.Body).setOffset(6, 10);
    }

    private createTexture() {
        if (!this.scene.textures.exists('player')) {
            const graphics = this.scene.make.graphics({ x: 0, y: 0 });
            graphics.fillStyle(0xffffff);
            graphics.fillRect(0, 0, 24, 24);
            graphics.generateTexture('player', 24, 24);
        }
        this.setTexture('player');
    }

    update(_time: number, delta: number) {
        this.handleMovement();
        this.handleJump(delta);
        this.handleCrouch();
    }

    private handleMovement() {
        const body = this.body as Phaser.Physics.Arcade.Body;

        if (this.inputManager.left) {
            this.setVelocityX(-this.speed);
            this.setFlipX(true);
            if (body.blocked.down) this.emitDust(1);
        } else if (this.inputManager.right) {
            this.setVelocityX(this.speed);
            this.setFlipX(false);
            if (body.blocked.down) this.emitDust(-1);
        } else {
            this.setVelocityX(0);
        }
    }

    private emitDust(direction: number) {
        // Emit dust at feet
        if (Math.random() > 0.8) { // Don't emit every frame
            const offset = direction === 1 ? 10 : -10;
            this.dustEmitter.emitParticleAt(this.x + offset, this.y + 12);
        }
    }

    private handleJump(delta: number) {
        const body = this.body as Phaser.Physics.Arcade.Body;
        const onFloor = body.blocked.down;

        // Coyote Time Logic
        if (onFloor) {
            this.coyoteTimer = this.coyoteTime;
        } else {
            this.coyoteTimer -= delta;
        }

        // Jump Buffer Logic
        if (this.inputManager.jump) {
            this.jumpBufferTimer = this.jumpBufferTime;
        } else {
            this.jumpBufferTimer -= delta;
        }

        // Jump Execution
        if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
            this.setVelocityY(this.jumpSpeed);
            this.jumpBufferTimer = 0; // Consume buffer
            this.coyoteTimer = 0; // Consume coyote time (prevent multi-jump)

            // Jump dust
            this.dustEmitter.emitParticleAt(this.x, this.y + 12, 5);
        }

        // Variable Jump Height
        if (!this.inputManager.jump && body.velocity.y < 0) {
            this.setVelocityY(body.velocity.y * 0.5);
        }
    }

    private handleCrouch() {
        const body = this.body as Phaser.Physics.Arcade.Body;

        if (this.inputManager.crouch && !this.isCrouching) {
            this.isCrouching = true;
            // Crouch: 12x7
            body.setSize(12, 7);
            body.setOffset(6, 17); // Adjust offset to keep feet on ground
        } else if (!this.inputManager.crouch && this.isCrouching) {
            this.isCrouching = false;
            // Stand: 12x14
            body.setSize(12, 14);
            body.setOffset(6, 10);

            // Fix: Nudge sprite up if blocked down to prevent clipping into floor
            if (body.blocked.down || body.touching.down) {
                this.y -= 7;
            }
        }
    }
}
