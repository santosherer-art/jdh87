
import { PlayerController } from './Player.js';
import { ObstacleManager } from './ObstacleManager.js';
import { InputManager } from './Input.js';
import { AudioManager } from './Audio.js';
import { Utils } from './Utils.js';

export class Game {
    constructor(canvas, ui) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ui = ui; // Object containing UI elements

        this.width = canvas.width = window.innerWidth;
        this.height = canvas.height = window.innerHeight;

        this.input = new InputManager();
        this.audio = new AudioManager();
        this.player = new PlayerController(100, this.height / 2);
        this.obstacles = new ObstacleManager(this.width, this.height);

        this.state = 'LOGIN'; // LOGIN, HOMEPAGE, PLAYING, GAMEOVER
        this.score = 0;

        // Load Player Data
        this.userData = JSON.parse(localStorage.getItem('neon_user')) || { name: '', age: '' };
        this.money = parseInt(localStorage.getItem('neon_money')) || 0;
        this.colors = JSON.parse(localStorage.getItem('neon_colors')) || {
            active: '#00ffff',
            owned: ['#00ffff']
        };

        try {
            this.highScores = JSON.parse(localStorage.getItem('neon_highScores')) || [];
        } catch (e) {
            this.highScores = [];
        }

        // Setup initial UI states
        this.ui.loginScreen.classList.remove('hidden');
        if (this.userData.name) {
            this.ui.loginName.value = this.userData.name;
        }
        if (this.userData.age) {
            this.ui.loginAge.value = this.userData.age;
        }

        this.gameSpeed = 5;
        this.distance = 0;

        this.lastTime = 0;
        this.accumulator = 0;
        this.fixedStep = 1000 / 60; // 60 FPS physics

        // Bind methods
        this.loop = this.loop.bind(this);
        this.resize = this.resize.bind(this);

        window.addEventListener('resize', this.resize);

        // Setup UI Listeners
        this.ui.startBtn.addEventListener('click', () => {
            this.audio.resume();
            this.start();
        });
        this.ui.restartBtn.addEventListener('click', () => {
            this.audio.resume();
            this.goToHomepage();
        });

        // Login Logic
        this.ui.loginBtn.addEventListener('click', () => {
            const name = this.ui.loginName.value.trim();
            const age = this.ui.loginAge.value.trim();
            if (name && age) {
                this.userData = { name, age };
                localStorage.setItem('neon_user', JSON.stringify(this.userData));
                this.audio.resume(); // Ensure audio context starts
                this.goToHomepage();
            } else {
                alert("Please enter both Name and Age.");
            }
        });

        // Shop Logic
        this.setupShop();

