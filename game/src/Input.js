export class InputManager {
    constructor() {
        this.flapPressed = false;
        this.dashPressed = false;

        this.lastTapTime = 0;
        this.doubleTapThreshold = 180; // ms (Reduced to prevent accidental dash)

        this._setupListeners();
    }

    _setupListeners() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                this.flapPressed = true;
            }
            if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
                this.dashPressed = true;
            }
            if (e.code === 'KeyP' || e.code === 'Escape') {
                // Pause Logic - handled by Game usually but can be polled
            }
        });

        // Mouse / Touch
        window.addEventListener('mousedown', (e) => this._handleTap(e));
        window.addEventListener('touchstart', (e) => {
            // Prevent default zooming/scrolling on touch
            // e.preventDefault(); 
            this._handleTap(e);
        }, { passive: false });
    }

    _handleTap(e) {
        const currentTime = new Date().getTime();
        const tapGap = currentTime - this.lastTapTime;

        if (tapGap < this.doubleTapThreshold && tapGap > 0) {
            this.dashPressed = true;
            this.flapPressed = false; // Prioritize dash if double tap
        } else {
            this.flapPressed = true;
        }

        this.lastTapTime = currentTime;
    }

    // Call this at the end of the frame to reset one-shot inputs
    clear() {
        this.flapPressed = false;
        this.dashPressed = false;
    }

    // Get current frame input
    getState() {
        return {
            flap: this.flapPressed,
            dash: this.dashPressed
        };
    }
}
