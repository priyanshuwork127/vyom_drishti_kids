import { INITIAL_LEARNING_MODULES, INITIAL_SPACE_UPDATES } from '../data/learnDemoData.js';
import { INITIAL_EXPERIMENTS } from '../data/experimentsDemoData.js';
import { PLANETS_DATA } from '../data/planetsData.js';
import { SATELLITES_DATA } from '../data/satellitesData.js';
import {
  ROCKET_BODY_TYPES,
  ROCKET_COLORS,
  ROCKET_ENGINE_TYPES,
  ROCKET_FUEL_TYPES,
  ROCKET_PRESETS,
} from '../data/rocketsData.js';

const DEMO_ADMIN_USER = {
  id: 'demo-admin-1',
  name: 'Mission Control Admin (Demo)',
  email: 'admin@vyomdrishti.edu',
  role: 'admin',
  avatar: 'commander',
  ageGroup: 'other',
  isActive: true,
};

const DEMO_KID_USER = {
  id: 'demo-kid-1',
  name: 'Aarav (Demo Explorer)',
  email: 'aarav@vyomdrishti.edu',
  role: 'kid',
  avatar: 'astronaut-blue',
  ageGroup: '9-11',
  isActive: true,
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function demoCatalogItem(kind, item) {
  const slug = String(item.id || item.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return {
    _id: `demo-catalog-${kind}-${slug}`,
    kind,
    slug,
    name: item.name || item.label,
    description: item.description || item.tagline || '',
    configuration: clone(item),
    isActive: true,
  };
}

const demoState = {
  spaceUpdates: clone(INITIAL_SPACE_UPDATES),
  learningModules: clone(INITIAL_LEARNING_MODULES),
  experimentDefinitions: clone(INITIAL_EXPERIMENTS),
  spaceCatalog: {
    planet: PLANETS_DATA.map((item) => demoCatalogItem('planet', item)),
    satellite: SATELLITES_DATA.map((item) => demoCatalogItem('satellite', item)),
    'rocket-body': ROCKET_BODY_TYPES.map((item) => demoCatalogItem('rocket-body', item)),
    'rocket-engine': ROCKET_ENGINE_TYPES.map((item) => demoCatalogItem('rocket-engine', item)),
    'rocket-fuel': ROCKET_FUEL_TYPES.map((item) => demoCatalogItem('rocket-fuel', item)),
    'rocket-preset': ROCKET_PRESETS.map((item) => demoCatalogItem('rocket-preset', item)),
    'rocket-color': ROCKET_COLORS.map((item) => demoCatalogItem('rocket-color', item)),
  },
  users: [
    {
      _id: 'demo-kid-1',
      name: 'Aarav (Demo Explorer)',
      email: 'aarav@vyomdrishti.edu',
      ageGroup: '9-11',
      isActive: true,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      _id: 'demo-kid-2',
      name: 'Maya',
      email: 'maya@vyomdrishti.edu',
      ageGroup: '6-8',
      isActive: true,
      createdAt: '2026-12-08T12:00:00.000Z',
    },
    {
      _id: 'demo-kid-3',
      name: 'Rohan',
      email: 'rohan@vyomdrishti.edu',
      ageGroup: '12-14',
      isActive: false,
      createdAt: '2026-11-18T09:30:00.000Z',
    },
  ],
  content: [
    {
      _id: 'demo-content-1',
      title: 'Why Does Mars Look Rusty Red?',
      description:
        'Mars is covered in iron oxide—the same kind of rust you see on old bicycles! Giant dust storms sweep across the Red Planet.',
      category: 'Planets',
      difficultyLevel: 'Beginner (6-8)',
      factHighlight: 'Olympus Mons on Mars is nearly three times taller than Mount Everest!',
      isPublished: true,
      createdAt: '2026-12-05T10:00:00.000Z',
    },
    {
      _id: 'demo-content-2',
      title: 'How Do Satellites Stay Up in Space?',
      description:
        'Satellites move sideways so fast (about 28,000 km/h for the ISS) that Earth curves away underneath them as they fall!',
      category: 'Satellites',
      difficultyLevel: 'Explorer (9-11)',
      factHighlight: 'Astronauts on the ISS see 16 sunrises and 16 sunsets every single day!',
      isPublished: true,
      createdAt: '2026-12-06T10:00:00.000Z',
    },
  ],
  feedback: [
    {
      _id: 'demo-fb-1',
      userId: { _id: 'demo-kid-1', name: 'Aarav (Demo Explorer)' },
      category: 'New planet or space topic',
      title: 'Add Pluto & Dwarf Planets',
      message: 'Can we explore Pluto and Ceres in Planet Lab too?',
      status: 'planned',
      adminResponse: 'Great idea! Dwarf planets are on our upcoming roadmap.',
      createdAt: '2026-12-10T11:00:00.000Z',
    },
    {
      _id: 'demo-fb-2',
      userId: { _id: 'demo-kid-2', name: 'Maya' },
      category: 'New experiment',
      title: 'Moon Jump Gravity Game',
      message: 'I want to see how high I can jump on Jupiter vs the Moon!',
      status: 'pending',
      adminResponse: '',
      createdAt: '2026-12-12T14:20:00.000Z',
    },
  ],
  experiments: [
    {
      _id: 'demo-exp-1',
      userId: { _id: DEMO_KID_USER.id, name: DEMO_KID_USER.name },
      labName: 'Planet Lab',
      activityTitle: 'Earth Gravity & Orbit Test',
      status: 'completed',
      createdAt: '2026-12-15T10:15:00.000Z',
    },
    {
      _id: 'demo-exp-2',
      userId: { name: 'Maya' },
      labName: 'Rocket Builder',
      activityTitle: '2-Stage Kerolox Launch Check',
      createdAt: '2026-12-16T15:40:00.000Z',
    },
    {
      _id: 'demo-exp-3',
      userId: { _id: DEMO_KID_USER.id, name: DEMO_KID_USER.name },
      labName: 'Solar System Playground',
      activityTitle: 'Make Earth 5000x Heavier',
      status: 'completed',
      createdAt: '2026-12-17T09:10:00.000Z',
    },
  ],
  missions: [
    {
      _id: 'demo-mission-1',
      title: 'Solar System Road Trip',
      description: 'Explore Mercury, Earth, and Mars in Planet Lab to see how gravity changes.',
      labName: 'Planet Lab',
      totalSteps: 3,
      completedSteps: 2,
      isCompleted: false,
    },
    {
      _id: 'demo-mission-2',
      title: 'Build a Launch-Ready Rocket',
      description: 'Use Rocket Builder to reach TWR ≥ 1.15 with a safe payload.',
      labName: 'Rocket Builder',
      totalSteps: 2,
      completedSteps: 2,
      isCompleted: true,
    },
  ],
  badges: [
    { _id: 'demo-badge-1', title: 'Planet Explorer', earned: true },
    { _id: 'demo-badge-2', title: 'Rocket Engineer', earned: true },
    { _id: 'demo-badge-3', title: 'Satellite Tracker', earned: false },
  ],
};

export function getDemoUserForToken(token) {
  if (token === 'demo-token-admin') return DEMO_ADMIN_USER;
  if (token === 'demo-token-kid') return DEMO_KID_USER;
  return null;
}

export async function handleDemoApiRequest(path, options = {}, token) {
  const method = (options.method || 'GET').toUpperCase();
  const body =
    options.body && typeof options.body === 'string'
      ? JSON.parse(options.body)
      : {};

  if (path === '/api/auth/me') {
    return { user: getDemoUserForToken(token) };
  }
  if (path.startsWith('/api/catalog/') && method === 'GET') {
    const kind = path.split('/').pop();
    return { items: (demoState.spaceCatalog[kind] || []).filter((item) => item.isActive) };
  }

  // Kid Demo Endpoints
  if (path === '/api/kid/dashboard') {
    return {
      profile: { name: DEMO_KID_USER.name, avatar: DEMO_KID_USER.avatar },
      stats: {
        totalExperiments: demoState.experiments.filter((item) => item.userId?._id === DEMO_KID_USER.id && item.status === 'completed').length,
        earnedBadgesCount: demoState.badges.filter((b) => b.earned).length,
        completedMissionsCount: demoState.missions.filter((m) => m.isCompleted).length,
        activeMissionsCount: demoState.missions.filter((m) => m.isStarted && !m.isCompleted).length,
      },
      missions: demoState.missions,
      latestDiscoveries: demoState.content.filter((c) => c.isPublished),
    };
  }
  if (path === '/api/kid/content') {
    return { items: demoState.content.filter((c) => c.isPublished) };
  }
  if (path === '/api/kid/badges') {
    return { items: demoState.badges };
  }
  if (path === '/api/kid/experiment-definitions' && method === 'GET') {
    return { items: demoState.experimentDefinitions.filter((item) => item.status === 'published').map((item) => ({ ...item, _id: item._id || item.id })) };
  }
  if (path === '/api/kid/experiments' && method === 'GET') {
    return { items: demoState.experiments.filter((item) => item.userId?._id === DEMO_KID_USER.id) };
  }
  if (path === '/api/kid/experiments' && method === 'POST') {
    const item = {
      _id: `demo-kid-experiment-${Date.now()}`,
      userId: { _id: DEMO_KID_USER.id, name: DEMO_KID_USER.name },
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    demoState.experiments.unshift(item);
    return { item };
  }
  if (path.startsWith('/api/kid/experiments/') && method === 'PATCH') {
    const id = path.split('/')[4];
    const item = demoState.experiments.find((record) => record._id === id && record.userId?._id === DEMO_KID_USER.id);
    if (!item) throw new Error('Experiment attempt not found.');
    Object.assign(item, body, { updatedAt: new Date().toISOString() });
    return { item };
  }
  if (path.startsWith('/api/kid/experiments/') && method === 'DELETE') {
    const id = path.split('/')[4];
    const index = demoState.experiments.findIndex((record) => record._id === id && record.userId?._id === DEMO_KID_USER.id && record.labName === 'Rocket Builder' && record.status === 'saved');
    if (index < 0) throw new Error('Saved rocket configuration not found.');
    demoState.experiments.splice(index, 1);
    return { message: 'Saved rocket configuration removed.' };
  }
  if (path === '/api/kid/feedback' && method === 'GET') {
    return {
      items: demoState.feedback.filter((f) => f.userId._id === DEMO_KID_USER.id),
    };
  }
  if (path === '/api/kid/feedback' && method === 'POST') {
    const item = {
      _id: `demo-fb-${Date.now()}`,
      userId: { _id: DEMO_KID_USER.id, name: DEMO_KID_USER.name },
      category: body.category,
      title: body.title,
      message: body.message,
      status: 'pending',
      adminResponse: '',
      createdAt: new Date().toISOString(),
    };
    demoState.feedback.unshift(item);
    return { item };
  }
  if (path.startsWith('/api/kid/missions/') && path.endsWith('/start') && method === 'POST') {
    const id = path.split('/')[4];
    const mission = demoState.missions.find((item) => item._id === id);
    if (mission) mission.isStarted = true;
    return { progress: mission };
  }
  if (path.startsWith('/api/kid/missions/') && path.endsWith('/progress')) {
    const id = path.split('/')[4];
    const m = demoState.missions.find((item) => item._id === id);
    if (m) m.isStarted = true;
    if (m && m.completedSteps < m.totalSteps) {
      m.completedSteps += 1;
      m.isCompleted = m.completedSteps >= m.totalSteps;
    }
    return { progress: m };
  }

  // Demo Admin persistence is deliberately in-memory and never used by real JWT sessions.
  if (path.startsWith('/api/admin/catalog/defaults/') && method === 'POST') {
    const kind = path.split('/').pop();
    const records = demoState.spaceCatalog[kind];
    if (!records) return { imported: 0 };
    let imported = 0;
    (body.items || []).forEach((item) => {
      if (!records.some((record) => record.slug === item.slug)) {
        records.push({ _id: `demo-catalog-${kind}-${item.slug}`, kind, ...item });
        imported += 1;
      }
    });
    return { imported };
  }
  if (path.startsWith('/api/admin/catalog/')) {
    const [, , , , kind, id] = path.split('/');
    const records = demoState.spaceCatalog[kind];
    if (!records) return { items: [] };
    if (!id && method === 'GET') return { items: records };
    if (!id && method === 'POST') {
      const item = { _id: `demo-catalog-${kind}-${Date.now()}`, kind, ...body };
      records.unshift(item);
      return { item };
    }
    const index = records.findIndex((item) => item._id === id);
    if (method === 'PUT') {
      if (index < 0) return { item: null };
      records[index] = { ...records[index], ...body };
      return { item: records[index] };
    }
    if (method === 'DELETE') {
      if (index >= 0) records.splice(index, 1);
      return { message: 'Catalog record deleted.' };
    }
  }

  if (path.startsWith('/api/admin/learning/updates')) {
    const parts = path.split('/');
    const id = parts[5];
    if (path === '/api/admin/learning/updates' && method === 'GET') {
      return { items: demoState.spaceUpdates.map((item) => ({ ...item, _id: item._id || item.id })) };
    }
    if (path === '/api/admin/learning/updates' && method === 'POST') {
      const itemId = `demo-update-${Date.now()}`;
      const item = { ...body, id: itemId, _id: itemId };
      demoState.spaceUpdates.unshift(item);
      return { item };
    }
    if (id && parts[6] === 'publish' && method === 'PATCH') {
      const item = demoState.spaceUpdates.find((entry) => (entry._id || entry.id) === id);
      if (item) item.status = body.status;
      return { item };
    }
    if (id && method === 'PUT') {
      const index = demoState.spaceUpdates.findIndex((entry) => (entry._id || entry.id) === id);
      if (index < 0) return { item: null };
      demoState.spaceUpdates[index] = { ...demoState.spaceUpdates[index], ...body };
      return { item: demoState.spaceUpdates[index] };
    }
    if (id && method === 'DELETE') {
      demoState.spaceUpdates = demoState.spaceUpdates.filter((entry) => (entry._id || entry.id) !== id);
      return { message: 'Space update deleted.' };
    }
  }

  if (path.startsWith('/api/admin/learning/modules')) {
    const parts = path.split('/');
    const id = parts[5];
    const module = demoState.learningModules.find((entry) => (entry._id || entry.id) === id);
    if (path === '/api/admin/learning/modules' && method === 'GET') {
      return { items: demoState.learningModules.map((item) => ({ ...item, _id: item._id || item.id })) };
    }
    if (path === '/api/admin/learning/modules' && method === 'POST') {
      const itemId = `demo-module-${Date.now()}`;
      const item = { ...body, id: itemId, _id: itemId, lessons: body.lessons || [] };
      demoState.learningModules.unshift(item);
      return { item };
    }
    if (id && parts[6] === 'publish' && method === 'PATCH') {
      if (module) module.status = body.status;
      return { item: module };
    }
    if (id && parts[6] === 'lessons' && parts[7] === 'reorder' && method === 'PATCH') {
      if (module) {
        const order = new Map(body.lessonIds.map((lessonId, index) => [lessonId, index + 1]));
        module.lessons.forEach((lesson) => { lesson.order = order.get(lesson.id); });
      }
      return { item: module };
    }
    if (id && parts[6] === 'lessons' && method === 'POST') {
      if (!module) return { item: null };
      const lesson = { ...body, id: `demo-lesson-${Date.now()}`, order: module.lessons.length + 1 };
      module.lessons.push(lesson);
      return { item: module };
    }
    if (id && parts[6] === 'lessons' && parts[7] && method === 'PUT') {
      if (module) module.lessons = module.lessons.map((lesson) => lesson.id === parts[7] ? { ...lesson, ...body } : lesson);
      return { item: module };
    }
    if (id && parts[6] === 'lessons' && parts[7] && method === 'DELETE') {
      if (module) module.lessons = module.lessons.filter((lesson) => lesson.id !== parts[7]);
      return { item: module };
    }
    if (id && method === 'PUT') {
      if (!module) return { item: null };
      Object.assign(module, body);
      return { item: module };
    }
    if (id && method === 'DELETE') {
      demoState.learningModules = demoState.learningModules.filter((entry) => (entry._id || entry.id) !== id);
      return { message: 'Learning module deleted.' };
    }
  }

  if (path.startsWith('/api/admin/experiment-definitions')) {
    const parts = path.split('/');
    const id = parts[4];
    if (path === '/api/admin/experiment-definitions' && method === 'GET') {
      return { items: demoState.experimentDefinitions.map((item) => ({ ...item, _id: item._id || item.id })) };
    }
    if (path === '/api/admin/experiment-definitions' && method === 'POST') {
      const itemId = `demo-experiment-${Date.now()}`;
      const item = { ...body, id: itemId, _id: itemId, createdAt: new Date().toISOString() };
      demoState.experimentDefinitions.unshift(item);
      return { item };
    }
    const item = demoState.experimentDefinitions.find((entry) => (entry._id || entry.id) === id);
    if (id && parts[5] === 'publish' && method === 'PATCH') {
      if (item) item.status = body.status;
      return { item };
    }
    if (id && method === 'PUT') {
      if (!item) return { item: null };
      Object.assign(item, body);
      return { item };
    }
    if (id && method === 'DELETE') {
      demoState.experimentDefinitions = demoState.experimentDefinitions.filter((entry) => (entry._id || entry.id) !== id);
      return { message: 'Experiment deleted.' };
    }
  }

  // Admin Demo Endpoints
  if (path.startsWith('/api/admin/analytics')) {
    return {
      overview: {
        totalKids: demoState.users.length,
        newRegistrations: 2,
        activeUsers: demoState.users.filter((u) => u.isActive).length,
        totalExperiments: demoState.experiments.length,
        totalFeedback: demoState.feedback.length,
        publishedResources: demoState.content.filter((c) => c.isPublished).length,
        totalMissions: demoState.missions.length,
        completedMissions: demoState.missions.filter((m) => m.isCompleted).length,
        mostPopularLab: 'Planet Lab',
      },
      recentActivity: demoState.experiments.slice(0, 10).map((item) => ({
        id: item._id,
        user: item.userId?.name || 'Explorer',
        labName: item.labName,
        activityTitle: item.activityTitle,
        createdAt: item.createdAt,
      })),
      charts: {
        registrationsOverTime: [
          { label: '2026-12-01', count: 1 },
          { label: '2026-12-08', count: 1 },
          { label: '2026-12-15', count: 1 },
        ],
        activeVsInactive: {
          active: demoState.users.filter((u) => u.isActive).length,
          inactive: demoState.users.filter((u) => !u.isActive).length,
        },
        experimentsPerLab: [
          { lab: 'Planet Lab', count: 1 },
          { lab: 'Rocket Builder', count: 1 },
          { lab: 'Solar System Playground', count: 1 },
        ],
        popularActivities: [
          { activity: 'Earth Gravity & Orbit Test', count: 1 },
          { activity: '2-Stage Kerolox Launch Check', count: 1 },
          { activity: 'Make Earth 5000x Heavier', count: 1 },
        ],
        feedbackCategories: [
          { category: 'New planet or space topic', count: 1, avgRating: 5 },
          { category: 'New experiment', count: 1, avgRating: 5 },
        ],
        mostRequestedFeatures: [
          { title: 'Add Pluto & Dwarf Planets', count: 1 },
          { title: 'Moon Jump Gravity Game', count: 1 },
        ],
      },
    };
  }
  if (path.startsWith('/api/admin/users') && method === 'GET') {
    if (path !== '/api/admin/users' && !path.includes('?')) {
      const id = path.split('/').pop();
      const user = demoState.users.find((u) => u._id === id);
      return { user, experiments: demoState.experiments, progress: [] };
    }
    return { users: demoState.users };
  }
  if (path.startsWith('/api/admin/users/') && path.endsWith('/status')) {
    const id = path.split('/')[4];
    const u = demoState.users.find((item) => item._id === id);
    if (u) u.isActive = Boolean(body.isActive);
    return { user: u };
  }
  if (path === '/api/admin/content' && method === 'GET') {
    return { items: demoState.content };
  }
  if (path === '/api/admin/content' && method === 'POST') {
    const item = {
      _id: `demo-content-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
    };
    demoState.content.unshift(item);
    return { item };
  }
  if (path.startsWith('/api/admin/content/') && method === 'PUT') {
    const id = path.split('/')[4];
    const index = demoState.content.findIndex((item) => item._id === id);
    if (index < 0) return { item: null };
    demoState.content[index] = { ...demoState.content[index], ...body };
    return { item: demoState.content[index] };
  }
  if (path.startsWith('/api/admin/content/') && path.endsWith('/publish')) {
    const id = path.split('/')[4];
    const item = demoState.content.find((c) => c._id === id);
    if (item) item.isPublished = Boolean(body.isPublished);
    return { item };
  }
  if (path.startsWith('/api/admin/content/') && method === 'DELETE') {
    const id = path.split('/').pop();
    demoState.content = demoState.content.filter((c) => c._id !== id);
    return { message: 'Deleted' };
  }
  if (path === '/api/admin/feedback' && method === 'GET') {
    return { items: demoState.feedback };
  }
  if (path.startsWith('/api/admin/feedback/') && method === 'PATCH') {
    const id = path.split('/').pop();
    const fb = demoState.feedback.find((f) => f._id === id);
    if (fb) Object.assign(fb, body);
    return { item: fb };
  }
  if (path.startsWith('/api/admin/feedback/') && method === 'DELETE') {
    const id = path.split('/').pop();
    demoState.feedback = demoState.feedback.filter((item) => item._id !== id);
    return { message: 'Feedback deleted.' };
  }
  if (path === '/api/admin/experiments') {
    return { recentLogs: demoState.experiments };
  }
  if (path === '/api/admin/missions' && method === 'GET') {
    return { missions: demoState.missions };
  }
  if (path === '/api/admin/missions' && method === 'POST') {
    const mission = { _id: `demo-mission-${Date.now()}`, ...body, completedSteps: 0, isCompleted: false };
    demoState.missions.unshift(mission);
    return { mission };
  }
  if (path.startsWith('/api/admin/missions/') && method === 'PUT') {
    const id = path.split('/').pop();
    const mission = demoState.missions.find((item) => item._id === id);
    if (mission) Object.assign(mission, body);
    return { mission };
  }
  if (path.startsWith('/api/admin/missions/') && method === 'DELETE') {
    const id = path.split('/').pop();
    const mission = demoState.missions.find((item) => item._id === id);
    if (mission) mission.isActive = false;
    return { message: 'Mission archived; progress records were preserved.', mission };
  }
  if (path === '/api/admin/badges' && method === 'GET') {
    return { badges: demoState.badges };
  }
  if (path === '/api/admin/badges' && method === 'POST') {
    const badge = { _id: `demo-badge-${Date.now()}`, ...body, earned: false };
    demoState.badges.unshift(badge);
    return { badge };
  }
  if (path.startsWith('/api/admin/badges/') && method === 'PUT') {
    const id = path.split('/').pop();
    const badge = demoState.badges.find((item) => item._id === id);
    if (badge) Object.assign(badge, body);
    return { badge };
  }
  if (path.startsWith('/api/admin/badges/') && method === 'DELETE') {
    const id = path.split('/').pop();
    demoState.badges = demoState.badges.filter((item) => item._id !== id);
    return { message: 'Badge deleted.' };
  }

  throw new Error('This operation is not available in demo mode.');
}

