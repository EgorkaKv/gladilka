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

        // Always attempt setup, let CSS and internal logic decide visibility
        // but 'showControls' logic is still good for forced override
        this.setupHTMLControls(showControls);
    }

    private setupHTMLControls(show: boolean) {
        const controlsContainer = document.getElementById('mobile-controls');
        if (!controlsContainer) return;

        // Show/Hide logic (CSS overrides this with media queries, but this is a forced check)
        controlsContainer.style.display = show ? 'flex' : 'none';

        if (!show) return;

        // Attach listeners
        this.attachListener('btn-left', (active) => this._touchLeft = active);
        this.attachListener('btn-right', (active) => this._touchRight = active);
        this.attachListener('btn-jump', (active) => this._touchJump = active);

        // Cleanup on scene shutdown (if needed, though controls are global in this setup)
        this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            // In a single page app we might want to hide controls or remove listeners
            // For now, we rely on the scene re-initializing this manager
        });
    }

    private attachListener(id: string, callback: (active: boolean) => void) {
        const btn = document.getElementById(id);
        if (!btn) return;

        const start = (e: Event) => {
            e.preventDefault(); // Prevent accidental selection/resizing
            callback(true);
        };

        const end = (e: Event) => {
            e.preventDefault();
            callback(false);
        };

        btn.addEventListener('touchstart', start, { passive: false });
        btn.addEventListener('touchend', end, { passive: false });
        btn.addEventListener('mousedown', start);
        btn.addEventListener('mouseup', end);
        btn.addEventListener('mouseleave', end);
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
