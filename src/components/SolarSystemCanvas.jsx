import { useCallback, useEffect, useRef } from 'react';
import { Clock, Info } from 'lucide-react';
import { AU_IN_METERS, SECONDS_PER_DAY } from '../simulation/orbitalMechanics';
import './SolarSystemCanvas.css';

const LOGICAL_SIZE = 660;
const CENTER = LOGICAL_SIZE / 2;

// Deterministic background starfield (no random flicker per render)
const BACKGROUND_STARS = Array.from({ length: 54 }, (_, idx) => ({
  x: ((idx * 137 + 41) % (LOGICAL_SIZE - 24)) + 12,
  y: ((idx * 251 + 79) % (LOGICAL_SIZE - 24)) + 12,
  r: idx % 5 === 0 ? 1.8 : 1.1,
  alpha: idx % 3 === 0 ? 0.85 : 0.45,
}));

const AU_RINGS = [1, 5, 10, 30];

function mapPhysicalToCanvas(xM, yM) {
  const rMeters = Math.hypot(xM, yM);
  const rAu = rMeters / AU_IN_METERS;
  if (rAu < 0.015) {
    return { cx: CENTER, cy: CENTER };
  }

  // Compressed power-law radial display so Mercury through Neptune all remain visible
  const visualRadiusPx = Math.min(CENTER - 22, 26 + 58 * Math.pow(rAu, 0.44));
  const angle = Math.atan2(yM, xM);
  return {
    cx: CENTER + visualRadiusPx * Math.cos(angle),
    cy: CENTER - visualRadiusPx * Math.sin(angle),
  };
}

function getVisualBodyRadiusPx(body) {
  if (body.isStar) return 15;
  const radiusKm = body.radiusM / 1000;
  return Math.max(4.5, Math.min(11.5, 3.8 + Math.log10(Math.max(1000, radiusKm) / 1000) * 3.8));
}

