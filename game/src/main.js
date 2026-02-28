
import { Game } from './Game.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');

    const ui = {
        loginScreen: document.getElementById('login-screen'),
        loginName: document.getElementById('login-name'),
        loginAge: document.getElementById('login-age'),
        loginBtn: document.getElementById('login-btn'),

        homepageScreen: document.getElementById('homepage-screen'),
        playerNameDisplay: document.getElementById('player-name-display'),
        moneyAmount: document.getElementById('money-amount'),
        colorBtns: document.querySelectorAll('.color-btn'),

        hud: document.getElementById('hud'),
        gameOver: document.getElementById('game-over'),
        score: document.getElementById('score-display'),
        energyBar: document.getElementById('energy-bar'),
        startBtn: document.getElementById('start-btn'),
        restartBtn: document.getElementById('restart-btn'),
        finalScore: document.getElementById('final-score'),
        newRecordDisplay: document.getElementById('new-record-display'),
        leaderboardList: document.getElementById('leaderboard-list'),
        multiplierDisplay: document.getElementById('multiplier-display')
    };

    const game = new Game(canvas, ui);

    // Initial Resize
    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();
});
