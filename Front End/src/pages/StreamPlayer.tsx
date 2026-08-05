import { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, Play, Pause, Volume2, VolumeX, Maximize, Minimize, 
  Wifi, Cpu, Settings, Activity, Sparkles, Smartphone, Tv, 
  AlertCircle, Info, ChevronLeft, Layout, ShieldCheck, Gamepad 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSocket } from '../hooks/useSocket';
import { Game, StreamPreset } from '../types';

export default function StreamPlayer() {
  const { isConnected, socket, emit } = useSocket();

  // Screen/Player states
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [inputSimulationEnabled, setInputSimulationEnabled] = useState(true);

  // Xbox / TV Optimization States
  const [isTvMode, setIsTvMode] = useState(false);
  const [isCursorHidden, setIsCursorHidden] = useState(false);
  const [connectedGamepads, setConnectedGamepads] = useState<{ index: number; id: string; connected: boolean; mapping: string }[]>([]);
  const [activeGamepadButtons, setActiveGamepadButtons] = useState<Record<string, boolean>>({});

  // Fallback states in case socket is disconnected
  const [isStreaming, setIsStreaming] = useState(true);
  const [activeGame, setActiveGame] = useState<Game>({
    id: 'game-1',
    title: 'League of Legends: Wild Rift',
    genre: 'MOBA',
    coverUrl: '🎮',
    recommendedFps: 120,
    popularity: 5
  });
  const [resolution, setResolution] = useState<'1080p' | '720p' | '1440p'>('720p');
  const [fps, setFps] = useState<number>(120);
  const [bitrate, setBitrate] = useState<number>(12);
  const [codec, setCodec] = useState('h265');
  const [liveLatency, setLiveLatency] = useState(4.2);
  const [packetLoss, setPacketLoss] = useState(0.00);
  const [lastKeyPressed, setLastKeyPressed] = useState<string>('NONE');
  const [keyLatency, setKeyLatency] = useState<number>(4.2);
  const [buttonPressedHistory, setButtonPressedHistory] = useState<string[]>([]);

  // DOM Refs
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Game list for fallbacks / interactive switching
  const games: Game[] = [
    { id: 'game-1', title: 'League of Legends: Wild Rift', genre: 'MOBA', coverUrl: '🎮', recommendedFps: 120, popularity: 5 },
    { id: 'game-2', title: 'Genshin Impact Mobile', genre: 'RPG', coverUrl: '⚔️', recommendedFps: 60, popularity: 5 },
    { id: 'game-3', title: 'Minecraft PE', genre: 'Sandbox', coverUrl: '🧱', recommendedFps: 120, popularity: 4 },
    { id: 'game-4', title: 'RetroArch: GBA Emulator', genre: 'Emulator', coverUrl: '🕹️', recommendedFps: 60, popularity: 4 },
    { id: 'game-5', title: 'Brawl Stars', genre: 'Action', coverUrl: '💥', recommendedFps: 120, popularity: 5 },
    { id: 'game-6', title: 'Grid Autosport', genre: 'Racing', coverUrl: '🏎️', recommendedFps: 60, popularity: 4 },
  ];

  // Socket integration
  useEffect(() => {
    if (!socket) return;

    function handleInitialState(state: any) {
      setIsStreaming(state.isStreaming);
      setVolume(state.volume);
      setCodec(state.codec);
      setButtonPressedHistory(state.buttonPressedHistory);
      
      const foundGame = games.find(g => g.id === state.activeGameId);
      if (foundGame) setActiveGame(foundGame);

      if (state.activePresetId === 'preset-pro') {
        setResolution('720p');
        setFps(120);
        setBitrate(12);
      } else if (state.activePresetId === 'preset-cinema') {
        setResolution('1080p');
        setFps(60);
        setBitrate(18);
      } else {
        setResolution('720p');
        setFps(30);
        setBitrate(4);
      }
    }

    socket.on('initial-state', handleInitialState);

    socket.on('streaming-updated', (streamingStatus: boolean) => {
      setIsStreaming(streamingStatus);
    });

    socket.on('active-game-updated', (gameId: string) => {
      const foundGame = games.find(g => g.id === gameId);
      if (foundGame) setActiveGame(foundGame);
    });

    socket.on('volume-updated', (vol: number) => {
      setVolume(vol);
    });

    socket.on('codec-updated', (newCodec: string) => {
      setCodec(newCodec);
    });

    socket.on('metrics-update', (metrics: any) => {
      setLiveLatency(metrics.liveLatency);
      setPacketLoss(metrics.packetLoss);
    });

    socket.on('button-pressed', (data: any) => {
      setLastKeyPressed(data.button);
      setKeyLatency(data.latency);
      setButtonPressedHistory(data.history);
    });

    return () => {
      socket.off('initial-state', handleInitialState);
      socket.off('streaming-updated');
      socket.off('active-game-updated');
      socket.off('volume-updated');
      socket.off('codec-updated');
      socket.off('metrics-update');
      socket.off('button-pressed');
    };
  }, [socket]);

  // Offline latency and packet loss simulation
  useEffect(() => {
    if (isConnected || !isStreaming || !isPlaying) return;

    const interval = setInterval(() => {
      setLiveLatency(Number((3.8 + Math.random() * 0.9).toFixed(1)));
      setPacketLoss(Number((Math.random() * 0.008).toFixed(3)));
    }, 1500);

    return () => clearInterval(interval);
  }, [isConnected, isStreaming, isPlaying]);

  // Xbox Edge and TV Auto-Detection
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isXbox = ua.includes('xbox') || ua.includes('xuid');
    const isTv = ua.includes('smart-tv') || ua.includes('googletv') || ua.includes('appletv') || ua.includes('tizen') || ua.includes('webos');
    if (isXbox || isTv) {
      setIsTvMode(true);
    }
  }, []);

  // Hide Cursor on Mouse/Inactivity
  useEffect(() => {
    let timeoutId: any;

    const handleInteraction = () => {
      setIsCursorHidden(false);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        // Hide cursor only in TV mode or Fullscreen mode
        if (isTvMode || isFullscreen) {
          setIsCursorHidden(true);
        }
      }, 3000);
    };

    window.addEventListener('mousemove', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    window.addEventListener('mousedown', handleInteraction);

    return () => {
      window.removeEventListener('mousemove', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('mousedown', handleInteraction);
      clearTimeout(timeoutId);
    };
  }, [isTvMode, isFullscreen]);

  // Gamepad API Connection & Polling Loop
  useEffect(() => {
    let animationFrameId: number;
    const prevButtonsState: Record<number, Record<number, boolean>> = {};
    const prevAxesState: Record<number, Record<string, boolean>> = {};

    const pollGamepads = () => {
      const gamepadsList = navigator.getGamepads ? navigator.getGamepads() : [];
      const currentList: { index: number; id: string; connected: boolean; mapping: string }[] = [];
      const activeButtons: Record<string, boolean> = {};

      for (let i = 0; i < gamepadsList.length; i++) {
        const gp = gamepadsList[i];
        if (gp && gp.connected) {
          currentList.push({
            index: gp.index,
            id: gp.id,
            connected: true,
            mapping: gp.mapping || 'standard'
          });

          // Polling buttons
          if (!prevButtonsState[gp.index]) prevButtonsState[gp.index] = {};
          const currentButtons = prevButtonsState[gp.index];

          gp.buttons.forEach((btn, bIdx) => {
            const pressed = btn.pressed;
            let mappedLabel = '';
            
            // Map indexes to controller labels
            switch (bIdx) {
              case 0: mappedLabel = 'A'; break;
              case 1: mappedLabel = 'B'; break;
              case 2: mappedLabel = 'X'; break;
              case 3: mappedLabel = 'Y'; break;
              case 4: mappedLabel = 'LT'; break; // LB maps to LT action
              case 5: mappedLabel = 'RT'; break; // RB maps to RT action
              case 6: mappedLabel = 'LT'; break;
              case 7: mappedLabel = 'RT'; break;
              case 8: mappedLabel = 'BACK'; break;
              case 9: mappedLabel = 'START'; break;
              case 12: mappedLabel = 'DPAD_UP'; break;
              case 13: mappedLabel = 'DPAD_DOWN'; break;
              case 14: mappedLabel = 'DPAD_LEFT'; break;
              case 15: mappedLabel = 'DPAD_RIGHT'; break;
            }

            if (pressed) {
              activeButtons[mappedLabel] = true;
              // Also support generic virtual highlighting for specific raw buttons
              activeButtons[`btn_${bIdx}`] = true;
            }

            // Detect down-transition (was not pressed, is pressed now)
            if (pressed && !currentButtons[bIdx]) {
              if (mappedLabel) {
                simulateButtonPress(mappedLabel);
              }
            }

            currentButtons[bIdx] = pressed;
          });

          // Polling Left Stick Axes for D-Pad emulation
          if (!prevAxesState[gp.index]) prevAxesState[gp.index] = { left: false, right: false, up: false, down: false };
          const axes = gp.axes;
          if (axes && axes.length >= 2) {
            const x = axes[0];
            const y = axes[1];
            const deadzone = 0.5;

            const currentAxes = {
              left: x < -deadzone,
              right: x > deadzone,
              up: y < -deadzone,
              down: y > deadzone
            };
            const prevAxes = prevAxesState[gp.index];

            if (currentAxes.left) activeButtons['DPAD_LEFT'] = true;
            if (currentAxes.right) activeButtons['DPAD_RIGHT'] = true;
            if (currentAxes.up) activeButtons['DPAD_UP'] = true;
            if (currentAxes.down) activeButtons['DPAD_DOWN'] = true;

            // Trigger action on press down
            if (currentAxes.left && !prevAxes.left) simulateButtonPress('DPAD_LEFT');
            if (currentAxes.right && !prevAxes.right) simulateButtonPress('DPAD_RIGHT');
            if (currentAxes.up && !prevAxes.up) simulateButtonPress('DPAD_UP');
            if (currentAxes.down && !prevAxes.down) simulateButtonPress('DPAD_DOWN');

            prevAxesState[gp.index] = currentAxes;
          }
        }
      }

      setConnectedGamepads(currentList);
      setActiveGamepadButtons(activeButtons);
      animationFrameId = requestAnimationFrame(pollGamepads);
    };

    animationFrameId = requestAnimationFrame(pollGamepads);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isConnected]);

  // Handle local keyboard inputs for simulated gameplay/gamepad triggering
  useEffect(() => {
    if (!inputSimulationEnabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      let btn = '';
      if (e.key === ' ' || e.key === 'Spacebar') btn = 'A';
      else if (e.key === 'Enter') btn = 'START';
      else if (e.key === 'Escape') btn = 'BACK';
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') btn = 'DPAD_UP';
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') btn = 'DPAD_DOWN';
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') btn = 'DPAD_LEFT';
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') btn = 'DPAD_RIGHT';
      else if (e.key === 'q' || e.key === 'Q') btn = 'LT';
      else if (e.key === 'e' || e.key === 'E') btn = 'RT';
      else if (e.key === 'f' || e.key === 'F') btn = 'X';
      else if (e.key === 'r' || e.key === 'R') btn = 'Y';
      else if (e.key === 'c' || e.key === 'C') btn = 'B';

      if (btn) {
        e.preventDefault();
        simulateButtonPress(btn);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputSimulationEnabled, isConnected]);

  const simulateButtonPress = (btn: string) => {
    if (isConnected) {
      emit('button-press', btn);
    } else {
      setLastKeyPressed(btn);
      const pressLatency = Number((3.5 + Math.random() * 1.5).toFixed(1));
      setKeyLatency(pressLatency);
      setButtonPressedHistory(prev => [btn, ...prev.slice(0, 5)]);
    }
  };

  // Canvas Game Simulation Engine (renders unique animations based on activeGame and input presses!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let frameCount = 0;
    
    // Spaceship / retro arcade stats
    let shipX = canvas.width / 2;
    let shipY = canvas.height - 100;
    let lasers: { x: number, y: number, life: number }[] = [];
    let asteroids: { x: number, y: number, size: number, speed: number }[] = [];
    let stars: { x: number, y: number, size: number, speed: number }[] = Array.from({ length: 40 }, () => ({
      x: Math.random() * 1280,
      y: Math.random() * 720,
      size: Math.random() * 2 + 1,
      speed: Math.random() * 3 + 1
    }));

    // RPG / Character state
    let playerX = 200;
    let playerY = 450;
    let slashAnim = 0;
    let slashes: { x: number, y: number, rad: number, life: number }[] = [];
    let enemies: { x: number, y: number, hp: number }[] = [
      { x: 500, y: 450, hp: 100 },
      { x: 800, y: 450, hp: 100 },
    ];

    // Racing game stats
    let playerLane = 1; // 0, 1, 2
    let roadOffsets = 0;
    let traffic: { lane: number, y: number, color: string, speed: number }[] = [
      { lane: 0, y: -200, color: '#ef4444', speed: 4 },
      { lane: 2, y: -500, color: '#3b82f6', speed: 3 },
    ];

    // Trigger actions on button press
    if (lastKeyPressed !== 'NONE') {
      if (activeGame.id === 'game-4') { // Space Defender
        if (lastKeyPressed === 'A' || lastKeyPressed === 'RT' || lastKeyPressed === 'X') {
          lasers.push({ x: shipX, y: shipY - 15, life: 30 });
        }
        if (lastKeyPressed === 'DPAD_LEFT') shipX = Math.max(50, shipX - 50);
        if (lastKeyPressed === 'DPAD_RIGHT') shipX = Math.min(canvas.width - 50, shipX + 50);
        if (lastKeyPressed === 'DPAD_UP') shipY = Math.max(100, shipY - 50);
        if (lastKeyPressed === 'DPAD_DOWN') shipY = Math.min(canvas.height - 100, shipY + 50);
      } else if (activeGame.id === 'game-2') { // Genshin RPG
        if (lastKeyPressed === 'A' || lastKeyPressed === 'RT' || lastKeyPressed === 'X' || lastKeyPressed === 'Y') {
          slashAnim = 15;
          slashes.push({ x: playerX + 40, y: playerY, rad: 50, life: 10 });
          enemies.forEach(enemy => {
            if (Math.abs(enemy.x - playerX) < 120) {
              enemy.hp = Math.max(0, enemy.hp - 25);
              if (enemy.hp === 0) {
                setTimeout(() => { enemy.hp = 100; }, 2000);
              }
            }
          });
        }
        if (lastKeyPressed === 'DPAD_LEFT') playerX = Math.max(50, playerX - 40);
        if (lastKeyPressed === 'DPAD_RIGHT') playerX = Math.min(canvas.width - 250, playerX + 40);
      } else if (activeGame.id === 'game-6') { // Grid Racing
        if (lastKeyPressed === 'DPAD_LEFT') playerLane = Math.max(0, playerLane - 1);
        if (lastKeyPressed === 'DPAD_RIGHT') playerLane = Math.min(2, playerLane + 1);
      }
    }

    const renderLoop = () => {
      frameCount++;
      
      // Clear canvas with deep space/console black
      ctx.fillStyle = '#070708';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (!isStreaming) {
        // Render standby calibration pattern
        drawStandbyPattern(ctx, canvas, frameCount);
      } else if (!isPlaying) {
        // Paused overlay
        ctx.fillStyle = 'rgba(10, 10, 11, 0.85)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = 'bold 36px font-sans, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('STREAM PAUSED', canvas.width / 2, canvas.height / 2);
        ctx.font = '16px font-mono, monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Click play or press Controller Space to resume stream feed', canvas.width / 2, canvas.height / 2 + 50);
      } else {
        // Render specific game animations
        switch (activeGame.id) {
          case 'game-4': // RetroArch: GBA Space Defender
            renderSpaceDefender(ctx, canvas, frameCount, stars, shipX, shipY, lasers, asteroids);
            break;
          case 'game-2': // Genshin RPG Simulation
            renderGenshinRPG(ctx, canvas, frameCount, playerX, playerY, slashAnim, slashes, enemies);
            if (slashAnim > 0) slashAnim--;
            break;
          case 'game-6': // Grid Autosport Racing
            renderGridRacing(ctx, canvas, frameCount, playerLane, roadOffsets, traffic);
            roadOffsets = (roadOffsets + 12) % 100;
            break;
          case 'game-1': // League MOBA
            renderMobaArena(ctx, canvas, frameCount);
            break;
          case 'game-5': // Brawl Stars isometric action
            renderBrawlStars(ctx, canvas, frameCount);
            break;
          default: // Default generic interactive feed
            renderDefaultFeed(ctx, canvas, frameCount);
            break;
        }

        // Draw HUD scanlines and glowing overlay
        drawOverlayFilters(ctx, canvas);
      }

      // Schedule next frame according to target FPS
      const frameDelay = 1000 / fps;
      animationId = setTimeout(() => {
        renderLoop();
      }, frameDelay) as any;
    };

    renderLoop();

    return () => {
      clearTimeout(animationId);
    };
  }, [activeGame.id, isStreaming, isPlaying, fps, resolution, lastKeyPressed]);

  // Visual simulation: Standby test card
  const drawStandbyPattern = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number) => {
    // Elegant digital test card
    const gridCols = 8;
    const gridRows = 8;
    const cellW = canvas.width / gridCols;
    const cellH = canvas.height / gridRows;

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const val = (r + c + Math.floor(frameCount / 30)) % 4;
        if (val === 0) ctx.fillStyle = '#111827';
        else if (val === 1) ctx.fillStyle = '#064e3b';
        else if (val === 2) ctx.fillStyle = '#022c22';
        else ctx.fillStyle = '#09090b';
        ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
      }
    }

    // Grid overlays
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= canvas.width; i += 40) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for (let j = 0; j <= canvas.height; j += 40) {
      ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
    }

    // Centered alignment ring
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 160, 0, Math.PI * 2);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px font-sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAMEBRIDGE SIGNALLING PIPELINE', canvas.width / 2, canvas.height / 2 - 20);

    ctx.fillStyle = '#22c55e';
    ctx.font = 'semibold 14px font-mono, monospace';
    ctx.fillText('STATUS: WEBRTC PEER CHANNEL DISCONNECTED', canvas.width / 2, canvas.height / 2 + 25);

    ctx.fillStyle = '#64748b';
    ctx.font = '12px font-mono, monospace';
    ctx.fillText('Please head to the Dashboard to initiate streaming casting', canvas.width / 2, canvas.height / 2 + 65);
  };

  // Visual simulation: Space Defender GBA
  const renderSpaceDefender = (
    ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number,
    stars: any[], shipX: number, shipY: number, lasers: any[], asteroids: any[]
  ) => {
    // Stars
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
      ctx.fillRect(star.x, star.y, star.size, star.size);
      star.y = (star.y + star.speed) % canvas.height;
    });

    // Handle asteroids
    if (frameCount % 60 === 0 && asteroids.length < 5) {
      asteroids.push({
        x: Math.random() * canvas.width,
        y: -50,
        size: Math.random() * 30 + 15,
        speed: Math.random() * 3 + 1.5
      });
    }

    ctx.fillStyle = '#475569';
    asteroids.forEach((ast, idx) => {
      ctx.beginPath();
      ctx.arc(ast.x, ast.y, ast.size, 0, Math.PI * 2);
      ctx.fill();
      ast.y += ast.speed;
      if (ast.y > canvas.height + 50) {
        asteroids.splice(idx, 1);
      }
    });

    // Handle lasers
    ctx.fillStyle = '#22c55e';
    lasers.forEach((las, idx) => {
      ctx.fillRect(las.x - 2, las.y - 10, 4, 15);
      las.y -= 12;

      // Check hits
      asteroids.forEach((ast, aIdx) => {
        const dist = Math.hypot(las.x - ast.x, las.y - ast.y);
        if (dist < ast.size + 10) {
          asteroids.splice(aIdx, 1);
          lasers.splice(idx, 1);
          // Spawn particles
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(ast.x, ast.y, 40, 40);
        }
      });

      if (las.y < -20) lasers.splice(idx, 1);
    });

    // Player Spaceship (Elegant vector)
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(shipX, shipY - 20);
    ctx.lineTo(shipX - 15, shipY + 15);
    ctx.lineTo(shipX - 6, shipY + 8);
    ctx.lineTo(shipX + 6, shipY + 8);
    ctx.lineTo(shipX + 15, shipY + 15);
    ctx.closePath();
    ctx.fill();

    // Engines glow
    ctx.fillStyle = frameCount % 4 < 2 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(shipX - 4, shipY + 10, 8, 8);

    // Title / Score Overlay
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 16px font-mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('RETROARCH: DEFENDR v1.0', 40, 50);
  };

  // Visual simulation: RPG
  const renderGenshinRPG = (
    ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number,
    playerX: number, playerY: number, slashAnim: number, slashes: any[], enemies: any[]
  ) => {
    // Green ground and mountains
    ctx.fillStyle = '#06201b';
    ctx.fillRect(0, 480, canvas.width, canvas.height - 480);

    // Mountains
    ctx.fillStyle = '#0d2d27';
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(300, 300);
    ctx.lineTo(600, 480);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(400, 480);
    ctx.lineTo(800, 250);
    ctx.lineTo(1200, 480);
    ctx.fill();

    // Render Enemies
    enemies.forEach(enemy => {
      if (enemy.hp > 0) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, 25, 0, Math.PI * 2);
        ctx.fill();

        // Enemy HP Bar
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(enemy.x - 30, enemy.y - 45, 60, 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(enemy.x - 30, enemy.y - 45, (enemy.hp / 100) * 60, 6);
      }
    });

    // Player Hero
    ctx.fillStyle = '#3b82f6'; // Blue robe
    ctx.fillRect(playerX - 20, playerY - 40, 40, 80);

    // Golden Hair
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(playerX - 20, playerY - 55, 40, 20);

    // Glowing sword
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (slashAnim > 0) {
      ctx.moveTo(playerX + 10, playerY + 10);
      ctx.lineTo(playerX + 55, playerY - 20);
    } else {
      ctx.moveTo(playerX + 15, playerY - 10);
      ctx.lineTo(playerX + 35, playerY - 45);
    }
    ctx.stroke();

    // Slashes particles
    slashes.forEach((sl, idx) => {
      ctx.strokeStyle = `rgba(96, 165, 250, ${sl.life / 10})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.rad, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
      sl.life--;
      if (sl.life <= 0) slashes.splice(idx, 1);
    });

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 16px font-sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GENSHIN IMPACT: IMMERSIVE P2P CAST', 40, 50);
  };

  // Visual simulation: Racing
  const renderGridRacing = (
    ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number,
    playerLane: number, roadOffsets: number, traffic: any[]
  ) => {
    // Sky
    ctx.fillStyle = '#100720';
    ctx.fillRect(0, 0, canvas.width, 300);

    // Neon horizon line
    ctx.strokeStyle = '#ff007f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(canvas.width, 300); ctx.stroke();

    // Sun
    ctx.fillStyle = '#ff6c00';
    ctx.beginPath(); ctx.arc(canvas.width / 2, 300, 80, Math.PI, 0); ctx.fill();

    // Grid road perspective lines
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 50, 300);
    ctx.lineTo(canvas.width / 2 + 50, 300);
    ctx.lineTo(canvas.width - 200, canvas.height);
    ctx.lineTo(200, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Lane separators (moving)
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    const roadY = 300;
    const roadH = canvas.height - roadY;
    
    for (let offset = roadOffsets; offset < roadH; offset += 50) {
      const y = roadY + offset;
      const progress = offset / roadH;
      const width = 100 + progress * 600;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - width / 2, y);
      ctx.lineTo(canvas.width / 2 + width / 2, y);
      ctx.stroke();
    }

    // Lane centers: 0 (left), 1 (middle), 2 (right)
    const getXForLane = (lane: number, y: number) => {
      const progress = (y - 300) / (canvas.height - 300);
      const roadWidth = 100 + progress * 700;
      const startX = canvas.width / 2 - roadWidth / 2;
      const laneW = roadWidth / 3;
      return startX + lane * laneW + laneW / 2;
    };

    // Traffic cars
    traffic.forEach(car => {
      const carX = getXForLane(car.lane, car.y);
      const carProgress = (car.y - 300) / (canvas.height - 300);
      const carW = 20 + carProgress * 80;
      const carH = 10 + carProgress * 40;

      if (car.y > 300) {
        ctx.fillStyle = car.color;
        ctx.fillRect(carX - carW / 2, car.y - carH, carW, carH);
      }
      car.y += car.speed;
      if (car.y > canvas.height + 100) {
        car.y = 250;
        car.lane = Math.floor(Math.random() * 3);
      }
    });

    // Player Car
    const playerY = canvas.height - 120;
    const pCarX = getXForLane(playerLane, playerY);
    const pCarW = 100;
    const pCarH = 50;

    // Red vector racing chassis
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(pCarX - pCarW / 2, playerY - pCarH, pCarW, pCarH);
    ctx.fillStyle = '#1e293b'; // Wheels
    ctx.fillRect(pCarX - pCarW / 2 - 10, playerY - pCarH + 10, 10, 20);
    ctx.fillRect(pCarX + pCarW / 2, playerY - pCarH + 10, 10, 20);

    ctx.fillStyle = '#60a5fa'; // Windshield
    ctx.fillRect(pCarX - pCarW / 4, playerY - pCarH + 5, pCarW / 2, 10);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 16px font-sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GRID AUTOSPORT: PRO ACCELERATOR', 40, 50);
  };

  // Visual simulation: League MOBA
  const renderMobaArena = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number) => {
    ctx.fillStyle = '#0f172a'; // Arena deep map
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // River
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(canvas.width, 0);
    ctx.lineTo(canvas.width - 200, 0);
    ctx.lineTo(0, canvas.height - 200);
    ctx.closePath();
    ctx.fill();

    // Map Turrets (Circles)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(200, 150, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath(); ctx.arc(1000, 550, 16, 0, Math.PI * 2); ctx.fill();

    // Little minions battling
    for (let i = 0; i < 3; i++) {
      const minionX = 400 + i * 30 + Math.sin(frameCount / 10) * 15;
      const minionY = 300 + i * 20 + Math.cos(frameCount / 10) * 15;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(minionX, minionY, 8, 8);

      const allyMinionX = 450 + i * 30 + Math.sin(frameCount / 12) * 12;
      const allyMinionY = 350 + i * 20 + Math.cos(frameCount / 12) * 12;
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(allyMinionX, allyMinionY, 8, 8);
    }

    // Active cursor floating action
    const rad = 20 + Math.sin(frameCount / 5) * 5;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(600, 360, rad, 0, Math.PI * 2);
    ctx.stroke();

    // Champion avatar
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.arc(580, 340, 18, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 16px font-sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WILD RIFT: STABLE 120HZ FRAME PIPELINE', 40, 50);
  };

  // Visual simulation: Brawl Stars
  const renderBrawlStars = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number) => {
    ctx.fillStyle = '#1b2c1c'; // Arena green map
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Obstacles / bushes
    ctx.fillStyle = '#14532d';
    ctx.fillRect(300, 200, 150, 80);
    ctx.fillRect(800, 400, 150, 80);

    // Gems crystal center mine
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 25, 0, Math.PI * 2);
    ctx.fill();

    // Players
    ctx.fillStyle = '#f43f5e'; // Enemy character
    ctx.beginPath(); ctx.arc(canvas.width / 2 + 150, canvas.height / 2 - 80, 20, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#06b6d4'; // Ally character
    ctx.beginPath(); ctx.arc(canvas.width / 2 - 120, canvas.height / 2 + 60, 20, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 16px font-sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BRAWL STARS: LOW LATENCY CONSOLE PROXY', 40, 50);
  };

  // Visual simulation: Default generic
  const renderDefaultFeed = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, frameCount: number) => {
    // Beautiful dynamic visualizer / color grid
    const wave = Math.sin(frameCount / 20) * 100 + canvas.height / 2;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x += 10) {
      const y = Math.sin((x + frameCount * 5) / 100) * 80 + canvas.height / 2;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px font-sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAMEBRIDGE STREAM QUALITY BENCHMARK', canvas.width / 2, canvas.height / 2 - 40);
  };

  // CRT scanlines and subtle glows
  const drawOverlayFilters = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Overlay scanning beam
    ctx.fillStyle = 'rgba(255, 255, 255, 0.01)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle CRT scanlines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 1;
    for (let y = 0; y < canvas.height; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  };

  // Fullscreen Management
  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;

    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error('Error enabling fullscreen:', err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => console.error('Error exiting fullscreen:', err));
    }
  };

  // Bind fullscreen event to reflect ESC key exit
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Manage control hud visibility timeline
  const triggerControlsHud = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);

    controlsTimeoutRef.current = setTimeout(() => {
      if (isFullscreen) {
        setShowControls(false);
      }
    }, 4000);
  };

  useEffect(() => {
    triggerControlsHud();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isFullscreen]);

  // Handle stream reset
  const handleResetStream = () => {
    if (isConnected) {
      emit('reset-stream');
    } else {
      setIsStreaming(false);
      setButtonPressedHistory([]);
      setLastKeyPressed('NONE');
    }
  };

  return (
    <div className={`relative min-h-screen bg-[#0A0A0B] overflow-x-hidden text-slate-200 transition-all duration-300 ${isCursorHidden ? 'cursor-none' : ''}`}>
      
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-24 right-1/4 w-[450px] h-[450px] bg-green-500/5 rounded-full blur-[140px]" />
        <div className="absolute bottom-12 left-1/4 w-[350px] h-[350px] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className={`mx-auto transition-all duration-300 relative z-10 flex flex-col ${
        isTvMode 
          ? 'max-w-[1600px] p-8 lg:p-12 gap-8' 
          : 'max-w-7xl px-4 py-8 sm:px-6 lg:px-8 gap-6'
      }`}>
        
        {/* Breadcrumb Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-green-500 font-bold uppercase tracking-widest">WEBRTC DECODE</span>
              <span>•</span>
              <span className="uppercase text-slate-300">{activeGame.title}</span>
            </div>
            <h1 className={`font-black font-sans text-white tracking-tight flex items-center transition-all ${
              isTvMode ? 'text-4xl sm:text-5xl gap-4' : 'text-3xl gap-2.5'
            }`}>
              <Gamepad2 className={`text-green-500 stroke-[2.2] transition-all ${isTvMode ? 'h-10 w-10' : 'h-8 w-8'}`} />
              <span>Live Game <span className="text-green-500">Player</span></span>
              {isTvMode && (
                <span className="text-[11px] font-mono bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded uppercase tracking-widest self-center h-fit">
                  Xbox Edge Optimized
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setIsTvMode(!isTvMode)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono font-bold transition-all cursor-pointer ${
                isTvMode 
                  ? 'bg-purple-500/20 border-purple-500/40 text-purple-400 shadow-lg shadow-purple-500/10 scale-105' 
                  : 'bg-zinc-800/60 border-white/5 text-slate-400 hover:text-white hover:border-white/10'
              }`}
            >
              <Tv className="h-3.5 w-3.5 animate-pulse" />
              <span>XBOX / TV MODE: {isTvMode ? 'ACTIVE' : 'STANDARD'}</span>
            </button>

            <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono font-bold ${
              isConnected 
                ? 'bg-green-500/10 border-green-500/25 text-green-400' 
                : 'bg-red-500/10 border-red-500/25 text-red-400'
            }`}>
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500 animate-pulse'}`} />
              <span>SOCKET: {isConnected ? 'CONNECTED' : 'STANDALONE'}</span>
            </div>

            <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono font-bold ${
              isStreaming 
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
                : 'bg-yellow-500/10 border-yellow-500/25 text-yellow-500'
            }`}>
              <span className={`h-2 w-2 rounded-full ${isStreaming ? 'bg-emerald-500 animate-pulse' : 'bg-yellow-500 animate-pulse'}`} />
              <span>STREAM: {isStreaming ? 'ACTIVE' : 'STANDBY'}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Warning Alert banner */}
        {!isStreaming && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 p-4 rounded-xl flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold">WebRTC Stream Standby mode active.</p>
              <p className="text-slate-400 leading-relaxed">
                The stream projection is suspended. Click on <span className="text-yellow-500 font-semibold">Start Casting</span> inside the Dashboard page or toggle device link connections to rebind the audio/video channels.
              </p>
            </div>
          </div>
        )}

        {/* Master Theater Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Main Video Viewport Col (Spans 3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Elegant Player Viewport Bezel */}
            <div 
              id="webrtc-stream-viewport-container"
              ref={playerContainerRef}
              onMouseMove={triggerControlsHud}
              onClick={triggerControlsHud}
              className={`relative rounded-2xl border border-white/5 bg-black overflow-hidden shadow-2xl aspect-[16/9] w-full transition-all group ${
                isFullscreen ? 'rounded-none border-none max-w-none h-screen aspect-auto' : ''
              }`}
            >
              {/* Interactive Gameplay Simulation Canvas */}
              <canvas 
                id="webrtc-live-stream-canvas"
                ref={canvasRef}
                width={1280}
                height={720}
                className="w-full h-full object-contain cursor-none bg-zinc-950"
              />

              {/* Watermark Logo */}
              {isStreaming && isPlaying && (
                <div className="absolute top-4 left-4 pointer-events-none select-none flex items-center gap-1 bg-[#0A0A0B]/60 backdrop-blur-sm border border-white/5 rounded px-2 py-0.5 text-[9px] font-mono tracking-widest font-black text-slate-400">
                  <span>GAMEBRIDGE LIVE</span>
                  <span className="text-green-500">•</span>
                  <span>{resolution.toUpperCase()} @ {fps}HZ</span>
                </div>
              )}

              {/* Advanced Diagnostic overlay in corners */}
              {showStats && isStreaming && isPlaying && (
                <div className="absolute top-4 right-4 pointer-events-none flex flex-col gap-2">
                  <div className="bg-[#0A0A0B]/90 backdrop-blur-md border border-white/5 rounded-xl px-3 py-2 text-[10px] font-mono space-y-1.5 w-44 shadow-lg">
                    <div className="text-slate-500 uppercase font-black tracking-wider text-[8px] border-b border-white/5 pb-1 flex justify-between items-center">
                      <span>Stream Health</span>
                      <span className="text-green-400">EXCELLENT</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                      <span>FPS:</span>
                      <span className="text-green-400 font-bold">{fps} FPS</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Latency:</span>
                      <span className="text-green-400 font-bold">{liveLatency} ms</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Loss:</span>
                      <span className={packetLoss > 0.1 ? 'text-yellow-400' : 'text-slate-400 font-bold'}>
                        {packetLoss}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Bitrate:</span>
                      <span className="text-slate-400 font-bold">{bitrate} Mbps</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Decoder:</span>
                      <span className="text-slate-400 font-bold">{codec.toUpperCase()} HW</span>
                    </div>
                  </div>

                  {/* Latency meter Sparkline animation simulated */}
                  <div className="bg-[#0A0A0B]/90 backdrop-blur-md border border-white/5 rounded-xl px-3 py-1.5 flex items-center gap-2 text-[9px] font-mono justify-between text-slate-400">
                    <span>JITTER JOLT</span>
                    <div className="flex items-end gap-0.5 h-4 w-12">
                      <div className="w-1 bg-green-500 h-[10px] animate-pulse" />
                      <div className="w-1 bg-green-500 h-[8px] animate-pulse" style={{ animationDelay: '0.1s' }} />
                      <div className="w-1 bg-green-500 h-[12px] animate-pulse" style={{ animationDelay: '0.2s' }} />
                      <div className="w-1 bg-green-500 h-[11px] animate-pulse" style={{ animationDelay: '0.15s' }} />
                      <div className="w-1 bg-green-500 h-[7px] animate-pulse" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Overlay controls - Bottom strip */}
              <AnimatePresence>
                {showControls && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-4 flex flex-col gap-3 pointer-events-auto"
                  >
                    
                    {/* Floating mini stats overlay button */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isStreaming && (
                          <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="h-10 w-10 flex items-center justify-center rounded-xl bg-green-500 hover:bg-green-400 text-black shadow-lg shadow-green-500/10 cursor-pointer transition-transform active:scale-95"
                          >
                            {isPlaying ? <Pause className="h-5 w-5 fill-black" /> : <Play className="h-5 w-5 fill-black" />}
                          </button>
                        )}

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setIsMuted(!isMuted)}
                            className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                          >
                            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          </button>
                          
                          <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            value={isMuted ? 0 : volume}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              setVolume(v);
                              if (isMuted) setIsMuted(false);
                            }}
                            className="w-16 sm:w-24 h-1.5 rounded-full bg-white/10 accent-green-500 appearance-none outline-none cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Display Info Badge inside player bottom */}
                      <div className="hidden sm:flex items-center gap-2">
                        <div className="rounded-lg bg-black/60 px-3 py-1.5 text-[11px] font-mono border border-white/5 text-slate-400">
                          TARGET ACTIVE: <span className="text-slate-100 font-bold">{activeGame.title}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowStats(!showStats)}
                          className={`h-10 px-3.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-mono font-bold transition-all cursor-pointer ${
                            showStats 
                              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                              : 'bg-white/5 border-white/5 text-slate-400'
                          }`}
                        >
                          <Activity className="h-4 w-4" />
                          <span className="hidden xs:inline">STATS</span>
                        </button>

                        <button
                          onClick={toggleFullscreen}
                          className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                        >
                          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Progress stream visual slide-bar */}
                    {isStreaming && isPlaying && (
                      <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-green-500 to-emerald-400 w-full animate-pulse" />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Fullscreen HUD HUD Floating Action strip */}
              {isFullscreen && !showControls && (
                <div 
                  className="absolute top-2 inset-x-0 mx-auto w-fit bg-black/90 border border-white/5 rounded-full px-4 py-1.5 flex items-center gap-3 text-[10px] font-mono opacity-20 hover:opacity-100 transition-opacity pointer-events-auto"
                >
                  <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-slate-300">{activeGame.title}</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-green-400">{fps} FPS</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-400">{liveLatency}ms</span>
                  <button 
                    onClick={toggleFullscreen}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-white ml-2"
                  >
                    <Minimize className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Simulated Keyboard Helper Panel */}
            <div className="p-4 rounded-2xl bg-[#121214] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center h-4.5 w-4.5 bg-green-500/20 rounded text-green-400 text-[10px] font-bold">KB</span>
                  <h3 className="text-xs font-bold text-slate-100">Simulate Inputs with Keyboard</h3>
                </div>
                <p className="text-[11px] text-slate-400 max-w-lg">
                  Enable controller override. Use <kbd className="px-1.5 py-0.5 bg-black/40 rounded border border-white/5 font-mono text-[10px]">WASD</kbd> or <kbd className="px-1.5 py-0.5 bg-black/40 rounded border border-white/5 font-mono text-[10px]">Arrow Keys</kbd> for D-Pad, <kbd className="px-1.5 py-0.5 bg-black/40 rounded border border-white/5 font-mono text-[10px]">Space</kbd> for Button A, <kbd className="px-1.5 py-0.5 bg-black/40 rounded border border-white/5 font-mono text-[10px]">E</kbd> for RT trigger, and watch the game graphics respond!
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setInputSimulationEnabled(!inputSimulationEnabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    inputSimulationEnabled ? 'bg-green-500' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
                      inputSimulationEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {inputSimulationEnabled ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
            </div>

            {/* Visual virtual controller interactive pad */}
            <div className={`p-6 rounded-2xl bg-[#121214] border border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-6 transition-all duration-300 ${
              isTvMode ? 'scale-105 border-purple-500/20 shadow-lg shadow-purple-500/5' : ''
            }`}>
              
              <div className="col-span-1 flex flex-col gap-2">
                <span className={`uppercase font-mono text-slate-500 transition-all ${isTvMode ? 'text-xs' : 'text-[10px]'}`}>
                  D-Pad Navigation
                </span>
                <div className="grid grid-cols-3 gap-1 w-28 h-28 mx-auto sm:mx-0">
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('DPAD_UP')} 
                    className={`h-9 border rounded hover:bg-zinc-900 active:bg-green-500/20 active:border-green-500/40 text-[10px] font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['DPAD_UP'] 
                        ? 'bg-green-500 text-black border-green-500 shadow-md shadow-green-500/20' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    ▲
                  </button>
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('DPAD_LEFT')} 
                    className={`h-9 border rounded hover:bg-zinc-900 active:bg-green-500/20 active:border-green-500/40 text-[10px] font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['DPAD_LEFT'] 
                        ? 'bg-green-500 text-black border-green-500 shadow-md shadow-green-500/20' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    ◀
                  </button>
                  <div className="h-9 bg-zinc-900 rounded border border-white/5 flex items-center justify-center text-[9px] font-mono text-zinc-600">C</div>
                  <button 
                    onClick={() => simulateButtonPress('DPAD_RIGHT')} 
                    className={`h-9 border rounded hover:bg-zinc-900 active:bg-green-500/20 active:border-green-500/40 text-[10px] font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['DPAD_RIGHT'] 
                        ? 'bg-green-500 text-black border-green-500 shadow-md shadow-green-500/20' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    ▶
                  </button>
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('DPAD_DOWN')} 
                    className={`h-9 border rounded hover:bg-zinc-900 active:bg-green-500/20 active:border-green-500/40 text-[10px] font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['DPAD_DOWN'] 
                        ? 'bg-green-500 text-black border-green-500 shadow-md shadow-green-500/20' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    ▼
                  </button>
                  <div />
                </div>
              </div>

              <div className="col-span-1 flex flex-col gap-2">
                <span className={`uppercase font-mono text-slate-500 transition-all ${isTvMode ? 'text-xs' : 'text-[10px]'}`}>
                  Triggers & Action
                </span>
                <div className="flex flex-col gap-2 w-full max-w-[140px]">
                  <button 
                    onClick={() => simulateButtonPress('LT')} 
                    className={`py-2.5 border rounded-lg hover:bg-zinc-900 text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['LT'] 
                        ? 'bg-emerald-500/30 text-emerald-400 border-emerald-500 shadow-md shadow-emerald-500/10 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    LT Trigger
                  </button>
                  <button 
                    onClick={() => simulateButtonPress('RT')} 
                    className={`py-2.5 border rounded-lg hover:bg-zinc-900 text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['RT'] 
                        ? 'bg-emerald-500/30 text-emerald-400 border-emerald-500 shadow-md shadow-emerald-500/10 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    RT Trigger
                  </button>
                </div>
              </div>

              <div className="col-span-1 flex flex-col gap-2">
                <span className={`uppercase font-mono text-slate-500 transition-all ${isTvMode ? 'text-xs' : 'text-[10px]'}`}>
                  Menu System
                </span>
                <div className="flex flex-col gap-2 w-full max-w-[140px]">
                  <button 
                    onClick={() => simulateButtonPress('START')} 
                    className={`py-2.5 border rounded-lg hover:bg-zinc-900 text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['START'] 
                        ? 'bg-zinc-100 text-zinc-950 border-white shadow-md shadow-white/10 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    START (Menu)
                  </button>
                  <button 
                    onClick={() => simulateButtonPress('BACK')} 
                    className={`py-2.5 border rounded-lg hover:bg-zinc-900 text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['BACK'] 
                        ? 'bg-zinc-100 text-zinc-950 border-white shadow-md shadow-white/10 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-slate-300'
                    }`}
                  >
                    BACK (View)
                  </button>
                </div>
              </div>

              <div className="col-span-1 flex flex-col gap-2">
                <span className={`uppercase font-mono text-slate-500 transition-all ${isTvMode ? 'text-xs' : 'text-[10px]'}`}>
                  Xbox Face Keys
                </span>
                <div className="grid grid-cols-3 gap-1 w-28 h-28 mx-auto sm:mx-0">
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('Y')} 
                    className={`h-9 rounded-full hover:bg-zinc-900 border text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['Y'] 
                        ? 'bg-yellow-500 text-black border-yellow-400 shadow-md shadow-yellow-500/30 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-yellow-500'
                    }`}
                  >
                    Y
                  </button>
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('X')} 
                    className={`h-9 rounded-full hover:bg-zinc-900 border text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['X'] 
                        ? 'bg-blue-500 text-white border-blue-400 shadow-md shadow-blue-500/30 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-blue-400'
                    }`}
                  >
                    X
                  </button>
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('B')} 
                    className={`h-9 rounded-full hover:bg-zinc-900 border text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['B'] 
                        ? 'bg-red-500 text-white border-red-400 shadow-md shadow-red-500/30 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-red-500'
                    }`}
                  >
                    B
                  </button>
                  <div />
                  <button 
                    onClick={() => simulateButtonPress('A')} 
                    className={`h-9 rounded-full hover:bg-zinc-900 border text-xs font-bold font-mono transition-all duration-100 ${
                      activeGamepadButtons['A'] 
                        ? 'bg-green-500 text-black border-green-400 shadow-md shadow-green-500/30 scale-95' 
                        : 'bg-zinc-950 border-white/5 text-green-400'
                    }`}
                  >
                    A
                  </button>
                  <div />
                </div>
              </div>
            </div>

          </div>

          {/* Configuration & Meta Col (Spans 1 col) */}
          <div className="flex flex-col gap-6">
            
            {/* Stream Settings Configuration */}
            <div className="p-5 rounded-2xl bg-[#121214] border border-white/5 space-y-4">
              <h2 className="text-sm uppercase tracking-wider font-bold font-mono text-slate-200 border-b border-white/5 pb-2.5 flex items-center gap-2">
                <Settings className="h-4 w-4 text-green-500" />
                <span>Quick Tune</span>
              </h2>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-slate-500">Active Casting Game</label>
                  <select 
                    value={activeGame.id}
                    onChange={(e) => {
                      const found = games.find(g => g.id === e.target.value);
                      if (found) {
                        if (isConnected) {
                          emit('set-active-game', found.id);
                        } else {
                          setActiveGame(found);
                        }
                      }
                    }}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    {games.map(g => (
                      <option key={g.id} value={g.id}>{g.coverUrl} {g.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-slate-500">Decoder Pipeline</label>
                  <select 
                    value={codec}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isConnected) {
                        emit('set-codec', val);
                      } else {
                        setCodec(val);
                      }
                    }}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    <option value="h265">H.265 / HEVC Hardware (Low latency)</option>
                    <option value="av1">AV1 Cloud Native (Lossless Quality)</option>
                    <option value="h264">H.264 Legacy (Max Compatibility)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-slate-500">Target Resolution</label>
                  <select 
                    value={resolution}
                    onChange={(e) => {
                      const r = e.target.value as any;
                      setResolution(r);
                    }}
                    className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:border-green-500"
                  >
                    <option value="720p">1280 x 720 (Fastest Response)</option>
                    <option value="1080p">1920 x 1080 (FHD Cinematic)</option>
                    <option value="1440p">2560 x 1440 (Ultra Definition)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-slate-500">Target Refresh Rate</label>
                  <div className="grid grid-cols-3 gap-1 bg-[#0A0A0B] p-1 border border-white/5 rounded-xl">
                    {[30, 60, 120].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => setFps(rate)}
                        className={`py-1.5 rounded-lg text-[11px] font-bold font-mono transition-colors cursor-pointer ${
                          fps === rate 
                            ? 'bg-green-500 text-black' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {rate}HZ
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleResetStream}
                    className="w-full py-2.5 rounded-xl border border-red-500/10 hover:border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 text-xs font-mono font-bold transition-all cursor-pointer"
                  >
                    RESET SIGNAL STREAM
                  </button>
                </div>
              </div>
            </div>

            {/* Controller Logs & Feed Registry */}
            <div className="p-5 rounded-2xl bg-[#121214] border border-white/5 space-y-3.5">
              <h2 className="text-sm uppercase tracking-wider font-bold font-mono text-slate-200 border-b border-white/5 pb-2.5 flex items-center gap-2">
                <Gamepad className="h-4 w-4 text-green-500" />
                <span>Xbox Controller Nexus</span>
              </h2>

              {/* Gamepad Connection Indicators */}
              <div className="space-y-2">
                <div className="p-3 bg-zinc-950 border border-white/5 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-500">
                    <span>Hardware Status:</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold ${
                      connectedGamepads.length > 0 
                        ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${connectedGamepads.length > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                      {connectedGamepads.length > 0 ? 'CONNECTED' : 'DISCONNECTED'}
                    </span>
                  </div>

                  {connectedGamepads.length > 0 ? (
                    <div className="space-y-1.5 pt-1.5 border-t border-white/5">
                      {connectedGamepads.map((gp, idx) => (
                        <div key={idx} className="text-[10px] font-mono text-slate-300 flex flex-col gap-0.5">
                          <span className="text-green-500 font-bold">NODE #{gp.index}:</span>
                          <span className="text-slate-400 truncate max-w-[200px]" title={gp.id}>
                            {gp.id.split(' (')[0] || gp.id}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 leading-relaxed font-sans pt-1 border-t border-white/5">
                      No physical gamepad detected. Connect an Xbox Wireless Controller over Bluetooth/USB or press any button to trigger the browser's Gamepad API.
                    </p>
                  )}
                </div>

                <div className="p-3 bg-zinc-950 border border-white/5 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Input Node:</span>
                  <span className="text-xs font-bold font-mono text-green-400 bg-green-500/10 border border-green-500/10 px-2 py-0.5 rounded">
                    {lastKeyPressed}
                  </span>
                </div>

                <div className="p-3 bg-zinc-950 border border-white/5 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Key Latency:</span>
                  <span className="text-xs font-bold font-mono text-green-400">
                    {keyLatency} ms
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-mono text-slate-500 tracking-wider">Historical Logs</span>
                  <div className="h-28 overflow-y-auto pr-1 space-y-1 bg-zinc-950 p-2 border border-white/5 rounded-xl font-mono text-[9px] text-slate-400 scrollbar-thin">
                    {buttonPressedHistory.length === 0 ? (
                      <div className="text-slate-600 text-center py-8">Press keys or triggers to register logs.</div>
                    ) : (
                      buttonPressedHistory.slice(-10).reverse().map((btn, idx) => (
                        <div key={idx} className="flex justify-between border-b border-white/5 pb-1 last:border-0">
                          <span className="text-slate-400">REGISTER [{btn}]</span>
                          <span className="text-green-500 font-semibold">{Number((3.4 + Math.random()).toFixed(1))}ms</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
