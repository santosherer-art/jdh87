import { Utils } from './Utils.js';

class Obstacle {
    constructor(x, y, type, settings) {
        this.x = x;
        this.y = y;
        this.type = type; // 'PIPE_TOP', 'PIPE_BOTTOM', 'BLADE', 'ENERGY'
        this.markedForDeletion = false;

        // Dimensions
        this.width = settings.width || 50;
        this.height = settings.height || 50;
        this.radius = settings.radius || 20;

        // Visuals
        this.color = settings.color || '#ff00ff';

        // Movement (for moving obstacles)
        this.vy = settings.vy || 0;
        this.minY = settings.minY || 0;
        this.maxY = settings.maxY || 0;
    }

    update(speed) {
        this.x -= speed;

        if (this.vy !== 0) {
            this.y += this.vy;
            if (this.y < this.minY || this.y > this.maxY) this.vy *= -1;
        }

        if (this.x < -100) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        if (this.type === 'ENERGY') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            // Inner
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type.includes('PIPE')) {
            ctx.fillRect(this.x, this.y, this.width, this.height);
            // Detail
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
        } else if (this.type === 'BLADE') {
            // Placeholder: Rotating blade logic handled in rotation drawing?
            // For now simple circle with spikes
            ctx.beginPath();
            ctx.arc(this.x + this.radius, this.y + this.radius, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + this.radius * 2, this.y + this.radius * 2);
            ctx.moveTo(this.x + this.radius * 2, this.y);
            ctx.lineTo(this.x, this.y + this.radius * 2);
            ctx.stroke();
        }
    }
}

export class ObstacleManager {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.obstacles = [];
        this.spawnTimer = 0;
        this.baseSpeed = 5;
        this.pipeGap = 230; // Increased gap size
        this.pipeWidth = 60;
        this.lastSpawnX = 0;
        this.spawnDistance = 350; // Distance between obstacles
    }

    reset() {
        this.obstacles = [];
        this.spawnTimer = 0;
        this.lastSpawnX = 0;
    }

    update(dt, speed, score) { // speed comes from Game (scrolling)
        // Move obstacles
        this.obstacles.forEach(obs => obs.update(speed));

        // Remove off-screen
        this.obstacles = this.obstacles.filter(obs => !obs.markedForDeletion);

        // Spawning Logic based on distance traveled
        // We simulate distance by tracking speed accumulation or just use timer if speed is constant-ish
        // Better: Spawn when last obstacle > SpawnDistance away from right edge

        let rightMostX = 0;
        if (this.obstacles.length > 0) {
            rightMostX = Math.max(...this.obstacles.map(o => o.x));
        }

        if (rightMostX < this.canvasWidth - this.spawnDistance) {
            this.spawnObstaclePair(score);
        }
    }

    spawnObstaclePair(score) {
        // Difficulty scaling
        const gap = Math.max(120, this.pipeGap - (score * 0.5));
        const minHeight = 50;
        const maxHeight = this.canvasHeight - gap - minHeight;

        const topHeight = Utils.randomRange(minHeight, maxHeight);

        const spawnX = this.canvasWidth + 50;

        // Top Pipe
        this.obstacles.push(new Obstacle(spawnX, 0, 'PIPE_TOP', {
            width: this.pipeWidth,
            height: topHeight,
            color: '#ff00ff' // Neon Magenta
        }));

        // Bottom Pipe
        this.obstacles.push(new Obstacle(spawnX, topHeight + gap, 'PIPE_BOTTOM', {
            width: this.pipeWidth,
            height: this.canvasHeight - (topHeight + gap),
            color: '#ff00ff'
        }));

        // Coin / Energy with 50% chance
        if (Math.random() > 0.5) {
            this.obstacles.push(new Obstacle(
                spawnX + this.pipeWidth / 2,
                topHeight + gap / 2,
                'ENERGY',
                { radius: 10, color: '#00ff66' } // Neon Green
            ));
        }
    }

    draw(ctx) {
        this.obstacles.forEach(obs => obs.draw(ctx));
    }

    checkCollisions(player) {
        const playerBounds = player.getBounds();

        for (let i = 0; i < this.obstacles.length; i++) {
            const obs = this.obstacles[i];

            let hit = false;

            if (obs.type === 'ENERGY') {
                // Circle-Circle
                const dist = Math.sqrt((player.x - obs.x) ** 2 + (player.y - obs.y) ** 2);
                if (dist < player.radius + obs.radius) {
                    hit = true;
                }
            } else {
                // Circle-Rect (Player is Circle, Pipe is Rect)
                hit = Utils.isCircleRectColliding(playerBounds, obs);
            }

            if (hit) {
                if (obs.type === 'ENERGY') {
                    obs.markedForDeletion = true;
                    return { type: 'ENERGY' };
                } else {
                    return { type: 'DEATH' };
                }
            }

            // Check for Close Call / Passing logic
            // Only for PIPES
            if (obs.type.includes('PIPE') && !obs.passed) {
                if (player.x > obs.x + obs.width) {
                    obs.passed = true;
                    // Check vertical proximity
                    // Top Pipe: player.y - radius close to obs.y + height
                    // Bottom Pipe: player.y + radius close to obs.y

                    let closeCall = false;
                    const margin = 50;

                    if (obs.type === 'PIPE_TOP') {
                        if (player.y - player.radius < obs.y + obs.height + margin) closeCall = true;
                    } else if (obs.type === 'PIPE_BOTTOM') {
                        if (player.y + player.radius > obs.y - margin) closeCall = true;
                    }

                    if (closeCall) return { type: 'CLOSE_CALL' };
                }
            }
        }
        return null;
    }
}
