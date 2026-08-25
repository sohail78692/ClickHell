'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RunTelemetry } from '@/types/game';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import {
  Play,
  Pause,
  RotateCcw,
  Activity,
  Flame,
  Zap,
  Target,
  Skull,
  X,
  Compass,
  Layers,
} from 'lucide-react';

interface PostMortemAutopsyProps {
  telemetry: RunTelemetry;
  challengeTitle: string;
  won: boolean;
  onClose: () => void;
}

export const PostMortemAutopsy: React.FC<PostMortemAutopsyProps> = ({
  telemetry,
  challengeTitle,
  won,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTimeMs, setCurrentTimeMs] = useState<number>(0);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  const durationMs = Math.max(1000, telemetry.endTime - telemetry.startTime);

  // Animation Loop
  useEffect(() => {
    let lastAnimTime = performance.now();
    let reqId: number;

    const animate = (now: number) => {
      if (isPlaying) {
        const dt = (now - lastAnimTime) * speedMultiplier;
        setCurrentTimeMs((prev) => {
          const next = prev + dt;
          if (next >= durationMs) {
            setIsPlaying(false);
            return durationMs;
          }
          return next;
        });
      }
      lastAnimTime = now;
      reqId = requestAnimationFrame(animate);
    };

    reqId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(reqId);
  }, [isPlaying, speedMultiplier, durationMs]);

  // Canvas Drawing
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, width, height);

    // Draw Cyber Grid
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.08)';
    ctx.lineWidth = 1;
    const gridSize = 30;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw Heatmap Layer (if enabled)
    if (showHeatmap && telemetry.points.length > 0) {
      telemetry.points.forEach((p) => {
        if (p.t <= currentTimeMs) {
          const px = p.xRatio * width;
          const py = p.yRatio * height;
          const grad = ctx.createRadialGradient(px, py, 0, px, py, 25);
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.08)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, 25, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // Draw Motion Trail Lines
    const visiblePoints = telemetry.points.filter((p) => p.t <= currentTimeMs);
    if (visiblePoints.length > 1) {
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 1; i < visiblePoints.length; i++) {
        const p1 = visiblePoints[i - 1];
        const p2 = visiblePoints[i];

        const p1X = p1.xRatio * width;
        const p1Y = p1.yRatio * height;
        const p2X = p2.xRatio * width;
        const p2Y = p2.yRatio * height;

        const ageRatio = i / visiblePoints.length;
        ctx.strokeStyle = won
          ? `rgba(16, 185, 129, ${0.2 + ageRatio * 0.8})`
          : `rgba(239, 68, 68, ${0.2 + ageRatio * 0.8})`;

        ctx.beginPath();
        ctx.moveTo(p1X, p1Y);
        ctx.lineTo(p2X, p2Y);
        ctx.stroke();
      }

      // Draw Cursor Tip
      const lastPoint = visiblePoints[visiblePoints.length - 1];
      const curX = lastPoint.xRatio * width;
      const curY = lastPoint.yRatio * height;

      ctx.fillStyle = won ? '#10b981' : '#ef4444';
      ctx.shadowColor = won ? '#10b981' : '#ef4444';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(curX, curY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // reset
    }

    // Draw Event Markers (Clicks, Traps, Hits)
    const visibleEvents = telemetry.events.filter((e) => e.t <= currentTimeMs);
    visibleEvents.forEach((ev) => {
      const ex = ev.xRatio * width;
      const ey = ev.yRatio * height;

      if (ev.type === 'valid') {
        // Green Valid Click Circle
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, ey, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (ev.type === 'fake' || ev.type === 'fatal') {
        // Red Skull / Trap Marker
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, ey, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // X icon inside
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ex - 4, ey - 4);
        ctx.lineTo(ex + 4, ey + 4);
        ctx.moveTo(ex + 4, ey - 4);
        ctx.lineTo(ex - 4, ey + 4);
        ctx.stroke();
      }
    });
  }, [currentTimeMs, showHeatmap, telemetry, won]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTimeMs(val);
  };

  const handleTogglePlay = () => {
    sound.playClick(1.2);
    if (currentTimeMs >= durationMs) {
      setCurrentTimeMs(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReset = () => {
    sound.playClick(1.2);
    setCurrentTimeMs(0);
    setIsPlaying(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#0c0e15] border-2 border-red-800 rounded p-6 shadow-[0_0_50px_rgba(239,68,68,0.4)] space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2 text-red-500 font-black tracking-wider">
            <Activity className="w-5 h-5 animate-pulse" />
            <span className="text-base sm:text-lg uppercase">POST-MORTEM AUTOPSY — {challengeTitle}</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-zinc-500 hover:text-white rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tactical Dossier Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded">
            <span className="text-[10px] text-zinc-500 block">TOTAL DISTANCE</span>
            <span className="text-sm font-bold text-white flex items-center gap-1 mt-0.5">
              <Compass className="w-3.5 h-3.5 text-cyan-400" /> {telemetry.totalDistancePx.toLocaleString()} px
            </span>
          </div>

          <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded">
            <span className="text-[10px] text-zinc-500 block">AVG VELOCITY</span>
            <span className="text-sm font-bold text-white flex items-center gap-1 mt-0.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> {telemetry.averageSpeedPxPerSec} px/s
            </span>
          </div>

          <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded">
            <span className="text-[10px] text-zinc-500 block">HESITATIONS</span>
            <span className="text-sm font-bold text-white flex items-center gap-1 mt-0.5">
              <Activity className="w-3.5 h-3.5 text-red-400" /> {telemetry.hesitationScore} stalls
            </span>
          </div>

          <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded">
            <span className="text-[10px] text-zinc-500 block">EVENTS LOGGED</span>
            <span className="text-sm font-bold text-white flex items-center gap-1 mt-0.5">
              <Target className="w-3.5 h-3.5 text-emerald-400" /> {telemetry.events.length} clicks
            </span>
          </div>
        </div>

        {/* AI Tactical Diagnosis Alert */}
        <div className="p-2.5 bg-red-950/30 border border-red-700/60 rounded text-xs text-red-300 font-mono flex items-center gap-2">
          <Skull className="w-4 h-4 text-red-500 shrink-0" />
          <span>{telemetry.diagnosis}</span>
        </div>

        {/* Tactical Replay Canvas */}
        <div className="relative w-full h-[280px] sm:h-[340px] bg-black border border-zinc-800 rounded overflow-hidden">
          <canvas
            ref={canvasRef}
            width={800}
            height={340}
            className="w-full h-full block"
          />
        </div>

        {/* Playback Controls & Timeline Scrubber */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={durationMs}
              value={currentTimeMs}
              onChange={handleScrub}
              className="w-full accent-red-500 cursor-pointer"
            />
            <span className="text-xs text-zinc-400 font-bold shrink-0 min-w-[70px] text-right">
              {(currentTimeMs / 1000).toFixed(1)}s / {(durationMs / 1000).toFixed(1)}s
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
            <div className="flex items-center gap-2">
              <CyberButton variant="danger" size="sm" onClick={handleTogglePlay}>
                {isPlaying ? <Pause className="w-3.5 h-3.5 mr-1" /> : <Play className="w-3.5 h-3.5 mr-1" />}
                {isPlaying ? 'PAUSE' : 'PLAY'}
              </CyberButton>

              <CyberButton variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="w-3.5 h-3.5 mr-1" /> REWIND
              </CyberButton>

              <button
                onClick={() => setShowHeatmap((prev) => !prev)}
                className={`px-2.5 py-1.5 rounded border text-xs font-bold flex items-center gap-1 transition-colors ${
                  showHeatmap ? 'border-red-500 bg-red-950/60 text-red-400' : 'border-zinc-800 bg-zinc-950 text-zinc-500'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> HEATMAP
              </button>
            </div>

            {/* Speed Multipliers */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-zinc-500 mr-1">SPEED:</span>
              {[0.5, 1, 2, 4].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setSpeedMultiplier(spd)}
                  className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${
                    speedMultiplier === spd
                      ? 'border-red-500 bg-red-950 text-red-400'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
