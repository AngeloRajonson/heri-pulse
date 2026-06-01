import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!password) throw new Error('SUPER_ADMIN_PASSWORD is required');

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email: 'angelo.r@heri.mg' },
    update: { role: Role.SUPER_ADMIN, passwordHash },
    create: {
      email: 'angelo.r@heri.mg',
      fullName: 'Angelo R.',
      role: Role.SUPER_ADMIN,
      passwordHash
    }
  });

  const activities = ['Service Client', 'SAV', 'Activation', 'Recouvrement', 'NPS', 'Back Office'];

  const defaultActivities = [
    { name: 'Service Client', code: 'SERVICE_CLIENT' },
    { name: 'SAV', code: 'SAV' },
    { name: 'Activation', code: 'ACTIVATION' },
    { name: 'Recouvrement', code: 'RECOUVREMENT' },
    { name: 'NPS', code: 'NPS' },
    { name: 'Back Office', code: 'BACK_OFFICE' }
  ];
  for (const activity of defaultActivities) {
    await prisma.activity.upsert({
      where: { code: activity.code },
      update: { name: activity.name },
      create: activity
    });
  }

  const defaultKpis = [
    { name: 'Conversion Rate', activity: 'Service Client', formula: 'IF(total>0,converted/total*100,0)', objective: 45, threshold: 35 },
    { name: 'FCR', activity: 'SAV', formula: 'IF(total>0,resolved_first_contact/total*100,0)', objective: 85, threshold: 75 },
    { name: 'Occupancy', activity: 'Activation', formula: 'IF(available>0,busy/available*100,0)', objective: 80, threshold: 70 }
  ];
  for (const kpi of defaultKpis) {
    await prisma.kpiDefinition.create({ data: kpi });
  }

  for (let i = 1; i <= 24; i++) {
    await prisma.agent.upsert({
      where: { matricule: `HERI-${i.toString().padStart(4, '0')}` },
      update: {},
      create: {
        matricule: `HERI-${i.toString().padStart(4, '0')}`,
        fullName: `Agent ${i}`,
        email: `agent${i}@heri.mg`,
        activity: activities[i % activities.length],
        team: `Team ${((i - 1) % 4) + 1}`,
        score: 70 + (i % 25)
      }
    });
  }
}

main().finally(async () => prisma.$disconnect());


