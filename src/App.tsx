import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);

  return (
    <div className="min-h-screen bg-void text-cyan flex flex-col items-center justify-center p-4 relative overflow-hidden crt-flicker">
      <div className="scanlines" />
      
      <header className="mb-8 text-center z-10 screen-tear">
        <h1 className="font-pixel text-4xl md:text-5xl mb-4 glitch" data-text="SNAKE.EXE">
          SNAKE.EXE
        </h1>
        <div className="flex items-center justify-center gap-4 mt-4 border-2 border-magenta p-2 bg-static">
          <span className="font-terminal text-2xl text-magenta">DATA_FRAGMENTS_COLLECTED:</span>
          <span className="font-pixel text-xl text-cyan animate-pulse">{score}</span>
        </div>
      </header>

      <main className="flex flex-col lg:flex-row items-start justify-center gap-8 w-full max-w-6xl z-10">
        <div className="flex-shrink-0 w-full lg:w-auto flex justify-center screen-tear" style={{animationDelay: '1.5s'}}>
          <MusicPlayer />
        </div>
        
        <div className="flex-shrink-0 bg-static p-2 border-4 border-cyan relative">
          <SnakeGame 
            onScoreChange={setScore} 
            isGameOver={isGameOver}
            setIsGameOver={setIsGameOver}
          />
        </div>
      </main>

      <footer className="mt-12 font-terminal text-2xl text-magenta z-10">
        &gt; INPUT_REQUIRED: [W,A,S,D] OR [ARROWS] TO OVERRIDE PROTOCOL
      </footer>
    </div>
  );
}
