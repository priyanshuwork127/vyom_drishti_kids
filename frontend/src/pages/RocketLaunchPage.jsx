import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Rocket, Pause, Play, RotateCcw, Square, Gauge, XCircle } from 'lucide-react';
import { loadSavedRockets, normalizeRocketConfig } from '../data/rocketsStorage';
import { DEFAULT_ROCKET_CONFIG } from '../data/rocketsData';
import { evaluateRocketPerformance, createLaunchState, stepRocketLaunch, abortLaunch } from '../simulation/rocketPhysics';
import RocketPreview from '../components/RocketPreview';
import './RocketLaunchPage.css';

const SPEEDS = [1, 2, 5, 10];

function formatNumber(value, digits = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits }) : '0';
}

export default function RocketLaunchPage({ onBackToHome, onBackToSatelliteLab, onOpenRocketBuilder }) {
  const saved = useMemo(() => {
    const records = loadSavedRockets();
    return records.length ? records : [{ id: 'default', config: normalizeRocketConfig(DEFAULT_ROCKET_CONFIG) }];
  }, []);
  const [selectedId, setSelectedId] = useState(saved[0]?.id);
  const [speed, setSpeed] = useState(1);
  const [mode, setMode] = useState('ready');
  const [countdown, setCountdown] = useState(10);
  const [state, setState] = useState(() => createLaunchState(saved[0]?.config));
  const [advanced, setAdvanced] = useState(false);
  const stateRef = useRef(state);

  const selectedRecord = saved.find((item) => item.id === selectedId) || saved[0];
  const config = selectedRecord?.config || DEFAULT_ROCKET_CONFIG;
  const performance = evaluateRocketPerformance(config);

  useEffect(() => { stateRef.current = state; }, [state]);

  const selectRocket = (id) => {
    const record = saved.find((item) => item.id === id);
    if (!record) return;
    setSelectedId(id);
    setMode('ready');
    setCountdown(10);
    setState(createLaunchState(record.config));
  };

  useEffect(() => {
    if (mode !== 'countdown') return undefined;
    if (countdown > 0) {
      const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setMode('flying');
      setState((current) => ({ ...current, status: 'flying', thrustN: current.totalThrustN }));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [mode, countdown]);

  useEffect(() => {
    if (mode !== 'flying') return undefined;
    const timer = window.setInterval(() => {
      setState((current) => {
        if (current.status !== 'flying') {
          setMode('finished');
          return current;
        }
        let next = current;
        const realTimeStep = 0.05;
        const missionTime = realTimeStep * speed;
        const substeps = Math.max(1, Math.ceil(missionTime / 0.1));
        const dt = missionTime / substeps;
        for (let i = 0; i < substeps; i += 1) next = stepRocketLaunch(next, config, dt);
        if (next.status === 'finished') setMode('finished');
        return next;
      });
    }, 50);
    return () => window.clearInterval(timer);
  }, [mode, speed, config]);

  const startCountdown = () => {
    if (!performance.readiness.isReady) return;
    setState({ ...createLaunchState(config), status: 'countdown' });
    setCountdown(10);
    setMode('countdown');
  };

  const pause = () => setMode('paused');
  const resume = () => setMode('flying');
  const reset = () => {
    setMode('ready');
    setCountdown(10);
    setState(createLaunchState(config));
  };
  const abort = () => {
    setState((current) => abortLaunch(current));
    setMode('finished');
  };

  const altitudeKm = state.positionM / 1000;
  const rocketVisualAltitude = mode === 'ready' ? 0 : Math.min(78, Math.pow(Math.max(0, altitudeKm / 100), 0.58) * 78);
  const canPrepare = performance.validation.isValid && performance.readiness.isReady;

  let educationalText = 'Your rocket is ready on the launchpad.';
  if (mode === 'countdown') educationalText = 'The countdown gives systems time to prepare.';
  else if (state.separationFlashS > 0) educationalText = state.separationNotice;
  else if (state.remainingFuelKg < performance.metrics.fuelMassKg * 0.5) educationalText = 'Your rocket is getting lighter as fuel burns.';
  else if (state.densityKgM3 > 0.25) educationalText = 'The atmosphere creates drag against the rocket.';
  else if (mode === 'flying') educationalText = 'Gravity continues pulling the rocket toward Earth.';

  return (
    <div className="launch-page">
      <div className="container">
        <div className="launch-topbar">
          <div className="launch-nav">
            <button type="button" className="launch-back-btn" onClick={onBackToSatelliteLab}><ArrowLeft size={17} /> Back to Satellite Lab</button>
            <button type="button" className="launch-back-btn" onClick={onBackToHome}><ArrowLeft size={17} /> Back to Home</button>
          </div>
          <button type="button" className="launch-builder-btn" onClick={onOpenRocketBuilder}><Rocket size={15} /> Rocket Builder</button>
        </div>

        <header className="launch-hero">
          <h1>Rocket <span>Launch Control</span></h1>
          <p>Prepare an actual saved design, then watch its physics unfold.</p>
        </header>

        <section className="launch-preparation">
          <div className="launch-select-column">
            <label htmlFor="rocket-design-select">Selected rocket design</label>
            <select id="rocket-design-select" value={selectedId} onChange={(event) => selectRocket(event.target.value)}>
              {saved.map((record) => <option key={record.id} value={record.id}>{record.config.name}</option>)}
            </select>
          </div>
          <div className="launch-preview-column">
            <RocketPreview config={config} performance={performance} />
          </div>
          <div className="launch-spec-column">
            <h2>{config.name}</h2>
            <div className="launch-spec-grid">
              <div><span>Stages</span><strong>{config.stages}</strong></div>
              <div><span>Initial mass</span><strong>{formatNumber(performance.metrics.totalMassKg)} kg</strong></div>
              <div><span>Fuel capacity</span><strong>{formatNumber(config.fuelCapacityKg)} kg</strong></div>
              <div><span>Engine thrust</span><strong>{formatNumber(config.engineThrustKn)} kN</strong></div>
              <div><span>Payload</span><strong>{formatNumber(config.payloadMassKg)} kg</strong></div>
              <div><span>Estimated TWR</span><strong>{performance.metrics.twr.toFixed(2)}</strong></div>
            </div>
            <div className={`launch-validation tone-${performance.readiness.statusTone}`}>
              <strong>{performance.readiness.status}</strong>
              <p>{performance.readiness.explanation}</p>
            </div>
            <button type="button" className="prepare-launch-btn" disabled={!canPrepare || mode === 'countdown' || mode === 'flying'} onClick={startCountdown}>
              <Rocket size={18} /> Prepare for Launch
            </button>
            {!canPrepare && <p className="launch-problem">Resolve the listed configuration problems before starting countdown.</p>}
          </div>
        </section>

        <section className="flight-section" aria-live="polite">
          <div className="flight-visual-card">
            <div className="flight-sky">
              <div className="flight-atmosphere-layer" />
              <div className="flight-altitude-scale"><span>100 km</span><span>50 km</span><span>0 km</span></div>
              <div className="flight-earth"><div className="earth-clouds" /></div>
              {mode === 'countdown' && countdown >= 0 && (
                <div className={`countdown-overlay ${countdown === 0 ? 'ignition' : ''}`}>{countdown === 0 ? 'IGNITION!' : countdown}</div>
              )}
              <div className="launch-rocket" style={{ bottom: `${14 + rocketVisualAltitude}%`, opacity: mode === 'ready' ? 1 : 1 }}>
                {state.thrustN > 0 && mode === 'flying' && <div className="rocket-exhaust" style={{ background: performance.parts.engineType.nozzleGlow || '#fb923c' }} />}
                <svg viewBox="0 0 70 150" aria-label={`${config.name} on launchpad`}>
                  <path d="M35 2 C52 22 55 56 52 88 L18 88 C15 56 18 22 35 2Z" fill={config.color} stroke="#e2e8f0" strokeWidth="2" />
                  <circle cx="35" cy="43" r="7" fill="#0f172a" stroke="#67e8f9" strokeWidth="2" />
                  <path d="M18 78 L6 118 L18 112Z M52 78 L64 118 L52 112Z" fill={config.color} stroke="#e2e8f0" strokeWidth="2" />
                  <rect x="24" y="88" width="22" height="34" rx="4" fill="#cbd5e1" />
                  {Array.from({ length: config.stages }, (_, i) => <line key={i} x1="17" x2="53" y1={90 + i * 10} y2={90 + i * 10} stroke="#334155" strokeWidth="2" />)}
                  <path d="M27 122 L20 132 L50 132 L43 122Z" fill="#475569" />
                </svg>
              </div>
              {state.separationFlashS > 0 && <div className="separation-banner">{state.separationNotice}</div>}
              <div className="launch-pad"><div className="pad-platform" /></div>
            </div>
            <div className="flight-lesson" aria-live="polite"><Gauge size={17} /> {educationalText}</div>
          </div>

          <div className="telemetry-column">
            <div className="telemetry-card">
              <h2>Live Telemetry</h2>
              <table>
                <tbody>
                  <tr><td>Altitude</td><td>{formatNumber(altitudeKm, 2)} km</td></tr>
                  <tr><td>Velocity</td><td>{formatNumber(state.velocityMs, 1)} m/s</td></tr>
                  <tr><td>Acceleration</td><td>{formatNumber(state.accelerationMs2, 2)} m/s²</td></tr>
                  <tr><td>Remaining fuel</td><td>{formatNumber(state.remainingFuelKg)} kg</td></tr>
                  <tr><td>Rocket mass</td><td>{formatNumber(state.massKg)} kg</td></tr>
                  <tr><td>Mission elapsed time</td><td>{formatNumber(state.elapsedS, 1)} s</td></tr>
                  <tr><td>Current stage</td><td>{state.currentStage} / {config.stages}</td></tr>
                  <tr><td>Current thrust</td><td>{formatNumber(state.thrustN / 1000)} kN</td></tr>
                  <tr><td>Current TWR</td><td>{formatNumber(state.twr, 2)}</td></tr>
                  <tr><td>Atmospheric drag</td><td>{formatNumber(state.dragN)} N</td></tr>
                </tbody>
              </table>
            </div>

            <div className="flight-controls">
              {mode === 'ready' || mode === 'countdown' ? (
                <button type="button" onClick={mode === 'countdown' ? abort : startCountdown} disabled={mode === 'countdown' ? false : !canPrepare}>
                  {mode === 'countdown' ? <Square size={16} /> : <Play size={16} />} {mode === 'countdown' ? 'Abort Launch' : 'Start Countdown'}
                </button>
              ) : null}
              {mode === 'flying' && <><button type="button" onClick={pause}><Pause size={16} /> Pause</button><button type="button" className="danger" onClick={abort}><Square size={16} /> Abort</button></>}
              {mode === 'paused' && <><button type="button" onClick={resume}><Play size={16} /> Resume</button><button type="button" className="danger" onClick={abort}><Square size={16} /> Abort</button></>}
              {(mode === 'finished' || mode === 'paused' || mode === 'flying') && <button type="button" onClick={reset}><RotateCcw size={16} /> Reset Launch</button>}
              <div className="speed-control"><span>Speed</span>{SPEEDS.map((item) => <button type="button" key={item} className={speed === item ? 'active' : ''} onClick={() => setSpeed(item)}>{item}x</button>)}</div>
            </div>

            {mode === 'finished' && (
              <div className="mission-report">
                <XCircle size={22} />
                <div><h3>Mission Report</h3><strong>{state.outcome}</strong><p>Reaching a high altitude is not the same as entering a stable orbit. Stable orbit also requires sufficient horizontal velocity and orbital insertion.</p></div>
              </div>
            )}

            <button type="button" className="advanced-toggle" onClick={() => setAdvanced((value) => !value)}>{advanced ? 'Hide Advanced View' : 'Show Advanced View'}</button>
            {advanced && (
              <div className="advanced-physics">
                <p><strong>Vertical acceleration</strong><br />a = (T − D) / m − g</p>
                <p><strong>Atmospheric drag</strong><br />D = ½ρC<sub>d</sub>A v²</p>
                <p><strong>Gravity</strong><br />g(h) = GM / (R + h)²</p>
                <p><strong>Fuel flow</strong><br />ṁ = T / (I<sub>sp</sub>g₀)</p>
                <div className="live-equations">
                  <span>T = {formatNumber(state.thrustN)} N</span>
                  <span>D = {formatNumber(state.dragN)} N</span>
                  <span>m = {formatNumber(state.massKg)} kg</span>
                  <span>ρ = {state.densityKgM3.toFixed(5)} kg/m³</span>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
