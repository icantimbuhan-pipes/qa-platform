import { PrismaClient, QaProviderType, RoleType } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const ROLE_PERMISSIONS: Record<RoleType, string[]> = {
  Admin: [
    'users:read',
    'users:write',
    'organizations:read',
    'roles:read',
    'roles:write',
    'tests:read',
    'tests:write',
    'api-configurations:read',
    'api-configurations:write',
    'audit-log:read',
    'qa-providers:read',
    'qa-providers:write',
    'qa-checklists:read',
    'qa-checklists:write',
    'qa-runs:read',
    'qa-runs:write',
    'qa-runs:report',
  ],
  QALead: [
    'users:read',
    'tests:read',
    'tests:write',
    'qa-providers:read',
    'qa-checklists:read',
    'qa-checklists:write',
    'qa-runs:read',
    'qa-runs:write',
    'qa-runs:report',
  ],
  User: [
    'tests:read',
    'qa-providers:read',
    'qa-checklists:read',
    'qa-runs:read',
    'qa-runs:write',
    'qa-runs:report',
  ],
};

const PERMISSIONS = [
  { action: 'users:read', description: 'View users in organization' },
  { action: 'users:write', description: 'Create and update users' },
  { action: 'organizations:read', description: 'View organization details' },
  { action: 'roles:read', description: 'View roles and permissions' },
  { action: 'roles:write', description: 'Assign roles to users' },
  { action: 'tests:read', description: 'View test runs and results' },
  { action: 'tests:write', description: 'Create and update test runs' },
  { action: 'api-configurations:read', description: 'View API configurations' },
  { action: 'api-configurations:write', description: 'Create and manage API configurations' },
  { action: 'audit-log:read', description: 'View the audit log' },
  { action: 'qa-providers:read', description: 'View QA provider targets' },
  { action: 'qa-providers:write', description: 'Create and manage QA provider targets' },
  { action: 'qa-checklists:read', description: 'View QA checklist templates' },
  { action: 'qa-checklists:write', description: 'Create and edit QA checklist templates' },
  { action: 'qa-runs:read', description: 'View QA run history and results' },
  { action: 'qa-runs:write', description: 'Trigger QA runs and mark results' },
  { action: 'qa-runs:report', description: 'Send Slack reports for QA runs' },
];

const QA_PROVIDERS: { name: string; type: QaProviderType }[] = [
  { name: 'Heavy Khomp', type: QaProviderType.VoipCall },
  { name: 'Heavy FS', type: QaProviderType.VoipCall },
  { name: 'Lite Khomp', type: QaProviderType.VoipCall },
  { name: 'Lite FS', type: QaProviderType.VoipCall },
  { name: 'TBI Khomp', type: QaProviderType.VoipCall },
  { name: 'TBI FS', type: QaProviderType.VoipCall },
  { name: 'Signalmash Khomp', type: QaProviderType.VoipCall },
  { name: 'Signalmash FS', type: QaProviderType.VoipCall },
  { name: 'Accident Office', type: QaProviderType.Manual },
  { name: 'SMS Signalmash', type: QaProviderType.Sms },
  { name: 'SMS AI Signalmash', type: QaProviderType.Sms },
];

interface SeedItem {
  name: string;
  order: number;
  callAction: string | null;
  expectedBehavior: string | null;
}

interface SeedSection {
  name: string;
  order: number;
  items: SeedItem[];
}

interface SeedChecklist {
  name: string;
  description: string;
  sections: SeedSection[];
}