export default function SolarSystemCanvas({
  bodiesRef,
  bodiesList,
  selectedBodyId,
  elapsedSeconds,
  isPlaying,
  registerDrawCallback,
  onSelectBody,
}) {
  const canvasRef = useRef(null);

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const targetSize = LOGICAL_SIZE * dpr;
    if (canvas.width !== targetSize || canvas.height !== targetSize) {
      canvas.width = targetSize;
      canvas.height = targetSize;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Deep space backdrop
    const bgGrad = ctx.createRadialGradient(
      CENTER,
      CENTER,
      20,
      CENTER,
      CENTER,
      LOGICAL_SIZE * 0.6
    );
    bgGrad.addColorStop(0, '#141a4a');
    bgGrad.addColorStop(0.55, '#0b1033');
    bgGrad.addColorStop(1, '#06091e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

    // 2. Stars
    for (const star of BACKGROUND_STARS) {
      ctx.fillStyle = `rgba(248, 250, 252, ${star.alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Compressed AU reference rings
    ctx.strokeStyle = 'rgba(148, 179, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.font = '700 10px Nunito, sans-serif';
    ctx.fillStyle = 'rgba(152, 166, 217, 0.65)';
    for (const au of AU_RINGS) {
      const rPx = 26 + 58 * Math.pow(au, 0.44);
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, rPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillText(`${au} AU`, CENTER + 4, CENTER - rPx + 11);
    }
    ctx.setLineDash([]);

    const currentBodies = bodiesRef.current || [];

    // 4. Orbital trails
    for (const body of currentBodies) {
      if (body.isStar || !body.trail || body.trail.length < 2) continue;
      ctx.strokeStyle =
        body.id === selectedBodyId ? 'rgba(250, 204, 21, 0.72)' : `${body.color}70`;
      ctx.lineWidth = body.id === selectedBodyId ? 2 : 1.3;
      ctx.beginPath();
      for (let i = 0; i < body.trail.length; i += 1) {
        const pt = body.trail[i];
        const { cx, cy } = mapPhysicalToCanvas(pt.xM, pt.yM);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      const latest = mapPhysicalToCanvas(body.xM, body.yM);
      ctx.lineTo(latest.cx, latest.cy);
      ctx.stroke();
    }

    // 5. Bodies, direction arrows & labels
    for (const body of currentBodies) {
      const { cx, cy } = mapPhysicalToCanvas(body.xM, body.yM);
      const radiusPx = getVisualBodyRadiusPx(body);
      const isSelected = body.id === selectedBodyId;

      if (body.isStar) {
        const sunGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
        sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        sunGlow.addColorStop(0.45, 'rgba(245, 158, 11, 0.48)');
        sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Movement direction arrow
        const speed = Math.hypot(body.vxMs, body.vyMs);
        if (speed > 100) {
          const ux = body.vxMs / speed;
          const uy = -body.vyMs / speed; // canvas y points downward
          const arrowLen = radiusPx + 14;
          const tipX = cx + ux * arrowLen;
          const tipY = cy + uy * arrowLen;

          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          // Small arrowhead
          const angle = Math.atan2(uy, ux);
          ctx.fillStyle = '#67e8f9';
          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(
            tipX - 5 * Math.cos(angle - Math.PI / 6),
            tipY - 5 * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            tipX - 5 * Math.cos(angle + Math.PI / 6),
            tipY - 5 * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();
        }
      }

      if (isSelected) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, radiusPx + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (body.hasRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.32);
        ctx.strokeStyle = body.ringColor || '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusPx * 1.85, radiusPx * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = body.color;
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Label
      ctx.font = isSelected ? '800 12px Nunito, sans-serif' : '700 11px Nunito, sans-serif';
      ctx.fillStyle = isSelected ? '#fef08a' : '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(body.name, cx, cy + radiusPx + 14);
    }

    ctx.restore();
  }, [bodiesRef, selectedBodyId]);

  useEffect(() => {
    registerDrawCallback(drawScene);
    drawScene();
  }, [registerDrawCallback, drawScene]);

  const handleCanvasClick = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_SIZE / rect.width;
    const scaleY = LOGICAL_SIZE / rect.height;
    const clickX = (event.clientX - rect.left) * scaleX;
    const clickY = (event.clientY - rect.top) * scaleY;

    let closestId = null;
    let closestDist = 28;

    for (const body of bodiesRef.current || []) {
      const { cx, cy } = mapPhysicalToCanvas(body.xM, body.yM);
      const dist = Math.hypot(clickX - cx, clickY - cy);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = body.id;
      }
    }

    if (closestId) {
      onSelectBody(closestId);
    }
  };

  const elapsedDays = elapsedSeconds / SECONDS_PER_DAY;
  const timeText =
    elapsedDays < 730
      ? `${elapsedDays.toFixed(0)} Earth days`
      : `${(elapsedDays / 365.25).toFixed(2)} Earth years`;

  return (
    <section className="solar-canvas-card" aria-label="2D Solar System Playground Simulation">
      <div className="solar-canvas-header">
        <span className="solar-scale-notice">
          <Info size={14} aria-hidden="true" />
          <span>Compressed Visual Scale • Physics runs in SI units</span>
        </span>

        <span className="solar-time-badge" aria-live="polite">
          <Clock size={14} aria-hidden="true" />
          <span>
            {isPlaying ? 'Running' : 'Paused'} • {timeText}
          </span>
        </span>
      </div>

      <div className="solar-canvas-viewport">
        <canvas
          ref={canvasRef}
          className="solar-system-canvas"
          onClick={handleCanvasClick}
          aria-label="Interactive 2D N-body solar system simulation. Click any planet to select it."
        />
      </div>

      <div className="solar-quick-pills" aria-label="Quick select body">
        {bodiesList.map((body) => {
          const isSelected = body.id === selectedBodyId;
          return (
            <button
              key={body.id}
              type="button"
              className={`solar-body-chip ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelectBody(body.id)}
              aria-pressed={isSelected}
            >
              <span
                className="solar-body-dot"
                style={{ backgroundColor: body.color }}
                aria-hidden="true"
              />
              <span>{body.name}</span>
            </button>
          );
        })}
      </div>

      <div className="solar-canvas-footer">
        <span>Tip: Click any planet on the map (or chip above) to inspect or edit it.</span>
        <span>Cyan arrows show velocity direction.</span>
      </div>
    </section>
  );
}
