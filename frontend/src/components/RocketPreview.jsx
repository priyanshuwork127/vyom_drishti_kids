import { Rocket } from 'lucide-react';
import './RocketPreview.css';

function getBodyDimensions(bodyTypeId) {
  if (bodyTypeId === 'light-scout') {
    return { width: 48, noseHeight: 62, finSpan: 24, hasBoosters: false };
  }
  if (bodyTypeId === 'heavy-lifter') {
    return { width: 82, noseHeight: 74, finSpan: 34, hasBoosters: true };
  }
  return { width: 66, noseHeight: 68, finSpan: 28, hasBoosters: false };
}

function renderEngineNozzles({ engineTypeId, centerX, baseY, glowColor }) {
  if (engineTypeId === 'solid-booster') {
    return (
      <g>
        <ellipse cx={centerX} cy={baseY + 26} rx="20" ry="12" fill={glowColor} fillOpacity="0.32" />
        <path
          d={`M ${centerX - 13} ${baseY} L ${centerX - 20} ${baseY + 22} L ${centerX + 20} ${baseY + 22} L ${centerX + 13} ${baseY} Z`}
          fill="#475569"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
      </g>
    );
  }

  if (engineTypeId === 'hydrolox-cryo') {
    return (
      <g>
        <ellipse cx={centerX} cy={baseY + 28} rx="22" ry="13" fill={glowColor} fillOpacity="0.35" />
        <path
          d={`M ${centerX - 10} ${baseY} C ${centerX - 16} ${baseY + 10}, ${centerX - 18} ${baseY + 18}, ${centerX - 19} ${baseY + 24} L ${centerX + 19} ${baseY + 24} C ${centerX + 18} ${baseY + 18}, ${centerX + 16} ${baseY + 10}, ${centerX + 10} ${baseY} Z`}
          fill="#334155"
          stroke="#7dd3fc"
          strokeWidth="2"
        />
      </g>
    );
  }

  if (engineTypeId === 'methalox-next') {
    const offsets = [-17, 0, 17];
    return (
      <g>
        <ellipse cx={centerX} cy={baseY + 26} rx="30" ry="12" fill={glowColor} fillOpacity="0.32" />
        {offsets.map((dx) => (
          <path
            key={dx}
            d={`M ${centerX + dx - 6} ${baseY} L ${centerX + dx - 9} ${baseY + 20} L ${centerX + dx + 9} ${baseY + 20} L ${centerX + dx + 6} ${baseY} Z`}
            fill="#475569"
            stroke="#e9d5ff"
            strokeWidth="1.6"
          />
        ))}
      </g>
    );
  }

  // kerolox-main: dual nozzles
  return (
    <g>
      <ellipse cx={centerX} cy={baseY + 26} rx="25" ry="12" fill={glowColor} fillOpacity="0.32" />
      {[-12, 12].map((dx) => (
        <path
          key={dx}
          d={`M ${centerX + dx - 7} ${baseY} L ${centerX + dx - 11} ${baseY + 21} L ${centerX + dx + 11} ${baseY + 21} L ${centerX + dx + 7} ${baseY} Z`}
          fill="#475569"
          stroke="#cbd5e1"
          strokeWidth="1.8"
        />
      ))}
    </g>
  );
}

