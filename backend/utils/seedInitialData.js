const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Badge = require('../models/Badge');
const Mission = require('../models/Mission');
const SpaceContent = require('../models/SpaceContent');

async function seedInitialData() {
  try {
    const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@vyomdrishti.edu').toLowerCase();
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'AdminSpace2026!';

    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      adminUser = await User.create({
        name: 'Mission Control Admin',
        email: adminEmail,
        passwordHash,
        role: 'admin',
        avatar: 'commander',
      });
      console.log(`[SEED] Created initial admin account: ${adminEmail}`);
    }

    const badgeCount = await Badge.countDocuments();
    if (badgeCount === 0) {
      const createdBadges = await Badge.insertMany([
        {
          title: 'Planet Explorer',
          subtitle: 'Completed the Solar System Road Trip mission',
          iconType: 'planet',
          theme: 'amber',
          createdBy: adminUser._id,
        },
        {
          title: 'Satellite Tracker',
          subtitle: 'Completed the Sky Watchers Adventure mission',
          iconType: 'satellite',
          theme: 'blue',
          createdBy: adminUser._id,
        },
        {
          title: 'Rocket Engineer',
          subtitle: 'Designed and checked a launch-ready rocket',
          iconType: 'rocket',
          theme: 'coral',
          createdBy: adminUser._id,
        },
      ]);

      await Mission.insertMany([
        {
          title: 'Solar System Road Trip',
          description: 'Explore Mercury, Earth, and Mars in Planet Lab to see how gravity changes.',
          labName: 'Planet Lab',
          difficultyLevel: 'Easy',
          totalSteps: 3,
          rewardBadgeId: createdBadges[0]._id,
          createdBy: adminUser._id,
        },
        {
          title: 'Sky Watchers Adventure',
          description: 'Follow the ISS and Weather Satellite in Satellite Lab.',
          labName: 'Satellite Lab',
          difficultyLevel: 'Easy',
          totalSteps: 3,
          rewardBadgeId: createdBadges[1]._id,
          createdBy: adminUser._id,
        },
        {
          title: 'Build a Launch-Ready Rocket',
          description: 'Use Rocket Builder to reach TWR ≥ 1.15 with a safe payload.',
          labName: 'Rocket Builder',
          difficultyLevel: 'Medium',
          totalSteps: 2,
          rewardBadgeId: createdBadges[2]._id,
          createdBy: adminUser._id,
        },
      ]);
    }

    const contentCount = await SpaceContent.countDocuments();
    if (contentCount === 0) {
      await SpaceContent.insertMany([
        {
          title: 'Why Does Mars Look Rusty Red?',
          description:
            'Mars is covered in iron oxide—the same kind of rust you see on old bicycles! Giant dust storms sweep across the Red Planet and paint its sky butterscotch-pink.',
          category: 'Planets',
          difficultyLevel: 'Beginner (6-8)',
          factHighlight: 'Olympus Mons on Mars is nearly three times taller than Mount Everest!',
          quizQuestion: 'What gives Mars its reddish color?',
          quizOptions: ['Red oceans', 'Iron oxide dust', 'Hot lava rivers', 'Red clouds'],
          quizAnswerIndex: 1,
          isPublished: true,
          createdBy: adminUser._id,
        },
        {
          title: 'How Do Satellites Stay Up in Space?',
          description:
            'Satellites are constantly falling toward Earth because of gravity, but they move sideways so fast (about 28,000 km/h for the ISS) that Earth curves away underneath them!',
          category: 'Satellites',
          difficultyLevel: 'Explorer (9-11)',
          factHighlight: 'Astronauts on the ISS see 16 sunrises and 16 sunsets every single day!',
          quizQuestion: 'Why does the ISS not fall straight down to Earth?',
          quizOptions: [
            'There is zero gravity in orbit',
            'It moves sideways very fast while falling',
            'Airplanes hold it up',
            'Magnets push it away',
          ],
          quizAnswerIndex: 1,
          isPublished: true,
          createdBy: adminUser._id,
        },
      ]);
    }
  } catch (error) {
    console.error('[SEED] Error seeding initial data:', error.message);
  }
}

module.exports = seedInitialData;

