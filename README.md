# Gladilka

A browser-based 2D platformer game built with TypeScript and Vite. Navigate through challenging levels, avoid traps, and reach the door to victory!

## Features

- **Smooth Physics**: Realistic gravity, jumping, and movement with acceleration/friction
- **Multi-Level System**: 3 unique levels with increasing difficulty
- **Pixel Art Graphics**: Custom pixel art player sprite with walking animations
- **Dynamic Traps**: Level 3 features a floor trap that activates as you approach
- **Progressive Difficulty**: 
  - Level 1: Tutorial - Simple straight path
  - Level 2: Platforming challenge with multiple platforms
  - Level 3: Trap level - Floor opens beneath you!

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/gladilka.git

# Navigate to project directory
cd gladilka

# Install dependencies
npm install
```

### Running the Game

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The game will be available at `http://localhost:5173`

## Controls

- **Move Left**: `←` Arrow or `A`
- **Move Right**: `→` Arrow or `D`
- **Jump**: `↑` Arrow, `W`, or `Space`

## Tech Stack

- **TypeScript**: Type-safe game logic
- **Vite**: Fast build tool and dev server
- **HTML5 Canvas**: 2D rendering
- **Vanilla JavaScript**: No game frameworks - pure canvas rendering

## Project Structure

```
gladilka/
├── src/
│   ├── Game.ts          # Main game loop and state management
│   ├── Player.ts        # Player physics and animations
│   ├── Level.ts         # Level definitions and trap mechanics
│   ├── InputHandler.ts  # Keyboard input handling
│   └── main.ts          # Entry point
├── public/
│   └── player_walk.png  # Player sprite sheet
├── index.html
├── style.css
└── README.md
```

## Game Mechanics

### Player Movement
- Acceleration-based movement for smooth controls
- Friction for realistic stopping
- Precise collision detection with platforms

### Level System
- Dynamic level loading
- Trap triggers based on player position
- Automatic level progression

### Lives & Scoring
- 3 lives per game
- +100 points per level completed
- Game over on 3 deaths
