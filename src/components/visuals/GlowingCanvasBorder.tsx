import { useRef, useEffect } from "react";
import { useAnalyser } from "../../context/audio";

interface GlowingCanvasBorderProps {
  hasTrack: boolean;
  isPlaying: boolean;
  accentColor: string;
}

function GlowingCanvasBorder({
  hasTrack,
  isPlaying,
  accentColor,
}: GlowingCanvasBorderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const analyserRef = useAnalyser();

  const smoothedValuesRef = useRef<number[]>([]);
  const rollingAverageRef = useRef<number>(50); 

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    const numPoints = 40;

    if (smoothedValuesRef.current.length !== numPoints) {
      smoothedValuesRef.current = new Array(numPoints).fill(0);
    }

    const resizeCanvas = (): void => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawBorder = (): void => {
      animationId = requestAnimationFrame(drawBorder);

      const dpr = window.devicePixelRatio || 1;
      const logicalWidth = canvas.width / dpr;
      const logicalHeight = canvas.height / dpr;

      if (!analyserRef || !analyserRef.current || !hasTrack || !isPlaying) {
        ctx.clearRect(0, 0, logicalWidth, logicalHeight);
        return;
      }

      const analyser = analyserRef.current;
      const bufferLength = analyser.frequencyBinCount;
      const raw = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(raw);

      // ── Step 1: Sub-Bass & Low-Mid Rhythmic Tracking ──────────────────────
      let currentTotal = 0;
      const trackerBins = Math.min(24, bufferLength);
      for (let i = 0; i < trackerBins; i++) currentTotal += raw[i]; 
      const currentEnergy = currentTotal / trackerBins;

      rollingAverageRef.current += (currentEnergy - rollingAverageRef.current) * 0.005;

      const popFactor = currentEnergy / (rollingAverageRef.current + 8); 
      const dynamicScale = Math.min(2.0, Math.max(0.7, popFactor));

      // ── Step 2: Logarithmic Mapping ───────────────────────────────────────
      const rawPoints: number[] = new Array(numPoints).fill(0);
      const maxUsableIndex = Math.floor(bufferLength * 0.75);

      for (let i = 0; i < numPoints; i++) {
        const norm = i / (numPoints - 1);
        const logIndex = Math.floor(Math.pow(maxUsableIndex, norm));
        const val = raw[Math.min(maxUsableIndex, logIndex)];
        
        const highBoost = 0.4 + Math.pow(norm, 0.4) * 0.9;
        rawPoints[i] = val * dynamicScale * highBoost;
      }

      for (let i = 0; i < numPoints; i++) {
        smoothedValuesRef.current[i] += (rawPoints[i] - smoothedValuesRef.current[i]) * 0.22;
      }

      ctx.clearRect(0, 0, logicalWidth, logicalHeight);

      // ── Step 3: Math Compression Curve (Anti-Flatting) ───────────────────
      const points: { x: number; y: number }[] = [];
      const stepX = logicalWidth / (numPoints - 1);

      for (let i = 0; i < numPoints; i++) {
        const val = smoothedValuesRef.current[i];
        const inputRatio = val / 240; 
        const compressedAmplitude = inputRatio / (1.0 + inputRatio);
        const finalHeight = compressedAmplitude * logicalHeight * 0.85;

        points.push({ 
          x: i * stepX, 
          y: logicalHeight - finalHeight 
        });
      }

      // ── Step 4: Render Single Solid Shape spanning 100% width ─────────────
      ctx.beginPath();
      // Lock perfectly to bottom-left boundary
      ctx.moveTo(0, logicalHeight);
      
      // Guide the line to the first audio data height position
      ctx.lineTo(0, points[0].y);
      
      // Interpolate midpoints across the entire canvas width array safely
      for (let i = 0; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      
      // Connect to the absolute final point on the far right edge cleanly
      ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
      
      // Lock down to the bottom-right layout bounds corner
      ctx.lineTo(logicalWidth, logicalHeight);
      
      ctx.closePath(); 

      // Apply your pure, solid accent color color matching your configuration rules
      ctx.fillStyle = accentColor;
      ctx.fill(); 
    };

    drawBorder();
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [analyserRef, hasTrack, isPlaying, accentColor]);

  return (
    <div
    style={{
        width: "100%",
        height: "100px",
        display: "block",
        pointerEvents: "none",
        position: "absolute",
        top: -100,
        left: 0,
        right: 0,
        overflow: "hidden"
    }}>
        <canvas
        ref={canvasRef}
        style={{
            width: "100%",
            height: "50%",
            position: "relative",
            top: "60%",
            display: "block",
            zIndex: 10,
            filter: "blur(15px)",
            opacity: 0.2,
        }}
        />
    </div>    
  );
}

export default GlowingCanvasBorder;