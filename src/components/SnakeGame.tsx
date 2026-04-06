import React, { useEffect, useRef, useState } from 'react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  isGameOver: boolean;
  setIsGameOver: (isGameOver: boolean) => void;
}

const GRID_SIZE = 20;
const CANVAS_SIZE = 400; // 20x20 grid of 20px cells
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame({ onScoreChange, isGameOver, setIsGameOver }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  
  // Game state refs to avoid dependency issues in requestAnimationFrame
  const snakeRef = useRef(INITIAL_SNAKE);
  const directionRef = useRef(INITIAL_DIRECTION);
  const nextDirectionRef = useRef(INITIAL_DIRECTION);
  const foodRef = useRef({ x: 5, y: 5 });
  const lastRenderTimeRef = useRef(0);
  const speedRef = useRef(8); // moves per second

  const generateFood = () => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food is on snake
      const onSnake = snakeRef.current.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!onSnake) break;
    }
    foodRef.current = newFood;
  };

  const resetGame = () => {
    snakeRef.current = INITIAL_SNAKE;
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    onScoreChange(0);
    speedRef.current = 8;
    generateFood();
    setIsGameOver(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (isGameOver && e.key === ' ') {
        resetGame();
        return;
      }

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Draw grid (static noise look)
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1;
      for (let i = 0; i <= CANVAS_SIZE; i += CANVAS_SIZE / GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(CANVAS_SIZE, i);
        ctx.stroke();
      }

      const cellSize = CANVAS_SIZE / GRID_SIZE;

      // Draw food (Magenta)
      ctx.fillStyle = '#ff00ff';
      // Glitchy food drawing
      if (Math.random() > 0.1) {
        ctx.fillRect(
          foodRef.current.x * cellSize + 2,
          foodRef.current.y * cellSize + 2,
          cellSize - 4,
          cellSize - 4
        );
      } else {
        // Glitch frame for food
        ctx.fillRect(
          foodRef.current.x * cellSize + (Math.random() * 4 - 2),
          foodRef.current.y * cellSize + (Math.random() * 4 - 2),
          cellSize,
          cellSize - 8
        );
      }

      // Draw snake (Cyan)
      snakeRef.current.forEach((segment, index) => {
        if (index === 0) {
          ctx.fillStyle = '#ffffff';
        } else {
          ctx.fillStyle = '#00ffff';
        }
        
        // Slight glitch effect on snake body randomly
        const glitchOffset = Math.random() > 0.95 ? Math.random() * 4 - 2 : 0;
        
        ctx.fillRect(
          segment.x * cellSize + 1 + glitchOffset,
          segment.y * cellSize + 1,
          cellSize - 2,
          cellSize - 2
        );
      });
    };

    const update = () => {
      if (isGameOver) return;

      directionRef.current = nextDirectionRef.current;
      const head = { ...snakeRef.current[0] };
      head.x += directionRef.current.x;
      head.y += directionRef.current.y;

      // Check collisions
      if (
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE ||
        snakeRef.current.some((segment) => segment.x === head.x && segment.y === head.y)
      ) {
        setIsGameOver(true);
        return;
      }

      const newSnake = [head, ...snakeRef.current];

      // Check food
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        const newScore = score + 1;
        setScore(newScore);
        onScoreChange(newScore);
        speedRef.current = Math.min(25, speedRef.current + 0.5); // Increase speed
        generateFood();
      } else {
        newSnake.pop();
      }

      snakeRef.current = newSnake;
    };

    const gameLoop = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(gameLoop);

      const secondsSinceLastRender = (currentTime - lastRenderTimeRef.current) / 1000;
      if (secondsSinceLastRender < 1 / speedRef.current) return;

      lastRenderTimeRef.current = currentTime;

      update();
      draw();
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isGameOver, score]);

  return (
    <div className="relative flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="bg-void"
      />
      {isGameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-void/90 border-2 border-magenta p-4 text-center">
          <h2 className="font-pixel text-2xl text-magenta mb-4 glitch" data-text="FATAL_ERROR">FATAL_ERROR</h2>
          <p className="font-terminal text-3xl text-cyan mb-6">SYSTEM_HALTED. FRAGMENTS: {score}</p>
          <button
            onClick={resetGame}
            className="px-4 py-3 font-pixel text-xs border-2 border-cyan text-cyan hover:bg-cyan hover:text-void transition-colors uppercase"
          >
            &gt; REBOOT_SEQUENCE [SPACE]
          </button>
        </div>
      )}
    </div>
  );
}
