import Phaser from 'phaser';
import GameScene from './scenes/GameScene';

export const GameConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 640,
    height: 360,
    parent: 'app',
    backgroundColor: '#000000',
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 640,
        height: 360,
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 50 },
            debug: true, // Enable debug for now
        },
    },
    scene: [GameScene],
};
