import { useEffect, useRef } from 'react';

interface Props {
  imageUrl: string;
  focus: { x: number; y: number; intensity: number };
  seed?: number;
  showOverlay?: boolean;
}

export default function GradCAM({ imageUrl, focus, seed = 1, showOverlay = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetW = 512;
      const targetH = Math.round((img.height / img.width) * targetW);
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.drawImage(img, 0, 0, targetW, targetH);

      if (!showOverlay) return;

      // Build a heatmap: primary hotspot + secondary spots derived from seed
      const cx = focus.x * targetW;
      const cy = focus.y * targetH;
      const primaryR = Math.min(targetW, targetH) * 0.28 * focus.intensity;

      const heat = ctx.createRadialGradient(cx, cy, 0, cx, cy, primaryR);
      heat.addColorStop(0, 'rgba(220, 40, 40, 0.65)');
      heat.addColorStop(0.35, 'rgba(255, 140, 30, 0.45)');
      heat.addColorStop(0.7, 'rgba(255, 220, 40, 0.25)');
      heat.addColorStop(1, 'rgba(255, 220, 40, 0)');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = heat;
      ctx.fillRect(0, 0, targetW, targetH);

      // Secondary weaker activation
      const s2x = ((focus.x + 0.25) % 1) * targetW * 0.85 + targetW * 0.05;
      const s2y = ((focus.y + 0.15) % 1) * targetH * 0.75 + targetH * 0.1;
      const r2 = primaryR * 0.55;
      const heat2 = ctx.createRadialGradient(s2x, s2y, 0, s2x, s2y, r2);
      heat2.addColorStop(0, 'rgba(255, 90, 40, 0.4)');
      heat2.addColorStop(0.5, 'rgba(255, 200, 40, 0.2)');
      heat2.addColorStop(1, 'rgba(255, 200, 40, 0)');
      ctx.fillStyle = heat2;
      ctx.fillRect(0, 0, targetW, targetH);

      // Grid overlay indicating activation resolution
      ctx.strokeStyle = 'rgba(15, 30, 38, 0.08)';
      ctx.lineWidth = 1;
      const gridN = 14;
      for (let i = 1; i < gridN; i++) {
        ctx.beginPath();
        ctx.moveTo((targetW / gridN) * i, 0);
        ctx.lineTo((targetW / gridN) * i, targetH);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, (targetH / gridN) * i);
        ctx.lineTo(targetW, (targetH / gridN) * i);
        ctx.stroke();
      }

      // Bounding box on primary hotspot
      ctx.strokeStyle = 'rgba(201, 74, 58, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(cx - primaryR * 0.7, cy - primaryR * 0.7, primaryR * 1.4, primaryR * 1.4);
      ctx.setLineDash([]);
    };
    img.onerror = () => {
      const w = 512, h = 384;
      canvas.width = w; canvas.height = h;
      ctx.fillStyle = '#0f1e26';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c94a3a';
      ctx.font = '14px monospace';
      ctx.fillText('Image unavailable', 20, 30);
    };
    img.src = imageUrl;
  }, [imageUrl, focus, seed, showOverlay]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} className="w-full h-auto rounded-lg border hairline block" />
    </div>
  );
}
