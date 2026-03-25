import React, { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 120;

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Game state refs to avoid dependency issues in the game loop
  const snakeRef = useRef<Point[]>([{ x: 10, y: 10 }]);
  const directionRef = useRef<Direction>('RIGHT');
  const nextDirectionRef = useRef<Direction>('RIGHT');
  const foodRef = useRef<Point>({ x: 15, y: 10 });
  const speedRef = useRef(INITIAL_SPEED);
  const lastRenderTimeRef = useRef(0);
  const requestRef = useRef<number>();

  const generateFood = (snake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  };

  const resetGame = () => {
    snakeRef.current = [{ x: 10, y: 10 }];
    directionRef.current = 'RIGHT';
    nextDirectionRef.current = 'RIGHT';
    foodRef.current = generateFood(snakeRef.current);
    speedRef.current = INITIAL_SPEED;
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted) {
        if (gameOver) {
          resetGame();
        } else {
          setIsPaused(prev => !prev);
        }
        return;
      }

      if (gameOver || isPaused || !hasStarted) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') nextDirectionRef.current = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') nextDirectionRef.current = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') nextDirectionRef.current = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') nextDirectionRef.current = 'RIGHT';
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused, hasStarted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid (harsh magenta lines)
      ctx.strokeStyle = 'rgba(255, 0, 255, 0.2)'; 
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
      }

      // Draw food (Magenta block)
      ctx.fillStyle = '#ff00ff';
      ctx.fillRect(
        foodRef.current.x * CELL_SIZE,
        foodRef.current.y * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE
      );

      // Draw snake (Cyan blocks)
      snakeRef.current.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#ffffff' : '#00ffff';
        ctx.fillRect(
          segment.x * CELL_SIZE,
          segment.y * CELL_SIZE,
          CELL_SIZE,
          CELL_SIZE
        );
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(
          segment.x * CELL_SIZE,
          segment.y * CELL_SIZE,
          CELL_SIZE,
          CELL_SIZE
        );
      });
    };

    const update = () => {
      if (gameOver || isPaused || !hasStarted) return;

      directionRef.current = nextDirectionRef.current;
      const head = { ...snakeRef.current[0] };

      switch (directionRef.current) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
      }

      // Wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        return;
      }

      // Self collision
      if (snakeRef.current.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        return;
      }

      snakeRef.current.unshift(head);

      // Food collision
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        foodRef.current = generateFood(snakeRef.current);
        // Increase speed slightly
        speedRef.current = Math.max(40, speedRef.current - 3);
      } else {
        snakeRef.current.pop();
      }
    };

    const gameLoop = (currentTime: number) => {
      requestRef.current = requestAnimationFrame(gameLoop);

      const secondsSinceLastRender = (currentTime - lastRenderTimeRef.current);
      if (secondsSinceLastRender < speedRef.current) return;

      lastRenderTimeRef.current = currentTime;

      update();
      draw();
    };

    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameOver, isPaused, hasStarted, highScore]);

  return (
    <div className="flex flex-col items-center gap-6 font-mono w-full">
      <div className="flex justify-between w-full px-2 border-b-4 border-cyan pb-4">
        <div className="flex flex-col items-start">
          <span className="text-magenta text-lg uppercase tracking-widest">DATA_COLLECTED</span>
          <span className="text-cyan text-4xl font-bold">{score}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-magenta text-lg uppercase tracking-widest">MAX_CAPACITY</span>
          <span className="text-cyan text-4xl font-bold">{highScore}</span>
        </div>
      </div>

      <div className="relative p-2 bg-black border-4 border-magenta">
        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
          className="bg-black block"
        />
        
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 p-4 text-center border-4 border-cyan m-2">
            {!hasStarted ? (
              <>
                <h2 className="text-4xl font-bold text-magenta mb-6 glitch" data-text="AWAITING_INPUT">AWAITING_INPUT</h2>
                <button
                  onClick={resetGame}
                  className="px-6 py-3 bg-cyan text-black text-2xl font-bold hover:bg-magenta hover:text-white transition-none border-4 border-transparent hover:border-cyan"
                >
                  [ INITIALIZE ]
                </button>
              </>
            ) : gameOver ? (
              <>
                <h2 className="text-5xl font-bold text-magenta mb-2 glitch" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                <p className="text-cyan text-xl mb-8">SECTOR_CORRUPTED: {score}</p>
                <button
                  onClick={resetGame}
                  className="px-6 py-3 bg-magenta text-black text-2xl font-bold hover:bg-cyan hover:text-black transition-none border-4 border-transparent hover:border-magenta"
                >
                  [ REBOOT_SYSTEM ]
                </button>
              </>
            ) : isPaused ? (
              <>
                <h2 className="text-4xl font-bold text-cyan mb-8 animate-pulse">SYSTEM_HALTED</h2>
                <button
                  onClick={() => setIsPaused(false)}
                  className="px-6 py-3 bg-transparent border-4 border-cyan text-cyan text-2xl font-bold hover:bg-cyan hover:text-black transition-none"
                >
                  [ RESUME_EXECUTION ]
                </button>
              </>
            ) : null}
          </div>
        )}
      </div>
      
      <div className="text-magenta text-lg flex gap-8 border-t-2 border-cyan pt-4 w-full justify-center bg-black">
        <span>INPUT: [W,A,S,D]</span>
        <span>INTERRUPT: [SPACE]</span>
      </div>
    </div>
  );
}
