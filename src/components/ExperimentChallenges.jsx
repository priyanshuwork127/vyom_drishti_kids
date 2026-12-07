import { FlaskConical, Play, RotateCcw } from 'lucide-react';
import './ExperimentChallenges.css';

const EXPERIMENTS = [
  {
    id: 'heavy-earth',
    number: 'Experiment 1',
    title: 'Make Earth heavier',
    objective: 'Objective: See how a super-massive Earth pulls on neighboring planets.',
    instructions: 'Click Run to boost Earth’s mass 5,000× (to ~1.5% of the Sun’s mass) and watch Venus and Mars!',
    explanation:
      'In Newton’s law a_i = G·m_j / r², boosting Earth’s mass barely changes the Sun’s pull on Earth, yet dramatically increases Earth’s pull on nearby planets!',
    actionLabel: 'Make Earth 5,000× Heavier',
  },
  {
    id: 'mars-closer',
    number: 'Experiment 2',
    title: 'Move Mars closer to the Sun',
    objective: 'Objective: Discover how distance changes a planet’s orbit path and speed.',
    instructions: 'Click Run to place Mars at 0.70 AU from the Sun while keeping its slower outer speed.',
    explanation:
      'Because Mars starts closer to the Sun with a slower speed than needed for a circle there, solar gravity pulls it into a tighter elliptical path!',
    actionLabel: 'Move Mars to 0.70 AU',
  },
  {
    id: 'earth-speed',
    number: 'Experiment 3',
    title: "Change Earth's speed",
    objective: 'Objective: Compare circular, elliptical, and escape trajectories.',
    instructions: 'Try slowing Earth down (0.75×) or speeding it up (1.45×) to test when it escapes the Sun!',
    explanation:
      'At circular speed gravity balances motion. Slower speed creates an inward oval; 1.45× speed beats solar escape speed (√2 × v_circ)!',
    actionLabel: 'Boost Earth Speed (1.35×)',
    altActionLabel: 'Try Escape (1.45×)',
  },
  {
    id: 'remove-jupiter',
    number: 'Experiment 4',
    title: 'Remove Jupiter',
    objective: 'Objective: Compare our Solar System with and without giant Jupiter.',
    instructions: 'Save a snapshot below, then remove Jupiter and compare orbital paths over time.',
    explanation:
      'Jupiter is the heaviest planet. Removing it removes its tiny gravitational nudges on Mars, Saturn, and asteroids—though the Sun still dominates!',
    actionLabel: 'Remove Jupiter',
  },
  {
    id: 'create-custom',
    number: 'Experiment 5',
    title: 'Create a new planet',
    objective: 'Objective: Design a custom world and watch it interact with real planets.',
    instructions: 'Click Create / Add Planet to choose mass, position, and velocity, then watch the N-body solver react.',
    explanation:
      'Your custom planet obeys the exact same Newton N-body equation as all 8 built-in planets—try giving it high mass near Earth or Mars!',
    actionLabel: 'Open Planet Creator',
  },
];

export default function ExperimentChallenges({
  activeExperimentId,
  onRunExperiment,
  onResetSimulation,
}) {
  return (
    <section
      className="challenges-section"
      aria-labelledby="challenges-heading"
    >
      <div className="challenges-header">
        <div>
          <div className="challenges-eyebrow">
            <FlaskConical size={14} aria-hidden="true" />
            <span>Interactive Lab Quests</span>
          </div>
          <h2 id="challenges-heading" className="challenges-title">
            Try These Space Experiments
          </h2>
        </div>

        <p className="challenges-disclaimer">
          Educational demonstrations use simplified 2D Newtonian gravity and exaggerated changes so effects are easy to see (not exact real-world long-term predictions).
        </p>
      </div>

      <div className="challenges-grid">
        {EXPERIMENTS.map((exp) => {
          const isActive = activeExperimentId === exp.id;
          return (
            <article
              key={exp.id}
              className={`challenge-card ${isActive ? 'is-active' : ''}`}
            >
              <div>
                <span className="challenge-num">{exp.number}</span>
                <h3 className="challenge-title">{exp.title}</h3>
                <p className="challenge-obj">{exp.objective}</p>
                <p className="challenge-steps">{exp.instructions}</p>
                <div className="challenge-result-note">{exp.explanation}</div>
              </div>

              <div className="challenge-actions">
                <button
                  type="button"
                  className="btn-challenge-run"
                  onClick={() => onRunExperiment(exp.id)}
                >
                  <Play size={13} aria-hidden="true" />
                  <span>{exp.actionLabel}</span>
                </button>

                {exp.altActionLabel && (
                  <button
                    type="button"
                    className="btn-challenge-run"
                    onClick={() => onRunExperiment(`${exp.id}-escape`)}
                  >
                    <Play size={13} aria-hidden="true" />
                    <span>{exp.altActionLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="btn-challenge-reset"
                  onClick={onResetSimulation}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

