import { useEffect, useRef, useState } from "react";

interface ColorPickerProps {
  color: string;
  onChange: (hex: string) => void;
  onClose: () => void;
}

const PRESETS = [
  "#000000", "#1d4ed8", "#06b6d4", "#22c55e", "#facc15", "#ef4444",
  "#93c5fd", "#a855f7", "#6366f1", "#ec4899", "#e66666", "#111827",
];

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [0, 0, 0];
  return [
    parseInt(clean.slice(0, 2), 16) || 0,
    parseInt(clean.slice(2, 4), 16) || 0,
    parseInt(clean.slice(4, 6), 16) || 0,
  ];
}

export function ColorPicker({ color, onChange, onClose }: ColorPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tab, setTab] = useState<"solid" | "gradient">("solid");
  const [opacity, setOpacity] = useState(100);
  const [r, g, b] = hexToRgb(color);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = cx - 2;
    for (let angle = 0; angle < 360; angle += 1) {
      const start = ((angle - 1) * Math.PI) / 180;
      const end = ((angle + 1) * Math.PI) / 180;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, `hsl(${angle}, 100%, 50%)`);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }, []);

  const pickFromWheel = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.min(1, Math.hypot(dx, dy) / (rect.width / 2));
    const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    onChange(hsvToHex(deg, dist, 1));
  };

  return (
    <div className="creator-color-popover">
      <div className="ccp-header">
        <span>Colors</span>
        <button type="button" onClick={onClose} aria-label="Close color picker">
          ✕
        </button>
      </div>
      <div className="ccp-tabs">
        <button
          type="button"
          className={tab === "solid" ? "active" : ""}
          onClick={() => setTab("solid")}
        >
          Solid
        </button>
        <button
          type="button"
          className={tab === "gradient" ? "active" : ""}
          onClick={() => setTab("gradient")}
        >
          Gradient
        </button>
      </div>
      <div className="ccp-wheel-wrap">
        <canvas
          ref={canvasRef}
          width={140}
          height={140}
          onClick={(e) => pickFromWheel(e.clientX, e.clientY)}
        />
      </div>
      <div className="ccp-rgb">
        <span className="ccp-swatch" style={{ background: color }} />
        <span>RGB</span>
        <input readOnly value={String(r).padStart(2, "0")} />
        <input readOnly value={String(g).padStart(2, "0")} />
        <input readOnly value={String(b).padStart(2, "0")} />
      </div>
      <div className="ccp-opacity">
        <span>Opacity</span>
        <input
          type="range"
          min={10}
          max={100}
          value={opacity}
          onChange={(e) => setOpacity(Number(e.target.value))}
        />
        <span>{opacity}%</span>
      </div>
      <div className="ccp-swatches">
        {PRESETS.map((hex) => (
          <button
            key={hex}
            type="button"
            className="ccp-dot"
            style={{ background: hex }}
            onClick={() => onChange(hex)}
            title={hex}
          />
        ))}
      </div>
    </div>
  );
}