        this.startLoop();
    }

    setupShop() {
        this.ui.colorBtns.forEach(btn => {
            const color = btn.getAttribute('data-color');

            // Initial render
            this.updateShopButtonState(btn, color);

            btn.addEventListener('click', () => {
                if (this.colors.owned.includes(color)) {
                    // Equip
                    this.colors.active = color;
                    this.saveColors();
                    this.player.color = color;
                    this.updateAllShopButtons();
                    this.audio.playCollect();
                } else {
                    // Buy
                    const priceText = btn.querySelector('.price').innerText;
                    const price = parseInt(priceText.replace(' 🪙', ''));
                    if (this.money >= price) {
                        this.money -= price;
                        this.saveMoney();
                        this.colors.owned.push(color);
                        this.colors.active = color;
                        this.saveColors();
                        this.player.color = color;
                        this.updateAllShopButtons();
                        this.ui.moneyAmount.innerText = this.money;
                        this.audio.playCollect();
                    } else {
                        // Not enough money (optional error sound here)
                    }
                }
            });
        });
    }

    updateAllShopButtons() {
        this.ui.colorBtns.forEach(btn => this.updateShopButtonState(btn, btn.getAttribute('data-color')));
    }

    updateShopButtonState(btn, color) {
        const priceSpan = btn.querySelector('.price');

        if (this.colors.active === color) {
            btn.classList.add('active');
            priceSpan.innerText = "EQUIPPED";
        } else if (this.colors.owned.includes(color)) {
            btn.classList.remove('active');
            priceSpan.innerText = "OWNED";
        } else {
            btn.classList.remove('active');
            // Keep original price
        }
    }

    saveColors() {
        localStorage.setItem('neon_colors', JSON.stringify(this.colors));
    }

    saveMoney() {
        localStorage.setItem('neon_money', this.money.toString());
    }

    goToHomepage() {
        this.state = 'HOMEPAGE';
        this.ui.loginScreen.classList.add('hidden');
        this.ui.gameOver.classList.add('hidden');
        this.ui.hud.classList.add('hidden');
        this.ui.homepageScreen.classList.remove('hidden');

        this.ui.playerNameDisplay.innerText = this.userData.name.toUpperCase();
        this.ui.moneyAmount.innerText = this.money;

        this.player = new PlayerController(this.width * 0.25, this.height / 2); // Position player on left for homepage
        this.player.color = this.colors.active;
        this.updateAllShopButtons();
    }

    startLoop() {
        this.lastTime = performance.now();
        requestAnimationFrame(this.loop);
    }

    start() {
        this.state = 'PLAYING';
        this.score = 0;
        this.multiplier = 1;
        this.distance = 0;
        this.gameSpeed = 3;
        this.player = new PlayerController(100, this.height / 2); // Reset player
        this.player.color = this.colors.active; // Apply active color
        this.obstacles = new ObstacleManager(this.width, this.height); // Reset obstacles

        this.ui.homepageScreen.classList.add('hidden');
        this.ui.gameOver.classList.add('hidden');
        this.ui.hud.classList.remove('hidden');
        this.ui.multiplierDisplay.classList.add('hidden');

        this.input.clear();
        this.audio.playTone(300, 'sine', 0.2);
    }

    gameOver() {
        this.state = 'GAMEOVER';
        this.audio.playDeath();

        const finalScoreVal = Math.floor(this.score);
        const newEntry = {
            score: finalScoreVal,
            date: new Date().toLocaleDateString(),
            timestamp: Date.now() // Unique ID for highlighting
        };

        // Add new score
        this.highScores.push(newEntry);

        // Sort descending
        this.highScores.sort((a, b) => b.score - a.score);

        // Keep top 5
        if (this.highScores.length > 5) {
            this.highScores.length = 5;
        }

        // Save
        localStorage.setItem('neon_highScores', JSON.stringify(this.highScores));

        // Check if new high score
        let isNewHigh = (this.highScores[0] && this.highScores[0].timestamp === newEntry.timestamp);

        // Award Money
        const moneyEarned = Math.floor(this.score / 10);
        if (moneyEarned > 0) {
            this.money += moneyEarned;
            this.saveMoney();
            // Could display money earned somewhere on the game over screen
        }

        // Update High Score Display var
        this.highScore = this.highScores.length > 0 ? this.highScores[0].score : 0;

        if (isNewHigh) {
            this.ui.newRecordDisplay.classList.remove('hidden');
        } else {
            this.ui.newRecordDisplay.classList.add('hidden');
        }

        this.ui.finalScore.innerText = finalScoreVal;

        // Render Leaderboard
        this.renderLeaderboard(newEntry.timestamp);

        this.ui.gameOver.classList.remove('hidden');
        this.ui.hud.classList.add('hidden');
    }

    renderLeaderboard(currentTimestamp) {
        if (!this.ui.leaderboardList) return;
        this.ui.leaderboardList.innerHTML = '';

        this.highScores.forEach((entry, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>#${index + 1} ${entry.date}</span> <span>${entry.score}</span>`;

            if (entry.timestamp === currentTimestamp) {
                li.classList.add('highlight');
            }

            this.ui.leaderboardList.appendChild(li);
        });
    }

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
        // Update manager sizes if needed
        this.obstacles.canvasWidth = this.width;
        this.obstacles.canvasHeight = this.height;
    }

    update(dt) {
        if (this.state === 'HOMEPAGE') {
            // Animate player bobbing
            this.player.y = (this.height / 2) + Math.sin(Date.now() * 0.003) * 20;
            this.player.rotation = Math.sin(Date.now() * 0.002) * 0.1;
            return;
        }

        if (this.state !== 'PLAYING') return;

        // Input
        const inputState = this.input.getState();
        if (inputState.flap) {
            this.player.flap();
            // this.audio.playFlap(); // Optional: Disabled to be less annoying
        }
        if (inputState.dash) {
            this.player.dash();
            this.audio.playTone(600, 'sawtooth', 0.1);
        }

        // Speed Logic
        let currentSpeed = this.gameSpeed;
        if (this.player.isDashing) {
            // currentSpeed *= 2.5; // Removed speed boost as requested
            // Still gives bonus score but no speed change
            this.score += 0.1;
        }

        // Update Entities
        this.player.update(dt);
        this.obstacles.update(dt, currentSpeed, this.score);

        // Physics / Bounds
        if (this.player.y > this.height || this.player.y < -500) { // Fall off or fly too high
            this.gameOver();
        }

        if (this.player.energy <= 0) {
            this.gameOver(); // Energy depleted
        }

        // Collision
        if (!this.player.isDashing) { // Invincible during dash
            const collision = this.obstacles.checkCollisions(this.player);
            if (collision) {
                if (collision.type === 'ENERGY') {
                    this.player.addEnergy(15);
                    this.score += 5 * this.multiplier;
                    this.audio.playCollect();
                    if (navigator.vibrate) navigator.vibrate(50);
                } else if (collision.type === 'DEATH') {
                    if (navigator.vibrate) navigator.vibrate(200);
                    this.gameOver();
                } else if (collision.type === 'CLOSE_CALL') {
                    this.multiplier += 0.5;
                    this.score += 25 * this.multiplier;
                    this.ui.multiplierDisplay.innerText = 'x' + this.multiplier.toFixed(1);
                    this.ui.multiplierDisplay.classList.remove('hidden');
                    this.audio.playCloseCall();
                    if (navigator.vibrate) navigator.vibrate(20);

                    // Reset multiplier display timer
                    if (this.multiplierTimeout) clearTimeout(this.multiplierTimeout);
                    this.multiplierTimeout = setTimeout(() => {
                        this.ui.multiplierDisplay.classList.add('hidden');
                        // Optional: Reset multiplier over time or keep it?
                        // Let's degrade it slowly? For now just hide.
                    }, 2000);
                }
            }
        }

        // Score
        this.score += (currentSpeed * 0.002);
        this.distance += currentSpeed;

        // Difficulty
        this.gameSpeed = 3 + (this.score / 2000);

        // Update UI
        this.ui.score.innerText = Math.floor(this.score);
        this.ui.energyBar.style.width = this.player.energy + '%';

        // Clear inputs
        this.input.clear();
    }

    draw() {
        // Clear
        this.ctx.fillStyle = '#050505'; // Clear with BG color to remove trails
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Parallax Stars (Simple)
        if (this.state !== 'LOGIN') {
            this.drawStars();
        }

        if (this.state === 'PLAYING' || this.state === 'GAMEOVER') {
            // Entities
            this.obstacles.draw(this.ctx);
            this.player.draw(this.ctx);
        } else if (this.state === 'HOMEPAGE') {
            // Draw Giant Player
            this.ctx.save();
            this.ctx.translate(this.player.x, this.player.y);
            this.ctx.rotate(this.player.rotation);
            this.ctx.scale(3, 3); // Scale up 3x

            // Restore player pos to 0,0 for correct drawing at the translated context
            const oldX = this.player.x;
            const oldY = this.player.y;
            const oldRot = this.player.rotation;

            this.player.x = 0;
            this.player.y = 0;
            this.player.rotation = 0;

            this.player.draw(this.ctx);

            this.player.x = oldX;
            this.player.y = oldY;
            this.player.rotation = oldRot;

            this.ctx.restore();
        }
    }

    drawStars() {
        this.ctx.fillStyle = '#ffffff';
        // Random stars based on time/distance simulation
        // Just a simple grid moving
        const speed = this.gameSpeed * (this.player.isDashing ? 2.5 : 1);
        const offset = (this.distance * 0.5) % 100;

        for (let i = 0; i < this.width; i += 100) {
            for (let j = 0; j < this.height; j += 100) {
                if ((i + j) % 3 === 0) { // Sparse
                    this.ctx.fillRect(i - offset, j, 2, 2);
                }
            }
        }
    }

    loop(timestamp) {
        let dt = timestamp - this.lastTime;
        this.lastTime = timestamp;

        if (dt > 1000) dt = 1000; // Cap large dt (e.g. from tab switching)

        this.accumulator += dt;

        // Fixed timestep update
        while (this.accumulator >= this.fixedStep) {
            this.update(this.fixedStep);
            this.accumulator -= this.fixedStep;
        }

        this.draw();

        requestAnimationFrame(this.loop);
    }
}
