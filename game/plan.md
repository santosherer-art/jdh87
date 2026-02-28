# Neon Rhythm: Project Plan

## Overview
A 2D side-scrolling rhythmic tapping game with a twist: managing an Energy Meter instead of just avoiding pipes. 
Platform: HTML5 Canvas + JavaScript (ES6 Modules) for immediate playability and rapid iteration.

## Architecture (Component-Based)
To satisfy the "Clean, commented code with separate scripts" requirement, we will use ES Modules:

1.  **`main.js`**: Entry point, initializes the Game loop.
2.  **`Game.js`**: Manages the game state (Menu, Playing, GameOver), score, and global settings.
3.  **`PlayerController.js`**: Handles physics (gravity, velocity), input (tapping, dash), and the Energy Meter.
4.  **`ObstacleSpawner.js`**: Handles procedural generation of obstacles (Pipes, Rotating Blades, etc.).
5.  **`UIManager.js`**: Manages the HUD (Energy bar, Score) and Menus.
6.  **`InputManager.js`**: Abstracts keyboard/touch inputs.
7.  **`AudioManager.js`**: Handles sound effects and music (simulated or placeholder).
8.  **`Utils.js`**: Helper functions for math, collisions (AABB/Circle), and rendering helpers (Neon Glow).

## Visual Style
-   **Background**: Dark, subtle grid moving with parallax.
-   **Colors**: High contrast Neon (Cyan, Magenta, Lime) with `shadowBlur` for glow effects.
-   **UI**: Minimalist, floating HUD.

## Core Mechanics
1.  **Physics**: standard gravity + "flap" impulse.
2.  **Energy System**:
    -   Constantly drains over time.
    -   Replenished by collecting "Energy Cells".
    -   "Ghost Dash" costs 25% energy.
3.  **Obstacles**:
    -   Static gaps.
    -   Moving obstacles (vertical movement).
    -   Rotating blades.
4.  **Twist**: Ghost Dash (Double tap or Shift key).

## Development Steps
1.  **Setup**: HTML5 Boilerplate, Canvas context, Basic Loop.
2.  **Player**: Gravity, Flap, Rendering (Cube/Shape).
3.  **World**: Scrolling background, basic obstacles (Pipes).
4.  **Energy**: Consumption, Collection items.
5.  **Advanced**: Ghost Dash, Rotating Obstacles, Particles.
6.  **Polish**: CRT shader effect (optional), Screen Shake, UI.

This plan aligns with the "Expert Game Developer" persona by using a professional, modular code structure.
