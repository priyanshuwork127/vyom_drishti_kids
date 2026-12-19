export const DEMO_CONTENT_NOTICE =
  'Demonstration Content: Sample space updates and learning modules for frontend preview.';

export const SPACE_UPDATE_CATEGORIES = [
  'All',
  'Space Discoveries',
  'Exoplanets',
  'Missions',
  'Satellites',
  'Telescopes',
  'Astronauts',
  'Universe Facts',
];

export const LEARNING_CATEGORIES = [
  {
    id: 'Planet School',
    title: 'Planet School',
    description: 'Explore our Sun, all 8 planets, gravity, mass vs. weight, and planetary orbits.',
    accent: 'amber',
    topics: [
      'Introduction to the Solar System',
      'Our Sun',
      'Mercury to Neptune',
      'Gravity, Mass & Weight',
      'Rotation, Revolution & Orbits',
    ],
  },
  {
    id: 'Satellite School',
    title: 'Satellite School',
    description: 'Learn how natural and artificial satellites orbit Earth and help us every day.',
    accent: 'cyan',
    topics: [
      'What is a satellite?',
      'Natural & artificial satellites',
      'Communication & GPS satellites',
      'Weather & Earth observation',
    ],
  },
  {
    id: 'Rocket School',
    title: 'Rocket School',
    description: 'Discover thrust, gravity, rocket engines, fuel, stages, and how launches work.',
    accent: 'coral',
    topics: [
      'What is a rocket?',
      'Thrust vs. gravity',
      'Engines, fuel & stages',
      'Launching a rocket',
    ],
  },
  {
    id: 'Universe Explorer',
    title: 'Universe Explorer',
    description: 'Journey beyond our solar system to stars, galaxies, nebulae, and black holes.',
    accent: 'purple',
    topics: [
      'Stars & The Sun',
      'Galaxies & Nebulae',
      'Black holes',
      'Space telescopes & Observable universe',
    ],
  },
];

