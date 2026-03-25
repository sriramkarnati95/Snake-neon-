import React from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan font-mono crt relative overflow-hidden flex flex-col noise-bg">
      <div className="scanlines"></div>

      <header className="w-full p-4 border-b-4 border-magenta flex justify-between items-center z-10 bg-black">
        <h1 className="text-5xl font-bold tracking-widest uppercase glitch text-magenta" data-text="SYS.SNAKE_PROTOCOL">
          SYS.SNAKE_PROTOCOL
        </h1>
        <div className="text-cyan text-2xl animate-pulse border-2 border-cyan px-2 py-1">
          STATUS: ONLINE_
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-start justify-center gap-12 p-8 z-10 w-full max-w-7xl mx-auto">
        <div className="flex-1 flex justify-center items-center w-full border-4 border-cyan p-4 bg-black relative shadow-[8px_8px_0px_#ff00ff]">
          <div className="absolute top-0 left-0 bg-cyan text-black px-3 py-1 text-xl font-bold -translate-y-full border-t-4 border-l-4 border-r-4 border-cyan">EXECUTE: snake.exe</div>
          <SnakeGame />
        </div>
        
        <div className="w-full lg:w-96 flex flex-col gap-8">
          <div className="bg-black p-6 border-4 border-magenta relative shadow-[8px_8px_0px_#00ffff]">
            <div className="absolute top-0 right-0 bg-magenta text-black px-3 py-1 text-xl font-bold -translate-y-full border-t-4 border-l-4 border-r-4 border-magenta">AUDIO_SUBSYSTEM</div>
            <h2 className="text-3xl font-bold text-cyan mb-2 flex items-center gap-2 mt-2 uppercase">
              <span className="w-4 h-4 bg-magenta animate-ping" />
              DECRYPTING...
            </h2>
            <p className="text-magenta text-lg mb-6 uppercase tracking-widest border-b-2 border-magenta pb-2">
              &gt; INTERCEPTING_AI_TRANSMISSIONS
            </p>
            <MusicPlayer />
          </div>
        </div>
      </main>
    </div>
  );
}