export default function RocketPreview({ config, performance }) {
  const { parts } = performance;
  const { bodyType, engineType, fuelType } = parts;
  const stages = Math.max(1, Math.min(3, Math.round(Number(config.stages) || 1)));
  const rocketColor = /^#[0-9a-fA-F]{6}$/.test(config.color) ? config.color : '#22d3ee';
  const rocketName = String(config.name || '').trim() || 'My Space Rocket';

  const dims = getBodyDimensions(bodyType.id);
  const centerX = 170;
  const leftX = centerX - dims.width / 2;
  const rightX = centerX + dims.width / 2;

  const tankTopY = 122;
  const tankBottomY = 342;
  const totalTankHeight = tankBottomY - tankTopY;
  const stageGap = stages > 1 ? 6 : 0;
  const stageHeight = (totalTankHeight - stageGap * (stages - 1)) / stages;

  const noseTipY = tankTopY - dims.noseHeight;

  return (
    <section className="rocket-preview-card" aria-label="Live 2D rocket preview">
      <div className="rocket-preview-top">
        <span className="rocket-preview-badge">
          <Rocket size={14} aria-hidden="true" />
          <span>Live 2D Rocket Preview</span>
        </span>
        <span className="rocket-preview-stages-pill">
          {stages} {stages === 1 ? 'Stage' : 'Stages'} • {bodyType.name}
        </span>
      </div>

      <div className="rocket-preview-stage">
        <svg
          viewBox="0 0 340 430"
          className="rocket-preview-svg"
          role="img"
          aria-label={`2D illustration of ${rocketName} with ${stages} stages, ${bodyType.name} body, and ${engineType.name}`}
        >
          {/* Decorative stars */}
          <circle cx="48" cy="64" r="2.2" fill="#fde047" opacity="0.85" />
          <circle cx="292" cy="82" r="2" fill="#67e8f9" opacity="0.8" />
          <circle cx="62" cy="240" r="1.8" fill="#c084fc" opacity="0.75" />
          <circle cx="285" cy="260" r="2.3" fill="#fde047" opacity="0.8" />
          <path d="M52 140 L55 147 L62 150 L55 153 L52 160 L49 153 L42 150 L49 147 Z" fill="#67e8f9" opacity="0.8" />

          {/* Launchpad base */}
          <rect x="70" y="388" width="200" height="10" rx="5" fill="#334155" />
          <rect x="95" y="380" width="150" height="8" rx="4" fill="#475569" />

          {/* Heavy Lifter twin strap-on boosters */}
          {dims.hasBoosters && (
            <g>
              {[-1, 1].map((side) => {
                const bx = side < 0 ? leftX - 24 : rightX + 4;
                return (
                  <g key={side}>
                    <path
                      d={`M ${bx} 214 L ${bx + 10} 186 L ${bx + 20} 214 Z`}
                      fill={rocketColor}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={bx}
                      y="214"
                      width="20"
                      height="130"
                      rx="6"
                      fill="#e2e8f0"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                    <rect x={bx + 3} y="246" width="14" height="58" rx="3" fill={rocketColor} fillOpacity="0.75" />
                    <path
                      d={`M ${bx + 4} 344 L ${bx + 1} 360 L ${bx + 19} 360 L ${bx + 16} 344 Z`}
                      fill="#475569"
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Main rocket fins */}
          <path
            d={`M ${leftX} 292 L ${leftX - dims.finSpan} 346 L ${leftX} 342 Z`}
            fill={rocketColor}
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d={`M ${rightX} 292 L ${rightX + dims.finSpan} 346 L ${rightX} 342 Z`}
            fill={rocketColor}
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Payload Nosecone / Fairing */}
          <path
            d={`M ${leftX} ${tankTopY} Q ${centerX} ${noseTipY - 10} ${centerX} ${noseTipY} Q ${centerX} ${noseTipY - 10} ${rightX} ${tankTopY} Z`}
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <path
            d={`M ${centerX - dims.width * 0.24} ${tankTopY - dims.noseHeight * 0.56} Q ${centerX} ${noseTipY - 4} ${centerX + dims.width * 0.24} ${tankTopY - dims.noseHeight * 0.56} L ${centerX + dims.width * 0.34} ${tankTopY - dims.noseHeight * 0.34} L ${centerX - dims.width * 0.34} ${tankTopY - dims.noseHeight * 0.34} Z`}
            fill={rocketColor}
          />
          {/* Porthole window */}
          <circle
            cx={centerX}
            cy={tankTopY - dims.noseHeight * 0.2}
            r="9"
            fill="#1e293b"
            stroke="#67e8f9"
            strokeWidth="2.5"
          />
          <circle cx={centerX - 2} cy={tankTopY - dims.noseHeight * 0.2 - 2} r="2.5" fill="#e0f2fe" />

          {/* Stages rendered from top (Stage N) down to Stage 1 */}
          {Array.from({ length: stages }, (_, idx) => {
            const stageNumber = stages - idx;
            const yTop = tankTopY + idx * (stageHeight + stageGap);
            const isBooster = stageNumber === 1;

            return (
              <g key={stageNumber}>
                {/* Stage separation collar above lower stages */}
                {idx > 0 && (
                  <g>
                    <rect
                      x={leftX + 2}
                      y={yTop - stageGap}
                      width={dims.width - 4}
                      height={stageGap}
                      rx="2"
                      fill="#facc15"
                    />
                    <line
                      x1={leftX - 10}
                      y1={yTop - stageGap / 2}
                      x2={leftX}
                      y2={yTop - stageGap / 2}
                      stroke="#fde047"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                    />
                  </g>
                )}

                <rect
                  x={leftX}
                  y={yTop}
                  width={dims.width}
                  height={stageHeight}
                  rx="8"
                  fill={isBooster ? '#f8fafc' : '#e2e8f0'}
                  stroke="#94a3b8"
                  strokeWidth="2"
                />

                {/* Rocket colour accent band */}
                <rect
                  x={leftX + 6}
                  y={yTop + 8}
                  width={dims.width - 12}
                  height={Math.max(12, stageHeight * 0.42)}
                  rx="5"
                  fill={rocketColor}
                  fillOpacity={isBooster ? 0.9 : 0.72}
                />

                {/* Fuel colour indicator stripe */}
                <rect
                  x={leftX + 10}
                  y={yTop + stageHeight - 13}
                  width={dims.width - 20}
                  height="6"
                  rx="3"
                  fill={fuelType.color}
                />

                {/* Stage tag on right side */}
                <text
                  x={rightX + (dims.hasBoosters ? 30 : 14)}
                  y={yTop + stageHeight / 2 + 4}
                  fill="#a5f3fc"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="Nunito, sans-serif"
                >
                  Stage {stageNumber}
                </text>
              </g>
            );
          })}

          {/* Engine nozzles */}
          {renderEngineNozzles({
            engineTypeId: engineType.id,
            centerX,
            baseY: tankBottomY,
            glowColor: engineType.nozzleGlow,
          })}
        </svg>

        <div className="rocket-preview-name">{rocketName}</div>

        <div className="rocket-preview-specs">
          <span className="rocket-spec-pill">{engineType.name}</span>
          <span className="rocket-spec-pill">{fuelType.name}</span>
          <span className="rocket-spec-pill">
            Payload: {Number(config.payloadMassKg || 0).toLocaleString()} kg
          </span>
        </div>
      </div>
    </section>
  );
}