const QA_CHECKLISTS: SeedChecklist[] = [
  {
    name: 'Daily VoIP Check',
    description: 'Standard daily quality check for VoIP providers',
    sections: [
      {
        name: 'Inbound Tests',
        order: 1,
        items: [
          {
            name: 'Call main DID',
            order: 1,
            callAction: 'INBOUND_CALL',
            expectedBehavior: 'Call connects within 5 seconds',
          },
          {
            name: 'Voicemail deposit',
            order: 2,
            callAction: 'VOICEMAIL_TEST',
            expectedBehavior: 'Voicemail accepted and confirmed',
          },
        ],
      },
      {
        name: 'Outbound Tests',
        order: 2,
        items: [
          {
            name: 'Outbound call to test number',
            order: 1,
            callAction: 'OUTBOUND_CALL',
            expectedBehavior: 'Call connects and two-way audio confirmed',
          },
          {
            name: 'DTMF tone recognition',
            order: 2,
            callAction: 'DTMF_TEST',
            expectedBehavior: 'DTMF tones recognized correctly',
          },
        ],
      },
      {
        name: 'Audio Quality',
        order: 3,
        items: [
          {
            name: 'Audio clarity check',
            order: 1,
            callAction: 'AUDIO_QUALITY',
            expectedBehavior: 'No distortion, latency under 150ms',
          },
        ],
      },
    ],
  },
  {
    name: 'Daily SMS Check',
    description: 'Standard daily quality check for SMS providers',
    sections: [
      {
        name: 'Outbound SMS',
        order: 1,
        items: [
          {
            name: 'Send standard SMS',
            order: 1,
            callAction: 'SEND_SMS',
            expectedBehavior: 'Message delivered within 30 seconds',
          },
          {
            name: 'Send long message',
            order: 2,
            callAction: 'SEND_SMS_LONG',
            expectedBehavior: 'Long message delivered in correct segments',
          },
        ],
      },
      {
        name: 'Delivery Verification',
        order: 2,
        items: [
          {
            name: 'Confirm delivery receipt',
            order: 1,
            callAction: 'DELIVERY_RECEIPT',
            expectedBehavior: 'Delivery receipt received within 60 seconds',
          },
          {
            name: 'Verify message content',
            order: 2,
            callAction: 'VERIFY_CONTENT',
            expectedBehavior: 'Message content matches sent payload',
          },
        ],
      },
    ],
  },
  {
    name: 'Manual Office Check',
    description: 'Manual daily verification for Accident Office',
    sections: [
      {
        name: 'Daily Verification',
        order: 1,
        items: [
          {
            name: 'Verify main line answers',
            order: 1,
            callAction: null,
            expectedBehavior: 'Main line answered within 3 rings',
          },
          {
            name: 'Test automated attendant menu',
            order: 2,
            callAction: null,
            expectedBehavior: 'All menu options respond correctly',
          },
          {
            name: 'Confirm voicemail routing',
            order: 3,
            callAction: null,
            expectedBehavior: 'Voicemail routes to correct mailbox',
          },
        ],
      },
    ],
  },
];

async function main(): Promise<void> {
  console.log('Seeding database...');

  const org = await prisma.organization.upsert({
    where: { slug: 'pipes-ai' },
    update: {},
    create: { name: 'Pipes.ai', slug: 'pipes-ai' },
  });
  console.log(`  Organization: ${org.name} (${org.id})`);

  for (const p of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { action: p.action },
      update: {},
      create: p,
    });
  }
  console.log(`  Permissions: ${PERMISSIONS.length} upserted`);

  for (const roleType of Object.values(RoleType)) {
    const actions = ROLE_PERMISSIONS[roleType] ?? [];
    const role = await prisma.role.upsert({
      where: { type_organizationId: { type: roleType, organizationId: org.id } },
      update: {},
      create: {
        type: roleType,
        organizationId: org.id,
        description: `${roleType} role`,
      },
    });

    for (const action of actions) {
      const permission = await prisma.permission.findUnique({ where: { action } });
      if (permission) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId: role.id, permissionId: permission.id },
          },
          update: {},
          create: { roleId: role.id, permissionId: permission.id },
        });
      }
    }
    console.log(`  Role: ${roleType} (${actions.length} permissions)`);
  }

  const adminEmail = 'admin@pipes.ai';
  const passwordHash = await bcrypt.hash('Admin1234!', 12);

  const adminUser = await prisma.user.upsert({
    where: { email_organizationId: { email: adminEmail, organizationId: org.id } },
    update: {},
    create: {
      email: adminEmail,
      name: 'Admin User',
      passwordHash,
      organizationId: org.id,
    },
  });

  const adminRole = await prisma.role.findFirst({
    where: { type: RoleType.Admin, organizationId: org.id },
  });

  if (adminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
      update: {},
      create: { userId: adminUser.id, roleId: adminRole.id, organizationId: org.id },
    });
  }

  console.log(`  Admin user: ${adminEmail} / Admin1234!`);

  // QA Providers
  for (const provider of QA_PROVIDERS) {
    await prisma.qaProvider.upsert({
      where: { organizationId_name: { organizationId: org.id, name: provider.name } },
      update: {},
      create: {
        organizationId: org.id,
        name: provider.name,
        type: provider.type,
      },
    });
  }
  console.log(`  QA Providers: ${QA_PROVIDERS.length} upserted`);

  // QA Checklists (idempotent by name)
  for (const checklist of QA_CHECKLISTS) {
    const existing = await prisma.qaChecklist.findFirst({
      where: { organizationId: org.id, name: checklist.name },
    });
    if (existing) continue;

    await prisma.qaChecklist.create({
      data: {
        organizationId: org.id,
        name: checklist.name,
        description: checklist.description,
        sections: {
          create: checklist.sections.map((section) => ({
            name: section.name,
            order: section.order,
            items: {
              create: section.items.map((item) => ({
                name: item.name,
                order: item.order,
                callAction: item.callAction,
                expectedBehavior: item.expectedBehavior,
              })),
            },
          })),
        },
      },
    });
  }
  console.log(`  QA Checklists: ${QA_CHECKLISTS.length} seeded`);

  console.log('Seeding complete!');
}

main()
  .catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
