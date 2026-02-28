import { Utils } from './Utils.js';

export class PlayerController {
    constructor(startX, startY) {
        this.x = startX;
        this.y = startY;
        this.radius = 15;
        this.velocity = 0;
        this.gravity = 0.4; // Reduced gravity
        this.lift = -7;    // Reduced flap strength
        this.energy = 100;
        this.maxEnergy = 100;
        this.energyDrainRate = 3; // Reduced to match slower game speed

        this.isDashing = false;
        this.dashTimer = 0;
        this.dashDuration = 15; // frames (approx 0.25s)
        this.dashCost = 25;

        this.rotation = 0;
        this.color = '#00ffff'; // Neon Cyan
    }

    update() {
        // Gravity
        if (!this.isDashing) {
            this.velocity += this.gravity;
            this.y += this.velocity;

            // Rotation based on velocity
            this.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (this.velocity * 0.1)));
        } else {
            // Dash physics (stay level or move straight)
            this.velocity = 0;
            this.rotation += 0.5; // Spin during dash
            this.dashTimer--;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
                this.rotation = 0;
            }
        }

        // Energy Drain
        this.energy -= (this.energyDrainRate / 60);
        if (this.energy < 0) this.energy = 0;
    }

    flap() {
        if (this.isDashing) return;
        this.velocity = this.lift;
    }

    dash() {
        if (this.isDashing) return;
        if (this.energy >= this.dashCost) {
            this.energy -= this.dashCost;
            this.isDashing = true;
            this.dashTimer = this.dashDuration;
            // Provide a small lift to prevent falling into pits right after
            this.velocity = 0;
        }
    }

    addEnergy(amount) {
        this.energy += amount;
        if (this.energy > this.maxEnergy) this.energy = this.maxEnergy;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.isDashing ? '#ff00cc' : this.color;
        ctx.fillStyle = this.isDashing ? '#ff00cc' : this.color;

        // Draw Player (Triangle)
        ctx.beginPath();
        const size = this.radius;
        ctx.moveTo(size, 0);
        ctx.lineTo(-size, -size);
        ctx.lineTo(-size, size);
        ctx.closePath();
        ctx.fill();

        // Inner core
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    getBounds() {
        // Simple circle collision
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }
}
