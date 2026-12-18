export const EXPERIMENT_DEMO_NOTICE =
  'Demonstration Data Mode: Experiments, observations, and catalog edits live in React state for this frontend preview.';

export const EXPERIMENT_CATEGORIES = [
  {
    id: 'planet-experiments',
    title: 'Planet Experiments',
    shortName: 'Planets',
    description:
      'Change planet mass, size, and orbital speed—or build your own world and test its gravity!',
    accent: 'amber',
    illustration: 'planet',
  },
  {
    id: 'satellite-experiments',
    title: 'Satellite Experiments',
    shortName: 'Satellites',
    description:
      'Raise or lower satellite altitudes and design orbits around Earth to see how speed and period change.',
    accent: 'blue',
    illustration: 'satellite',
  },
  {
    id: 'rocket-experiments',
    title: 'Rocket Experiments',
    shortName: 'Rockets',
    description:
      'Test rocket fuel, payload mass, and multi-stage separation during liftoff toward space.',
    accent: 'emerald',
    illustration: 'rocket',
  },
  {
    id: 'solar-system-experiments',
    title: 'Solar System Experiments',
    shortName: 'Solar System',
    description:
      'Tweak real planets in our live N-body Solar System Playground and watch gravity reshape orbits.',
    accent: 'purple',
    illustration: 'solar',
  },
];

export const EXPERIMENT_DIFFICULTIES = ['Beginner', 'Explorer', 'Scientist'];

export const WORKSPACE_TYPES = [
  { id: 'planet-gravity', label: 'Planet: Change Planet Gravity' },
  { id: 'planet-orbit', label: 'Planet: Change Orbital Speed' },
  { id: 'planet-build', label: 'Planet: Build Your Own Planet' },
  { id: 'satellite-altitude', label: 'Satellite: Change Satellite Altitude' },
  { id: 'satellite-design', label: 'Satellite: Design a Satellite Orbit' },
  { id: 'rocket-launch', label: 'Rocket: Fuel and Rocket Launch' },
  { id: 'rocket-stages', label: 'Rocket: Rocket Stages' },
  { id: 'solar-system', label: 'Solar System: Gravity Playground' },
];

