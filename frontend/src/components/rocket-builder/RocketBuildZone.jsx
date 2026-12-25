import { useState } from 'react';
import {
  Layers,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { findPartById } from '../../data/rocketPartsData';

const DROP_ZONES = [
  { slot: 'nose', label: 'Nose Cone', topPct: 14, side: 'right' },
  { slot: 'payload', label: 'Payload', topPct: 29, side: 'right' },
  { slot: 'body', label: 'Body Stage', topPct: 47, side: 'right' },
  { slot: 'fuelTank', label: 'Fuel Tank', topPct: 58, side: 'left' },
  { slot: 'booster', label: 'Side Booster', topPct: 67, side: 'left' },
  { slot: 'fins', label: 'Fins', topPct: 76, side: 'right' },
  { slot: 'engine', label: 'Engine', topPct: 83, side: 'right' },
];

export default function RocketBuildZone({
  assembly,
  draggedPart,
  lastPlacedSlot,
  placementWarning,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetAssembly,
  onClearRocket,
  onDropPartOnSlot,
  onRemoveSlot,
  onChangeStages,
}) {
  const [hoverSlot, setHoverSlot] = useState(null);
  const [zoom, setZoom] = useState(1);

  const nosePart = findPartById(assembly.noseId);
  const payloadPart = findPartById(assembly.payloadId);
  const bodyPart = findPartById(assembly.bodyId);
  const fuelPart = findPartById(assembly.fuelTankId);
  const enginePart = findPartById(assembly.engineId);
  const boosterPart = findPartById(assembly.boosterId);
  const finsPart = findPartById(assembly.finsId);

  const stages = Math.max(1, Math.min(3, Number(assembly.stages) || 1));
  const accent = assembly.color || '#fb923c';

  const bodyW =
    bodyPart?.id === 'body-small' ? 46 : bodyPart?.id === 'body-heavy' ? 70 : 58;
  const centerX = 160;
  const leftX = centerX - bodyW / 2;
  const rightX = centerX + bodyW / 2;

  const getEquippedLabel = (slot) => {
    if (slot === 'nose') return nosePart ? `Nose: ${nosePart.name}` : 'Drop Nose Cone';
    if (slot === 'payload') return payloadPart ? `Payload: ${payloadPart.name}` : 'Drop Payload';
    if (slot === 'body') return bodyPart ? `Body (${stages} Stage${stages > 1 ? 's' : ''})` : 'Drop Body';
    if (slot === 'fuelTank') return fuelPart ? `Fuel: ${fuelPart.name}` : 'Drop Fuel Tank';
    if (slot === 'booster') return boosterPart ? boosterPart.name : 'Drop Booster';
    if (slot === 'fins') return finsPart ? finsPart.name : 'Drop Fins';
    if (slot === 'engine') return enginePart ? `Engine: ${enginePart.name}` : 'Drop Engine';
    return slot;
  };

  const isSlotFilled = (slot) => {
    if (slot === 'nose') return Boolean(nosePart);
    if (slot === 'payload') return Boolean(payloadPart);
    if (slot === 'body') return Boolean(bodyPart);
    if (slot === 'fuelTank') return Boolean(fuelPart);
    if (slot === 'booster') return Boolean(boosterPart);
    if (slot === 'fins') return Boolean(finsPart);
    if (slot === 'engine') return Boolean(enginePart);
    return false;
  };

  const handleDragOver = (e, slot) => {
    e.preventDefault();
    if (hoverSlot !== slot) setHoverSlot(slot);
  };

  const handleDrop = (e, slot = null) => {
    e.preventDefault();
    setHoverSlot(null);
    const partId = e.dataTransfer.getData('text/plain');
    onDropPartOnSlot(partId, slot);
  };

  return (
    <section
      className="rb-panel rb-build-zone"
      aria-label="Rocket Build Zone"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => handleDrop(e, null)}
    >
      {/* Top Toolbar */}
      <div className="rb-zone-topbar">
        <div className="rb-panel-title">
          <Layers size={18} color="#38bdf8" aria-hidden="true" />
          <span>Build Zone</span>
        </div>

        <div className="rb-zone-actions">
          <button
            type="button"
            className="rb-tool-btn"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="rb-tool-btn"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 size={15} />
          </button>
          <button
            type="button"
            className="rb-tool-btn"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
            aria-label="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="rb-tool-btn"
            onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
            aria-label="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="rb-tool-btn"
            onClick={onResetAssembly}
            title="Reset to starter rocket"
            aria-label="Reset assembly"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="rb-tool-btn is-danger"
            onClick={onClearRocket}
            title="Clear all parts"
            aria-label="Clear rocket"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {placementWarning && (
        <div className="rb-warning-banner" role="alert">
          {placementWarning}
        </div>
      )}

      {/* Cosmic Assembly Stage */}
      <div className="rb-canvas-stage">
        <div className="rb-vertical-guide" aria-hidden="true" />

        {/* Dynamic SVG Assembled Rocket */}
        <div
          className={`rb-rocket-svg-wrap ${lastPlacedSlot ? 'is-snapping' : ''}`}
          style={{ transform: `scale(${zoom})` }}
        >
          <svg
            viewBox="0 0 320 355"
            className="rb-rocket-svg"
            role="img"
            aria-label={`Assembled rocket ${assembly.name}`}
          >
            <defs>
              <radialGradient id="rbPadGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="rbRocketShade" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="65%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>

            {/* Glowing Launch Platform */}
            <ellipse cx="160" cy="332" rx="112" ry="16" fill="url(#rbPadGlow)" />
            <ellipse
              cx="160"
              cy="332"
              rx="92"
              ry="11"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="2.5"
            />
            <ellipse cx="160" cy="332" rx="64" ry="6" fill="none" stroke="#4de1d2" strokeWidth="1.5" />

            {/* Ghost Outline if empty */}
            {!nosePart && !bodyPart && !enginePart && (
              <g opacity="0.35">
                <path
                  d="M160 36 C178 65 186 90 186 112 L186 280 L134 280 L134 112 C134 90 142 65 160 36 Z"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
                <text x="160" y="185" textAnchor="middle" fill="#bae6fd" fontSize="13" fontWeight="700">
                  Drag Rocket Parts Here!
                </text>
              </g>
            )}

            {/* Nose Cone */}
            {nosePart ? (
              <g>
                {nosePart.id === 'nose-aerodynamic' ? (
                  <path d={`M160 28 L${rightX} 92 L${leftX} 92 Z`} fill="url(#rbRocketShade)" stroke="#38bdf8" strokeWidth="2" />
                ) : nosePart.id === 'nose-rounded' ? (
                  <path d={`M${leftX} 92 C${leftX} 44 ${leftX + 10} 30 160 30 C${rightX - 10} 30 ${rightX} 44 ${rightX} 92 Z`} fill={accent} stroke="#f8fafc" strokeWidth="2" />
                ) : (
                  <path d={`M160 26 C${centerX + 16} 50 ${rightX - 2} 72 ${rightX} 92 L${leftX} 92 C${leftX + 2} 72 ${centerX - 16} 50 160 26 Z`} fill="url(#rbRocketShade)" stroke="#cbd5e1" strokeWidth="2" />
                )}
                <rect x={leftX + 2} y="82" width={bodyW - 4} height="8" rx="2" fill={accent} />
              </g>
            ) : (
              <path
                d={`M160 34 L${rightX} 92 L${leftX} 92 Z`}
                fill="rgba(56,189,248,0.08)"
                stroke="rgba(56,189,248,0.4)"
                strokeDasharray="4 4"
              />
            )}

            {/* Payload Section */}
            {payloadPart && (
              <g>
                <rect
                  x={leftX}
                  y="94"
                  width={bodyW}
                  height="48"
                  rx="4"
                  fill="url(#rbRocketShade)"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                />
                <circle cx="160" cy="118" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                <circle cx="160" cy="118" r="8" fill="#38bdf8" />
                <rect x={leftX + 4} y="135" width={bodyW - 8} height="5" rx="2" fill={accent} />
              </g>
            )}

            {/* Main Body Stages (1-3) */}
            {bodyPart ? (
              Array.from({ length: stages }).map((_, idx) => {
                const totalBodyH = 148;
                const gap = stages > 1 ? 5 : 0;
                const stageH = (totalBodyH - gap * (stages - 1)) / stages;
                const y = 144 + idx * (stageH + gap);
                return (
                  <g key={`stage-${idx}`}>
                    <rect
                      x={leftX}
                      y={y}
                      width={bodyW}
                      height={stageH}
                      rx="5"
                      fill="url(#rbRocketShade)"
                      stroke="#94a3b8"
                      strokeWidth="1.8"
                    />
                    <rect
                      x={leftX + 5}
                      y={y + 6}
                      width={bodyW - 10}
                      height={Math.max(8, stageH * 0.24)}
                      rx="3"
                      fill={accent}
                      opacity="0.9"
                    />
                    {fuelPart && (
                      <rect
                        x={leftX + 7}
                        y={y + stageH - 11}
                        width={bodyW - 14}
                        height="6"
                        rx="3"
                        fill="#38bdf8"
                      />
                    )}
                  </g>
                );
              })
            ) : (
              <rect
                x={leftX}
                y="144"
                width={bodyW}
                height="146"
                rx="6"
                fill="rgba(56,189,248,0.06)"
                stroke="rgba(56,189,248,0.35)"
                strokeDasharray="5 5"
              />
            )}

            {/* Side Boosters (Left & Right) */}
            {boosterPart && (
              <g>
                <path
                  d={`M${leftX - 24} 214 L${leftX - 15} 196 L${leftX - 6} 214 L${leftX - 6} 288 L${leftX - 24} 288 Z`}
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                />
                <rect x={leftX - 22} y="224" width="14" height="10" rx="2" fill={accent} />
                <ellipse cx={leftX - 15} cy="296" rx="7" ry="8" fill="#ffc857" opacity="0.85" />

                <path
                  d={`M${rightX + 6} 214 L${rightX + 15} 196 L${rightX + 24} 214 L${rightX + 24} 288 L${rightX + 6} 288 Z`}
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                />
                <rect x={rightX + 8} y="224" width="14" height="10" rx="2" fill={accent} />
                <ellipse cx={rightX + 15} cy="296" rx="7" ry="8" fill="#ffc857" opacity="0.85" />
              </g>
            )}

            {/* Stabilizer Fins */}
            {finsPart && (
              <g>
                <path
                  d={`M${leftX} 252 L${leftX - (finsPart.id === 'fins-large' ? 30 : 20)} 296 L${leftX} 288 Z`}
                  fill={accent}
                  stroke="#fde047"
                  strokeWidth="1.5"
                />
                <path
                  d={`M${rightX} 252 L${rightX + (finsPart.id === 'fins-large' ? 30 : 20)} 296 L${rightX} 288 Z`}
                  fill={accent}
                  stroke="#fde047"
                  strokeWidth="1.5"
                />
              </g>
            )}

            {/* Engine Nozzle */}
            {enginePart && (
              <g>
                <ellipse cx="160" cy="316" rx={enginePart.id === 'engine-heavy' ? 24 : 17} ry="10" fill="#ffc857" opacity="0.72" />
                <path
                  d={`M${160 - (enginePart.id === 'engine-heavy' ? 16 : 11)} 292 L${160 + (enginePart.id === 'engine-heavy' ? 16 : 11)} 292 L${160 + (enginePart.id === 'engine-heavy' ? 24 : 16)} 314 L${160 - (enginePart.id === 'engine-heavy' ? 24 : 16)} 314 Z`}
                  fill="#475569"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>
        </div>

        {/* Interactive Drop Zones & Component Labels */}
        {DROP_ZONES.map((zone) => {
          const filled = isSlotFilled(zone.slot);
          const isValidDrag = !draggedPart || draggedPart.slot === zone.slot;
          const isHovered = hoverSlot === zone.slot;

          return (
            <div
              key={zone.slot}
              onDragOver={(e) => handleDragOver(e, zone.slot)}
              onDragLeave={() => setHoverSlot(null)}
              onDrop={(e) => handleDrop(e, zone.slot)}
              className={`rb-drop-label side-${zone.side} ${filled ? 'is-filled' : 'is-empty'} ${
                draggedPart && isValidDrag ? 'is-valid-target' : ''
              } ${isHovered ? 'is-hovered' : ''}`}
              style={{ top: `${zone.topPct}%` }}
            >
              <span>{getEquippedLabel(zone.slot)}</span>
              {filled && (
                <button
                  type="button"
                  className="rb-remove-slot-btn"
                  onClick={() => onRemoveSlot(zone.slot)}
                  title={`Remove ${zone.label}`}
                  aria-label={`Remove ${zone.label}`}
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Stage Selector */}
      <div className="rb-stage-bar" role="group" aria-label="Rocket stages">
        {[1, 2, 3].map((stageNum) => (
          <button
            key={stageNum}
            type="button"
            className={`rb-stage-btn ${stages === stageNum ? 'is-active' : ''}`}
            onClick={() => onChangeStages(stageNum)}
          >
            {stageNum} {stageNum === 1 ? 'Stage' : 'Stages'}
          </button>
        ))}
      </div>
    </section>
  );
}

