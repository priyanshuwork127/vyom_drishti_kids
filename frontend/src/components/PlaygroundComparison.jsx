import { Bookmark, Info, RotateCcw, Scale } from 'lucide-react';
import { getBodyTelemetry } from '../simulation/nBodySimulation';
import { SECONDS_PER_DAY } from '../simulation/orbitalMechanics';
import './PlaygroundComparison.css';

function describeTrajectory(body, sunBody) {
  if (!body) return 'Removed';
  if (body.isStar) return 'Central Star';
  const telemetry = getBodyTelemetry(body, sunBody);
  const est = telemetry.orbitEstimate;
  if (!est) return 'N/A';
  if (!est.isBound) return 'Unbound (Escape)';
  if (est.eccentricity < 0.015) return 'Near Circular';
  return `Elliptical (e=${est.eccentricity.toFixed(2)})`;
}

export default function PlaygroundComparison({
  savedSnapshot,
  currentBodies,
  currentElapsedSeconds,
  isSaving = false,
  onSaveSnapshot,
  onResetToSnapshot,
}) {
  const savedSun = savedSnapshot.bodies.find((b) => b.isStar);
  const currentSun = currentBodies.find((b) => b.isStar);

  const planetIds = Array.from(
    new Set([
      ...savedSnapshot.bodies.filter((b) => !b.isStar).map((b) => b.id),
      ...currentBodies.filter((b) => !b.isStar).map((b) => b.id),
    ])
  );

  const savedDays = (savedSnapshot.elapsedSeconds / SECONDS_PER_DAY).toFixed(1);
  const currentDays = (currentElapsedSeconds / SECONDS_PER_DAY).toFixed(1);

  return (
    <section className="pg-compare-section" aria-labelledby="pg-compare-heading">
      <div className="pg-compare-header">
        <div>
          <div className="pg-compare-eyebrow">
            <Scale size={13} aria-hidden="true" />
            <span>Compare Before & After</span>
          </div>
          <h2 id="pg-compare-heading" className="pg-compare-title">
            Saved Starting Configuration vs. Current Simulation
          </h2>
        </div>

        <div className="pg-compare-actions">
          <button
            type="button"
            className="btn-save-snapshot"
            disabled={isSaving}
            onClick={onSaveSnapshot}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span>{isSaving ? 'Saving…' : 'Save Starting Snapshot'}</span>
          </button>

          <button
            type="button"
            className="btn-restore-snapshot"
            onClick={onResetToSnapshot}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset to Saved Configuration</span>
          </button>
        </div>
      </div>

      <div className="pg-compare-time-note">
        <Info size={16} color="#22d3ee" style={{ flexShrink: 0 }} aria-hidden="true" />
        <span>
          <strong>Simulation Clock Context:</strong> Saved snapshot at{' '}
          <strong>{savedDays} Earth days</strong> vs. current simulation at{' '}
          <strong>{currentDays} Earth days</strong>. Differences reflect both elapsed orbital motion and any property edits you made.
        </span>
      </div>

      <div className="pg-compare-table-wrap">
        <table className="pg-compare-table">
          <thead>
            <tr>
              <th>Planet</th>
              <th>Saved Pos (AU)</th>
              <th>Current Pos (AU)</th>
              <th>Saved Speed / Dist</th>
              <th>Current Speed / Dist</th>
              <th>Trajectory</th>
            </tr>
          </thead>
          <tbody>
            {planetIds.map((id) => {
              const before = savedSnapshot.bodies.find((b) => b.id === id);
              const after = currentBodies.find((b) => b.id === id);
              const displayName = after?.name || before?.name || id;

              const beforeTel = before ? getBodyTelemetry(before, savedSun) : null;
              const afterTel = after ? getBodyTelemetry(after, currentSun) : null;

              const speedChanged =
                beforeTel &&
                afterTel &&
                Math.abs(beforeTel.speedKmPerSec - afterTel.speedKmPerSec) > 0.2;
              const removedOrAdded = !before || !after;

              return (
                <tr key={id}>
                  <td>{displayName}</td>
                  <td>
                    {beforeTel
                      ? `(${(before.xM / 1.495978707e11).toFixed(2)}, ${(before.yM / 1.495978707e11).toFixed(2)})`
                      : 'Not in snapshot'}
                  </td>
                  <td className={removedOrAdded ? 'pg-compare-diff' : ''}>
                    {afterTel
                      ? `(${(after.xM / 1.495978707e11).toFixed(2)}, ${(after.yM / 1.495978707e11).toFixed(2)})`
                      : 'Removed'}
                  </td>
                  <td>
                    {beforeTel
                      ? `${beforeTel.speedKmPerSec.toFixed(2)} km/s • ${beforeTel.distanceAu.toFixed(2)} AU`
                      : '—'}
                  </td>
                  <td className={speedChanged || removedOrAdded ? 'pg-compare-diff' : ''}>
                    {afterTel
                      ? `${afterTel.speedKmPerSec.toFixed(2)} km/s • ${afterTel.distanceAu.toFixed(2)} AU`
                      : 'Removed'}
                  </td>
                  <td className={removedOrAdded ? 'pg-compare-diff' : ''}>
                    {after ? describeTrajectory(after, currentSun) : 'Removed'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

