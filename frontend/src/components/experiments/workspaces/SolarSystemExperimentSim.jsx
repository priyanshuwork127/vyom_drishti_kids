import { useEffect } from 'react';
import SolarSystemPlayground from '../../../pages/SolarSystemPlayground';

export default function SolarSystemExperimentSim({ onSummaryChange }) {
  useEffect(() => {
    if (!onSummaryChange) return;
    onSummaryChange({
      whatChanged: 'Live N-body Solar System Playground active',
      whatHappened:
        'All planets and the Sun attract each other simultaneously using Velocity Verlet integration.',
      explanation:
        'Newton’s Law of Universal Gravitation (F = G·m₁·m₂ / r²) applies between every pair of bodies. Select any planet below to inspect or edit its mass, position, or velocity!',
      measurements: [
        { label: 'Physics Model', value: 'N-Body Velocity Verlet' },
        { label: 'Constant G', value: '6.6743×10⁻¹¹' },
        { label: 'Snapshot Tool', value: 'Compare Before/After' },
        { label: 'Scale', value: 'Visual Compressed' },
      ],
    });
  }, [onSummaryChange]);

  return (
    <div className="exp-panel" style={{ padding: '1rem' }}>
      <SolarSystemPlayground embedded />
    </div>
  );
}

