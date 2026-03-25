import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: 'DATA_STREAM_01',
    artist: 'UNKNOWN_ENTITY',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 2,
    title: 'CORRUPTED_SECTOR',
    artist: 'UNKNOWN_ENTITY',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 3,
    title: 'VOID_RESONANCE',
    artist: 'UNKNOWN_ENTITY',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <div className="bg-black border-2 border-cyan p-4 w-full max-w-md mx-auto flex flex-col gap-4 relative font-mono">
      <div className="flex items-center gap-4 border-b-2 border-cyan pb-4">
        <div className="w-16 h-16 bg-magenta flex items-center justify-center border-2 border-cyan">
          <Terminal className="text-black w-10 h-10" />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-cyan font-bold text-2xl truncate uppercase">
            {currentTrack.title}
          </h3>
          <p className="text-magenta text-lg truncate uppercase">{currentTrack.artist}</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 mt-2">
        <button
          onClick={prevTrack}
          className="text-cyan hover:text-magenta hover:bg-cyan hover:text-black p-2 border-2 border-transparent hover:border-cyan transition-none focus:outline-none"
        >
          <SkipBack className="w-8 h-8" />
        </button>
        <button
          onClick={togglePlay}
          className="w-16 h-16 bg-cyan hover:bg-magenta text-black flex items-center justify-center border-2 border-cyan hover:border-magenta transition-none focus:outline-none"
        >
          {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
        </button>
        <button
          onClick={nextTrack}
          className="text-cyan hover:text-magenta hover:bg-cyan hover:text-black p-2 border-2 border-transparent hover:border-cyan transition-none focus:outline-none"
        >
          <SkipForward className="w-8 h-8" />
        </button>
      </div>

      <div className="flex items-center gap-3 mt-4 bg-cyan/10 p-2 border border-cyan">
        <button onClick={() => setIsMuted(!isMuted)} className="text-cyan hover:text-magenta focus:outline-none">
          {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-2 bg-black border border-cyan appearance-none cursor-pointer accent-magenta"
        />
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleEnded}
        className="hidden"
      />
    </div>
  );
}