export const INITIAL_SPACE_UPDATES = [
  {
    id: 'upd-jwst-exoplanet',
    title: 'Space Telescopes Spot Water Clouds on a Distant Exoplanet',
    shortDescription:
      'Astronomers using infrared space telescopes studied light passing through a faraway planet’s sky to detect water vapor.',
    coverImage: '',
    coverTheme: 'cyan',
    category: 'Exoplanets',
    author: 'Dr. Meera Nair (Demo)',
    publicationDate: '2026-12-10',
    tags: ['Exoplanets', 'Telescopes', 'Water'],
    status: 'published',
    blocks: [
      {
        heading: 'Looking Through Alien Skies',
        paragraphs: [
          'When a distant planet passes in front of its star, a tiny bit of starlight shines right through the planet’s atmosphere. Special space telescopes split that light into a rainbow spectrum.',
          'Each gas in the air leaves a unique barcode in the light! By reading that barcode, scientists spotted signs of water vapor and fluffy clouds.',
        ],
      },
      {
        heading: 'Why This Matters for Explorers',
        paragraphs: [
          'Finding water vapor helps scientists learn which worlds around other stars might have weather, clouds, or oceans.',
        ],
      },
    ],
    importantFacts: [
      'Exoplanets are planets that orbit stars outside our own Solar System.',
      'Infrared telescopes can see heat and light invisible to human eyes.',
      'Light spectra act like cosmic fingerprints for gases.',
    ],
    relatedIds: ['upd-isro-lunar', 'upd-saturn-moons'],
  },
  {
    id: 'upd-isro-lunar',
    title: 'Robotic Moon Rovers Map Icy Craters Near the Lunar South Pole',
    shortDescription:
      'Lunar exploration missions from NASA and ISRO focus on shadowy craters where ancient water ice may be preserved.',
    coverImage: '',
    coverTheme: 'amber',
    category: 'Missions',
    author: 'Space Academy Team (Demo)',
    publicationDate: '2026-12-06',
    tags: ['Moon', 'ISRO', 'NASA', 'Rovers'],
    status: 'published',
    blocks: [
      {
        heading: 'Why Visit the Moon’s South Pole?',
        paragraphs: [
          'Deep craters near the lunar south pole never get direct sunlight. Because they stay super cold, scientists think frozen water ice can survive inside them.',
          'Future astronauts could melt lunar ice for drinking water or split it into oxygen for breathing and rocket fuel!',
        ],
      },
    ],
    importantFacts: [
      'The Moon has no thick air to trap heat, so shadows stay freezing cold.',
      'Robotic rovers carry cameras and sensors to study lunar soil.',
    ],
    relatedIds: ['upd-jwst-exoplanet', 'upd-iss-gardens'],
  },
  {
    id: 'upd-iss-gardens',
    title: 'Astronauts Harvest Fresh Space Lettuce Aboard the Space Station',
    shortDescription:
      'Growing plants in microgravity teaches astronauts how to pack healthy food for long trips to the Moon and Mars.',
    coverImage: '',
    coverTheme: 'mint',
    category: 'Astronauts',
    author: 'Commander Kabir (Demo)',
    publicationDate: '2026-11-28',
    tags: ['ISS', 'Astronauts', 'Plants'],
    status: 'published',
    blocks: [
      {
        heading: 'Farming Without Downward Gravity',
        paragraphs: [
          'On Earth, roots grow down and stems grow up. In orbit, water floats into round bubbles, so astronauts use special sponges and red-and-blue LED lights to guide plants.',
        ],
      },
    ],
    importantFacts: [
      'Plants use light to make food through photosynthesis—even in space!',
      'Red and blue LEDs save energy inside space greenhouses.',
    ],
    relatedIds: ['upd-isro-lunar'],
  },
  {
    id: 'upd-saturn-moons',
    title: 'Draft: Exploring Saturn’s Icy Ocean Moon Enceladus',
    shortDescription:
      'Draft preview article about geysers spraying ice crystals from beneath Saturn’s bright moon.',
    coverImage: '',
    coverTheme: 'purple',
    category: 'Space Discoveries',
    author: 'Admin Draft',
    publicationDate: '2026-12-15',
    tags: ['Saturn', 'Moons'],
    status: 'draft',
    blocks: [
      {
        heading: 'Hidden Ocean Under Ice',
        paragraphs: [
          'This draft article is not published yet and should only be visible in Admin preview.',
        ],
      },
    ],
    importantFacts: ['Draft articles stay hidden from the Kid Dashboard until published.'],
    relatedIds: [],
  },
];

