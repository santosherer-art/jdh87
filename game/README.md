# Neon Rhythm: Energy Drive

A high-octane, neon-drenched rhythmic survival game.

## Instructions
1.  **Objective**: Survive as long as possible.
2.  **Controls**:
    -   **Tap / Click / Space**: Flap (Jump).
    -   **Double Tap / Shift**: Ghost Dash (Invincible, Costs 25% Energy).
3.  **Mechanics**:
    -   **Energy**: Constantly drains. Collect Green Orbs to replenish.
    -   **Combo**: Close calls increase multiplier.
    -   **Dash**: Use wisely to punch through obstacles.

## How to Run
Due to modern browser security (CORS), you cannot simply double-click `index.html`. You must run a local server.

### Option 1: VS Code (Recommended)
1.  Open this folder in VS Code.
2.  Install the "Live Server" extension.
3.  Right-click `index.html` -> "Open with Live Server".

### Option 2: Python
If you have Python installed:
```bash
python -m http.server
```
Then open `http://localhost:8000`.

### Option 3: Node.js
```bash
npx serve
```

## Project Structure
-   `src/main.js`: Entry point.
-   `src/Game.js`: Core game loop and logic.
-   `src/Player.js`: Player physics and rendering.
-   `src/ObstacleManager.js`: Procedural generation.
-   `src/Input.js`: Input handling.
-   `src/Utils.js`: Helper functions.