export const INITIAL_EXPERIMENTS = [
  {
    id: 'exp-planet-gravity',
    title: 'Change Planet Gravity',
    categoryId: 'planet-experiments',
    workspaceType: 'planet-gravity',
    shortDescription:
      'Make a planet heavier or bigger and see how much an astronaut or object weighs on its surface!',
    objective:
      'Discover how a planet’s mass and radius control its surface gravity (g = GM / R²).',
    instructions: [
      'Pick a starting planet such as Earth, Mars, or Jupiter.',
      'Slide Planet Mass up or down to see how more mass pulls harder.',
      'Slide Planet Radius to see why a wider planet spreads gravity out.',
      'Change Object Mass to compare mass (kg) with weight force (N).',
    ],
    difficulty: 'Beginner',
    estimatedDuration: '6 min',
    featured: true,
    popularScore: 98,
    createdAt: '2026-12-01',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-planet-orbit-speed',
    title: 'Change Orbital Speed',
    categoryId: 'planet-experiments',
    workspaceType: 'planet-orbit',
    shortDescription:
      'Speed up or slow down a planet around the Sun to watch circular, elliptical, or escape paths!',
    objective:
      'See how a planet’s sideways speed decides whether its orbit stays circular, stretches into an ellipse, or escapes.',
    instructions: [
      'Choose a planet and press Play to watch its normal circular orbit.',
      'Lower Orbital Speed and watch the planet dip closer toward the Sun.',
      'Raise Orbital Speed until the orbit stretches wide or escapes into deep space.',
      'Press Reset anytime to compare with the original orbit.',
    ],
    difficulty: 'Explorer',
    estimatedDuration: '8 min',
    featured: true,
    popularScore: 94,
    createdAt: '2026-12-03',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-planet-build',
    title: 'Build Your Own Planet',
    categoryId: 'planet-experiments',
    workspaceType: 'planet-build',
    shortDescription:
      'Design a custom planet with your own name, color, mass, radius, and orbital speed!',
    objective:
      'Combine mass, radius, and orbital speed to invent a balanced world and inspect its gravity and orbit.',
    instructions: [
      'Give your new world a name and pick its cosmic color.',
      'Adjust mass and radius to check if a 60 kg astronaut feels lighter or heavier.',
      'Tune distance from the Sun and initial speed to test if your planet stays in a bound orbit.',
    ],
    difficulty: 'Beginner',
    estimatedDuration: '8 min',
    featured: false,
    popularScore: 91,
    createdAt: '2026-12-05',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-satellite-altitude',
    title: 'Change Satellite Altitude',
    categoryId: 'satellite-experiments',
    workspaceType: 'satellite-altitude',
    shortDescription:
      'Move a satellite from low Earth orbit out to high orbit and watch its speed and orbit time change.',
    objective:
      'Understand why satellites closer to Earth travel faster and finish orbits in fewer minutes.',
    instructions: [
      'Pick a satellite preset like ISS or Weather Satellite.',
      'Drag the Altitude slider from 300 km up toward 35,786 km.',
      'Press Play and observe how orbital speed drops and orbital period grows longer.',
    ],
    difficulty: 'Beginner',
    estimatedDuration: '6 min',
    featured: true,
    popularScore: 89,
    createdAt: '2026-12-07',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-satellite-design',
    title: 'Design a Satellite Orbit',
    categoryId: 'satellite-experiments',
    workspaceType: 'satellite-design',
    shortDescription:
      'Customize altitude, orbit tilt, and orbital shape to test communication, weather, and GPS paths!',
    objective:
      'Explore how altitude and orbit angle shape a satellite’s path around Earth.',
    instructions: [
      'Adjust orbital altitude and orbit tilt angle.',
      'Test a slight elliptical stretch to watch simulated altitude vary around the orbit.',
      'Compare low Earth orbit speed with high geostationary orbit speed.',
    ],
    difficulty: 'Explorer',
    estimatedDuration: '7 min',
    featured: false,
    popularScore: 82,
    createdAt: '2026-12-09',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-rocket-launch',
    title: 'Fuel and Rocket Launch',
    categoryId: 'rocket-experiments',
    workspaceType: 'rocket-launch',
    shortDescription:
      'Load rocket fuel, adjust payload mass, and launch to see how thrust-to-weight ratio powers liftoff!',
    objective:
      'Test how fuel mass, payload weight, and engine thrust determine whether a rocket climbs to 100 km.',
    instructions: [
      'Choose a rocket preset or adjust fuel capacity and payload mass.',
      'Check the Thrust-to-Weight Ratio (TWR) before launch.',
      'Press Launch and watch live altitude, speed, and remaining fuel change.',
    ],
    difficulty: 'Beginner',
    estimatedDuration: '8 min',
    featured: true,
    popularScore: 96,
    createdAt: '2026-12-11',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-rocket-stages',
    title: 'Rocket Stages',
    categoryId: 'rocket-experiments',
    workspaceType: 'rocket-stages',
    shortDescription:
      'Compare 1-stage, 2-stage, and 3-stage rockets to learn why shedding empty tanks helps rockets climb!',
    objective:
      'Observe stage separation in action and see why dropping empty lower stages saves mass.',
    instructions: [
      'Run a launch with 1 stage and record the maximum altitude reached.',
      'Switch to 2 or 3 stages with the same fuel and payload.',
      'Watch the stage separation notice and compare final altitude and speed.',
    ],
    difficulty: 'Explorer',
    estimatedDuration: '8 min',
    featured: false,
    popularScore: 87,
    createdAt: '2026-12-13',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-solar-playground',
    title: 'Solar System Gravity Playground',
    categoryId: 'solar-system-experiments',
    workspaceType: 'solar-system',
    shortDescription:
      'Select any planet in our Solar System, edit its mass or speed, and watch real N-body gravity!',
    objective:
      'Explore how every body in the Solar System pulls on every other body using Newton’s law of gravity.',
    instructions: [
      'Click any planet on the Solar System canvas to inspect its mass, speed, and distance.',
      'Try one of the built-in Space Challenges or edit a planet’s velocity.',
      'Use Save Snapshot and Compare to see how your changes reshaped the Solar System.',
    ],
    difficulty: 'Scientist',
    estimatedDuration: '12 min',
    featured: true,
    popularScore: 95,
    createdAt: '2026-12-15',
    status: 'published',
    coverImageUrl: '',
  },
  {
    id: 'exp-draft-lagrange',
    title: 'Lagrange Balance Points (Preview)',
    categoryId: 'satellite-experiments',
    workspaceType: 'satellite-altitude',
    shortDescription:
      'Upcoming experiment exploring special parking spots where Earth and Sun gravity balance.',
    objective:
      'Draft experiment prepared by Space Academy admins before publishing to kids.',
    instructions: [
      'This draft is only visible inside Admin Experiment Management until published.',
    ],
    difficulty: 'Scientist',
    estimatedDuration: '10 min',
    featured: false,
    popularScore: 40,
    createdAt: '2026-12-17',
    status: 'draft',
    coverImageUrl: '',
  },
];

export const EXPERIMENT_ACHIEVEMENTS = [
  {
    id: 'ach-first-test',
    title: 'First Lab Test',
    description: 'Start your very first space experiment.',
    requirementType: 'started',
    threshold: 1,
  },
  {
    id: 'ach-scientist-notes',
    title: 'Space Note-Taker',
    description: 'Record at least 2 personal discoveries in your Observation Panel.',
    requirementType: 'observations',
    threshold: 2,
  },
  {
    id: 'ach-triple-complete',
    title: 'Lab Explorer',
    description: 'Complete 3 different space experiments.',
    requirementType: 'completed',
    threshold: 3,
  },
  {
    id: 'ach-all-categories',
    title: 'Master Space Scientist',
    description: 'Complete experiments in all 4 categories (Planets, Satellites, Rockets, Solar System).',
    requirementType: 'categories',
    threshold: 4,
  },
];

