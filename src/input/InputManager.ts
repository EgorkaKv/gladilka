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
    }

    get left(): boolean {
        return (this.cursors?.left.isDown || this.wasd?.left.isDown) ?? false;
    }

    get right(): boolean {
        return (this.cursors?.right.isDown || this.wasd?.right.isDown) ?? false;
    }

    get up(): boolean {
        return (this.cursors?.up.isDown || this.wasd?.up.isDown) ?? false;
    }

    get down(): boolean {
        return (this.cursors?.down.isDown || this.wasd?.down.isDown) ?? false;
    }

    get jump(): boolean {
        return (this.space?.isDown || this.up) ?? false;
    }

    get crouch(): boolean {
        return this.down;
    }
}
