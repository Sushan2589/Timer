import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scaleFactor, setScaleFactor] = useState(1); // new for dynamic scaling

  const containerRef = useRef(null);
  const timerRef = useRef(null); // ref for timer element
  const requestRef = useRef(null);
  const startTimeRef = useRef(0);
  const accumulatedTimeRef = useRef(0);

  // High-performance timer
  const animate = (timestamp) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    const elapsed = timestamp - startTimeRef.current;
    setTime(accumulatedTimeRef.current + elapsed);
    requestRef.current = requestAnimationFrame(animate);
  };

  const handleStartPause = () => {
    if (!isRunning) {
      setIsRunning(true);
      startTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current);
      setIsRunning(false);
      accumulatedTimeRef.current = time;
      startTimeRef.current = 0;
    }
  };

  const handleStop = () => {
    cancelAnimationFrame(requestRef.current);
    setIsRunning(false);
    setTime(0);
    accumulatedTimeRef.current = 0;
    startTimeRef.current = 0;
  };

  // Fullscreen with landscape lock
  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      try {
        await containerRef.current.requestFullscreen();
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape').catch(() => {});
        }
      } catch {console.log("Some error")}
    } else {
      document.exitFullscreen();
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Dynamic timer scaling to fit width
  useEffect(() => {
    if (!timerRef.current || !containerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      const containerWidth = containerRef.current.offsetWidth * 0.9; // 90% of screen
      const timerWidth = timerRef.current.offsetWidth;
      const newScale = containerWidth / timerWidth;
      setScaleFactor(newScale > 1 ? 1 : newScale); // never scale > 1
    });

    resizeObserver.observe(containerRef.current);
    resizeObserver.observe(timerRef.current);

    return () => resizeObserver.disconnect();
  }, [isFullscreen, time]);

  // Time formatting
  const pad = (num, length = 2) => num.toString().padStart(length, '0');
  const hours = Math.floor(time / 3600000);
  const minutes = Math.floor((time / 60000) % 60);
  const seconds = Math.floor((time / 1000) % 60);
  const milliseconds = Math.floor((time % 1000) / 10);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center w-screen h-screen overflow-hidden text-white selection:bg-white selection:text-black font-mono transition-colors duration-700 bg-linear-to-br from-zinc-950 via-zinc-900 to-black"
    >
      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]" />

      {/* Timer */}
      <div
        ref={timerRef}
        className={`relative flex flex-col sm:flex-row items-baseline tabular-nums tracking-tight transition-transform duration-500 ease-out`}
        style={{ transform: `scale(${scaleFactor})` }}
      >
        <span className="text-[4rem] sm:text-[7rem] md:text-[10rem] font-bold leading-none drop-shadow-2xl">
          {pad(hours)}:{pad(minutes)}:{pad(seconds)}
        </span>
        <span className="text-[2rem] sm:text-[4rem] md:text-[6rem] font-light text-zinc-500 ml-0 sm:ml-2 md:ml-4 leading-none w-[90px] sm:w-[140px] md:w-[180px] text-center sm:text-left">
          .{pad(milliseconds)}
        </span>
      </div>

      {/* Controls */}
      <div className="relative flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-16 mt-10 sm:mt-20">
        <button
          onClick={handleStartPause}
          className="px-6 sm:px-8 py-3 text-base sm:text-lg font-semibold tracking-[0.2em] uppercase text-zinc-300 hover:text-white transition-all duration-300"
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>

        <button
          onClick={handleStop}
          className="px-6 sm:px-8 py-3 text-base sm:text-lg font-semibold tracking-[0.2em] uppercase text-zinc-500 hover:text-white transition-all duration-300"
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          Stop
        </button>
      </div>

      {/* Fullscreen */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 sm:top-6 right-4 sm:right-6 p-2 text-zinc-600 hover:text-white transition-colors duration-300 focus:outline-none"
        aria-label="Toggle Fullscreen"
      >
        {isFullscreen ? (
          <svg className="w-6 sm:w-8 h-6 sm:h-8" fill="none" stroke="#F5F5F5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 9L4 4m0 0v4m0-4h4m7 5l5-5m0 0v4m0-4h-4M9 15l-5 5m0 0v-4m0 4h4m7-5l5 5m0 0v-4m0 4h-4" />
          </svg>
        ) : (
          <svg className="w-6 sm:w-8 h-6 sm:h-8" fill="none" stroke="#F5F5F5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        )}
      </button>
    </div>
  );
}