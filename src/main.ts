import Game from './Game';

window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    if (canvas) {
        const game = new Game(canvas);
        game.start();
    }
});
