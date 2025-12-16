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
    // private isCrouching = false;
    private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

    constructor(scene: Phaser.Scene, x: number, y: number, inputManager: InputManager) {
        super(scene, x, y, 'player-idle');
        this.inputManager = inputManager;

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.initPhysics();
        this.createAnimations();
        this.createParticles();
    }

    private createAnimations() {
        if (!this.scene.anims.exists('run')) {
            this.scene.anims.create({
                key: 'run',
                frames: this.scene.anims.generateFrameNumbers('player-run', { start: 0, end: 4 }),
                frameRate: 10,
                repeat: -1
            });
        }
    }

    private createParticles() {
        // Use 'player-idle' or a specific particle texture. 
        // Using 'player-idle' might be too big for particles, but let's stick to what we have or use a simple rect.
        // Actually, let's create a small texture for dust if it doesn't exist, or use the player texture scaled down.
        if (!this.scene.textures.exists('dust')) {
            const graphics = this.scene.make.graphics({ x: 0, y: 0 });
            graphics.fillStyle(0xffffff);
            graphics.fillRect(0, 0, 4, 4);
            graphics.generateTexture('dust', 4, 4);
        }

        this.dustEmitter = this.scene.add.particles(0, 0, 'dust', {
            speed: { min: 10, max: 50 },
            angle: { min: 180, max: 360 },
            scale: { start: 1, end: 0 },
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

        // Hitbox setup (14x28)
        (this.body as Phaser.Physics.Arcade.Body).setSize(10, 28);
        // Initial offset for idle (20x32 texture, 14x28 body)
        // X: (20-14)/2 = 3
        // Y: 32-28 = 4 (align bottom)
        (this.body as Phaser.Physics.Arcade.Body).setOffset(1, 4);
    }

    update(_time: number, delta: number) {
        this.handleMovement();
        this.handleJump(delta);
        // this.handleCrouch(); // Temporarily disabled
    }

    private handleMovement() {
        const body = this.body as Phaser.Physics.Arcade.Body;

        if (this.inputManager.left) {
            this.setVelocityX(-this.speed);
            this.setFlipX(true);

            if (body.blocked.down) {
                this.play('run', true);
                // Run sprite is 28 wide. Body 14. Offset X = (28-14)/2 = 7.
                // Y offset remains 4.
                // Note: setFlipX(true) flips the texture rendering, but not the offset coordinate system usually?
                // Actually, Phaser handles flipX offset automatically if configured, but often manual adjustment is safer.
                // However, if we change texture size, we MUST update offset.
                if (this.anims.currentAnim?.key === 'run') {
                    body.setOffset(7, 4);
                }
                this.emitDust(1);
            }
        } else if (this.inputManager.right) {
            this.setVelocityX(this.speed);
            this.setFlipX(false);

            if (body.blocked.down) {
                this.play('run', true);
                if (this.anims.currentAnim?.key === 'run') {
                    body.setOffset(7, 4);
                }
                this.emitDust(-1);
            }
        } else {
            this.setVelocityX(0);
            if (body.blocked.down) {
                this.stop();
                this.setTexture('player-idle');
                // Idle sprite is 20 wide. Offset 3.
                body.setOffset(3, 4);
            }
        }
    }

    private emitDust(direction: number) {
        // Emit dust at feet
        if (Math.random() > 0.8) { // Don't emit every frame
            const offset = direction === 1 ? 10 : -10;
            this.dustEmitter.emitParticleAt(this.x + offset, this.y + 14);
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
            this.dustEmitter.emitParticleAt(this.x, this.y + 14, 5);

            // Stop run animation if jumping? Or keep it? Usually jump frame.
            // For now, keep current frame or switch to idle if we had a jump frame.
            // User didn't provide jump frame, so maybe keep running or idle.
            // Let's keep it as is (running in air if moving).
        }

        // Variable Jump Height
        if (!this.inputManager.jump && body.velocity.y < 0) {
            this.setVelocityY(body.velocity.y * 0.5);
        }
    }

    /*
    private handleCrouch() {
        const body = this.body as Phaser.Physics.Arcade.Body;

        if (this.inputManager.crouch && !this.isCrouching) {
            this.isCrouching = true;
            // Crouch: 14x14 (half height?)
            // Original was 12x7 (half of 14). New height 28. Half is 14.
            body.setSize(14, 14);
            // Offset Y needs to shift down.
            // Full height 28. Crouch height 14. 
            // We want bottom to stay same. 
            // Texture is still 20x32 (idle) or 28x32 (run).
            // If idle: Bottom is at Y=32. Body bottom at Y=32-4=28.
            // Crouch body bottom should be at 28.
            // Crouch body top should be at 28-14=14.
            // So Offset Y = 14 + 4 = 18?
            // Let's try: Offset Y = 32 (tex height) - 4 (bottom margin) - 14 (body height) = 14.
            // Wait, Offset is from top-left.
            // If body is 14 high, and we want it at bottom.
            // Texture height 32. Bottom margin 4.
            // Top of body = 32 - 4 - 14 = 14.
            // So Offset Y = 14.

            // Offset X depends on texture. Assuming idle for crouch usually?
            // If moving while crouching?
            // Let's assume idle texture for crouch for now or keep current.
            const currentOffsetX = body.offset.x;
            body.setOffset(currentOffsetX, 14);

        } else if (!this.inputManager.crouch && this.isCrouching) {
            this.isCrouching = false;
            // Stand: 14x28
            body.setSize(14, 28);
            // Reset Offset Y to 4. Keep X.
            const currentOffsetX = body.offset.x;
            body.setOffset(currentOffsetX, 4);

            // Fix: Nudge sprite up if blocked down to prevent clipping into floor
            if (body.blocked.down || body.touching.down) {
                this.y -= 14;
            }
        }
    }
    */
}