export const INITIAL_LEARNING_MODULES = [
  {
    id: 'mod-planet-basics',
    category: 'Planet School',
    title: 'Tour of Our Solar System',
    description:
      'Meet our Sun and all 8 planets—from speedy Mercury to windy Neptune—plus learn how gravity keeps them in orbit.',
    coverTheme: 'amber',
    coverImage: '',
    difficultyLevel: 'Beginner (6-8)',
    estimatedDuration: '25 mins',
    learningObjectives: [
      'Name the 8 planets in order from the Sun',
      'Compare rocky inner planets with giant outer planets',
      'Explain the difference between mass and weight',
    ],
    status: 'published',
    updatedAt: '2026-12-11',
    lessons: [
      {
        id: 'les-solar-intro',
        order: 1,
        title: 'Introduction to the Solar System & Our Sun',
        durationMinutes: 6,
        status: 'published',
        introduction:
          'Welcome to our cosmic neighborhood! Everything in our Solar System travels around one giant star: the Sun.',
        sections: [
          {
            heading: 'The Sun at the Center',
            paragraphs: [
              'The Sun holds over 99% of all the mass in our Solar System. Its huge gravity pulls on Earth and every other planet like an invisible cosmic tether.',
              'The four inner planets—Mercury, Venus, Earth, and Mars—are rocky worlds. Beyond Mars lie the giant planets: Jupiter, Saturn, Uranus, and Neptune.',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'Our Sun is a medium-sized star that gives Earth light and warmth.',
          'Inner planets are made mostly of rock and metal; outer planets are gas and ice giants.',
        ],
        scientificTerms: [
          { term: 'Star', meaning: 'A giant glowing ball of hot gas that makes its own light.' },
          { term: 'Orbit', meaning: 'The curved path a planet or moon follows around another object.' },
        ],
        learningObjectives: ['Identify the Sun as our Solar System’s star'],
      },
      {
        id: 'les-rocky-worlds',
        order: 2,
        title: 'Rocky Worlds: Mercury, Venus, Earth & Mars',
        durationMinutes: 7,
        status: 'published',
        introduction:
          'Let’s visit the four solid rocky planets closest to the Sun!',
        sections: [
          {
            heading: 'Four Very Different Neighbors',
            paragraphs: [
              'Mercury is the smallest and fastest planet, looping around the Sun in just 88 Earth days. Venus has thick clouds that trap heat, making it the hottest planet.',
              'Earth has liquid water oceans and breathable air, while dusty Mars shines rusty red and hosts the tallest volcano in the Solar System.',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'Venus spins backward compared to most other planets.',
          'Mars looks red because of iron-rich dust on its rocks.',
        ],
        scientificTerms: [
          { term: 'Atmosphere', meaning: 'The blanket of gases surrounding a planet.' },
        ],
        learningObjectives: ['Describe one special feature of Mercury, Venus, Earth, and Mars'],
      },
      {
        id: 'les-gravity-weight',
        order: 3,
        title: 'Gravity, Mass, Weight & Planetary Orbits',
        durationMinutes: 8,
        status: 'published',
        introduction:
          'Why do you weigh less on Mars than on Earth even though your body is the exact same size?',
        sections: [
          {
            heading: 'Mass vs. Weight',
            paragraphs: [
              'Mass is how much matter your body is made of—measured in kilograms (kg). Your mass stays the same everywhere in the universe!',
              'Weight is the pull of gravity on your mass—measured in Newtons (N). Planets with stronger gravity pull harder, while planets also spin (rotation) and travel around the Sun (revolution).',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'Rotation is a planet spinning like a top; revolution is its trip around the Sun.',
          'Jupiter is so massive that its surface gravity is more than twice Earth’s!',
        ],
        scientificTerms: [
          { term: 'Mass', meaning: 'The amount of matter in an object (stays constant anywhere).' },
          { term: 'Weight', meaning: 'The gravitational force pulling on an object’s mass.' },
          { term: 'Gravity', meaning: 'An invisible pulling force between objects with mass.' },
        ],
        learningObjectives: ['Distinguish mass from weight and rotation from revolution'],
      },
    ],
  },
  {
    id: 'mod-satellite-school',
    category: 'Satellite School',
    title: 'How Satellites Help Earth',
    description:
      'Learn what satellites are, how they stay in orbit, and how weather, GPS, and communication satellites work.',
    coverTheme: 'cyan',
    coverImage: '',
    difficultyLevel: 'Explorer (9-11)',
    estimatedDuration: '18 mins',
    learningObjectives: [
      'Tell the difference between natural and artificial satellites',
      'Explain how GPS, weather, and communication satellites help people',
    ],
    status: 'published',
    updatedAt: '2026-12-09',
    lessons: [
      {
        id: 'les-what-is-sat',
        order: 1,
        title: 'What Is a Satellite? Natural vs. Artificial',
        durationMinutes: 6,
        status: 'published',
        introduction:
          'A satellite is anything that orbits around a larger object in space!',
        sections: [
          {
            heading: 'Moons and Space Machines',
            paragraphs: [
              'The Moon is Earth’s natural satellite. Human-made machines launched on rockets—like the International Space Station and weather satellites—are called artificial satellites.',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'Earth has one large natural satellite (the Moon) and thousands of artificial satellites.',
        ],
        scientificTerms: [
          { term: 'Artificial Satellite', meaning: 'A human-built spacecraft orbiting a planet or moon.' },
        ],
        learningObjectives: ['Compare natural moons with human-made satellites'],
      },
      {
        id: 'les-gps-weather',
        order: 2,
        title: 'Weather, GPS & Communication Satellites',
        durationMinutes: 7,
        status: 'published',
        introduction:
          'Every time a weather map shows swirling clouds or a phone shows your location, satellites are helping!',
        sections: [
          {
            heading: 'Different Orbits for Different Jobs',
            paragraphs: [
              'Weather satellites watch storms and ocean temperatures. Navigation (GPS) satellites send exact timing signals so ships, planes, and cars know where they are.',
              'Communication satellites sit high above the equator to beam internet, TV, and phone calls across continents.',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'Geostationary communication satellites orbit at ~35,786 km altitude.',
        ],
        scientificTerms: [
          { term: 'GPS', meaning: 'Global Positioning System—satellites that help pinpoint locations on Earth.' },
        ],
        learningObjectives: ['Match satellite types to their everyday jobs'],
      },
    ],
  },
  {
    id: 'mod-rocket-school',
    category: 'Rocket School',
    title: 'Rockets & How They Fly to Space',
    description:
      'Discover how rocket engines push against gravity, why rockets use stages, and what fuel powers a launch.',
    coverTheme: 'coral',
    coverImage: '',
    difficultyLevel: 'Explorer (9-11)',
    estimatedDuration: '16 mins',
    learningObjectives: [
      'Understand how thrust overcomes gravity at liftoff',
      'Explain why multi-stage rockets drop empty tanks',
    ],
    status: 'published',
    updatedAt: '2026-12-08',
    lessons: [
      {
        id: 'les-rocket-thrust',
        order: 1,
        title: 'Thrust, Fuel & Rocket Stages',
        durationMinutes: 8,
        status: 'published',
        introduction:
          'Rockets carry both fuel and oxygen so their engines can fire even in airless space!',
        sections: [
          {
            heading: 'Action and Reaction',
            paragraphs: [
              'When a rocket blasts hot exhaust gases downward, an equal push—called thrust—drives the rocket upward. For liftoff, thrust must be stronger than the rocket’s weight!',
              'Multi-stage rockets drop empty lower fuel tanks during flight so the upper stage becomes lighter and easier to accelerate into orbit.',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'Thrust-to-Weight Ratio (TWR) must be above 1.0 to lift off from Earth.',
        ],
        scientificTerms: [
          { term: 'Thrust', meaning: 'The forward/upward push produced by a rocket engine.' },
          { term: 'Stage', meaning: 'A separable section of a rocket with its own fuel tank and engines.' },
        ],
        learningObjectives: ['Explain thrust and multi-stage separation'],
      },
    ],
  },
  {
    id: 'mod-universe-explorer',
    category: 'Universe Explorer',
    title: 'Stars, Galaxies, Nebulae & Black Holes',
    description:
      'Travel far beyond our Solar System to see glowing star nurseries, spiral galaxies, and mysterious black holes.',
    coverTheme: 'purple',
    coverImage: '',
    difficultyLevel: 'Cadet (12+)',
    estimatedDuration: '20 mins',
    learningObjectives: [
      'Understand what nebulae and galaxies are made of',
      'Learn how space telescopes reveal the observable universe',
    ],
    status: 'published',
    updatedAt: '2026-12-07',
    lessons: [
      {
        id: 'les-galaxies-nebulae',
        order: 1,
        title: 'Stars, Nebulae & Spiral Galaxies',
        durationMinutes: 8,
        status: 'published',
        introduction:
          'Our Solar System lives inside a giant swirling pinwheel of billions of stars called the Milky Way Galaxy.',
        sections: [
          {
            heading: 'Cosmic Star Nurseries',
            paragraphs: [
              'Nebulae are huge colorful clouds of gas and dust in space where brand-new stars are born. Billions of stars grouped together by gravity form galaxies.',
              'Space telescopes orbiting above Earth’s blurry atmosphere capture crisp pictures of galaxies billions of light-years away!',
            ],
          },
        ],
        imageUrl: '',
        videoUrl: '',
        importantFacts: [
          'The Milky Way contains over 100 billion stars.',
          'Black holes are regions where gravity is so strong that not even light can escape.',
        ],
        scientificTerms: [
          { term: 'Nebula', meaning: 'A giant cloud of gas and dust in space where stars form.' },
          { term: 'Galaxy', meaning: 'A massive system of billions of stars, gas, and dust held by gravity.' },
        ],
        learningObjectives: ['Define nebula, galaxy, and black hole'],
      },
    ],
  },
];

