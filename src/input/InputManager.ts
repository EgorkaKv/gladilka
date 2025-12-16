import Phaser from 'phaser';

export default class InputManager {
    private scene: Phaser.Scene;
    private cursors: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
    private wasd!: {
        up: Phaser.Input.Keyboard.Key;
        down: Phaser.Input.Keyboard.Key;
        left: Phaser.Input.Keyboard.Key;
        right: Phaser.Input.Keyboard.Key;
    };
    private space!: Phaser.Input.Keyboard.Key;

    // Virtual Controls state
    private _touchLeft = false;
    private _touchRight = false;
    private _touchJump = false;
    private _touchCrouch = false;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        if (this.scene.input.keyboard) {
            this.cursors = this.scene.input.keyboard.createCursorKeys();
            this.wasd = this.scene.input.keyboard.addKeys({
                up: Phaser.Input.Keyboard.KeyCodes.W,
                down: Phaser.Input.Keyboard.KeyCodes.S,
                left: Phaser.Input.Keyboard.KeyCodes.A,
                right: Phaser.Input.Keyboard.KeyCodes.D,
            }) as any;
            this.space = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        }

        // Check for URL parameter override
        const params = new URLSearchParams(window.location.search);
        const forceMobile = params.get('mobile') === 'true';

        const isDesktop = this.scene.sys.game.device.os.desktop;
        const showControls = !isDesktop || forceMobile;

        console.log(`Device Debug: Desktop=${isDesktop}, ForceMobile=${forceMobile}, ShowControls=${showControls}`);

        if (showControls) {
            this.createVirtualControls();
        }
    }

    private createVirtualControls() {
        // Ensure multi-touch is enabled
        this.scene.input.addPointer(2);

        const { width, height } = this.scene.scale;
        const buttonRadius = 25;
        const padding = 20;

        // Left Button (Bottom Left)
        this.createButton(padding + buttonRadius, height - padding - buttonRadius, 'L',
            () => this._touchLeft = true,
            () => this._touchLeft = false
        );

        // Right Button (Bottom Left, offset)
        this.createButton(padding + buttonRadius * 3 + 10, height - padding - buttonRadius, 'R',
            () => this._touchRight = true,
            () => this._touchRight = false
        );

        // Jump Button (Bottom Right, higher)
        this.createButton(width - padding - buttonRadius, height - padding - buttonRadius * 3, 'J',
            () => this._touchJump = true,
            () => this._touchJump = false
        );

        // Crouch Button (Bottom Right)
        /*
        this.createButton(width - padding - buttonRadius, height - padding - buttonRadius, 'C',
            () => this._touchCrouch = true,
            () => this._touchCrouch = false
        );
        */
    }

    private createButton(x: number, y: number, label: string, onPress: () => void, onRelease: () => void) {
        const circle = this.scene.add.circle(x, y, 25, 0xffffff, 0.2)
            .setScrollFactor(0)
            .setInteractive()
            .setDepth(100); // Ensure on top

        this.scene.add.text(x, y, label, { fontSize: '14px', color: '#ffffff' })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(100);

        circle.on('pointerdown', () => {
            circle.setFillStyle(0xffffff, 0.4);
            onPress();
        });

        circle.on('pointerup', () => {
            circle.setFillStyle(0xffffff, 0.2);
            onRelease();
        });

        circle.on('pointerout', () => {
            circle.setFillStyle(0xffffff, 0.2);
            onRelease();
        });
    }

    get left(): boolean {
        return (this.cursors?.left.isDown || this.wasd?.left.isDown || this._touchLeft) ?? false;
    }

    get right(): boolean {
        return (this.cursors?.right.isDown || this.wasd?.right.isDown || this._touchRight) ?? false;
    }

    get up(): boolean {
        return (this.cursors?.up.isDown || this.wasd?.up.isDown) ?? false;
    }

    get down(): boolean {
        return (this.cursors?.down.isDown || this.wasd?.down.isDown || this._touchCrouch) ?? false;
    }

    get jump(): boolean {
        return (this.space?.isDown || this.up || this._touchJump) ?? false;
    }

    get crouch(): boolean {
        return this.down;
    }
}
