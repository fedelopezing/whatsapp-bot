import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class BaselineWhatsapp1780000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const tenants = await queryRunner.getTable('whatsapp_tenants');
    const sessions = await queryRunner.getTable('whatsapp_sessions');

    if (tenants || sessions) {
      this.verifyExistingSchema(tenants, sessions);
      return;
    }

    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    await queryRunner.query(`
      CREATE TABLE "whatsapp_tenants" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "slug" varchar(80) NOT NULL,
        "name" varchar(150) NOT NULL,
        "phoneNumberId" varchar(80) NOT NULL,
        "displayPhoneNumber" varchar(30) NOT NULL,
        "whatsappAccessToken" text,
        "aiApiKey" text,
        "aiModel" varchar(120) NOT NULL DEFAULT 'openrouter/free',
        "handoffTtlHours" integer NOT NULL DEFAULT 24,
        "notificationEmails" jsonb NOT NULL DEFAULT '[]',
        "notificationWhatsapp" varchar(30),
        "welcomeBody" text NOT NULL,
        "welcomeFooter" varchar(120),
        "profiles" jsonb NOT NULL DEFAULT '[]',
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_a27c63d91ecc1d3f567e85bd7d2" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_aa4b6b2836584aca5b17a1e580" ON "whatsapp_tenants" ("slug")
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_0c4c221bdc0b2eed14a35830c6" ON "whatsapp_tenants" ("phoneNumberId")
    `);
    await queryRunner.query(`
      CREATE TABLE "whatsapp_sessions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "tenantId" uuid NOT NULL,
        "phoneNumber" varchar(30) NOT NULL,
        "contactName" varchar(120),
        "activeProfileId" varchar(80),
        "status" varchar(30) NOT NULL DEFAULT 'ACTIVE_BOT',
        "messages" jsonb NOT NULL DEFAULT '[]',
        "leadSummary" text,
        "handoffAt" timestamptz,
        "lastInteractionAt" timestamptz NOT NULL DEFAULT now(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_3d45009c99e71c709c8587ae4d6" PRIMARY KEY ("id"),
        CONSTRAINT "FK_ed4a4d68282a93b54ca2b1a5db7" FOREIGN KEY ("tenantId")
          REFERENCES "whatsapp_tenants" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_ed4a4d68282a93b54ca2b1a5db" ON "whatsapp_sessions" ("tenantId")
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_whatsapp_session_tenant_phone"
        ON "whatsapp_sessions" ("tenantId", "phoneNumber")
    `);
  }

  async down(): Promise<void> {
    throw new Error(
      'The baseline can contain existing conversations. Keep the schema and restore from a backup if needed.',
    );
  }

  private verifyExistingSchema(tenants?: Table, sessions?: Table): void {
    const tenantColumns = [
      'id',
      'slug',
      'name',
      'phoneNumberId',
      'displayPhoneNumber',
      'whatsappAccessToken',
      'aiApiKey',
      'aiModel',
      'handoffTtlHours',
      'notificationEmails',
      'notificationWhatsapp',
      'welcomeBody',
      'welcomeFooter',
      'profiles',
      'isActive',
      'createdAt',
      'updatedAt',
    ];
    const sessionColumns = [
      'id',
      'tenantId',
      'phoneNumber',
      'contactName',
      'activeProfileId',
      'status',
      'messages',
      'leadSummary',
      'handoffAt',
      'lastInteractionAt',
      'createdAt',
      'updatedAt',
    ];

    if (
      !tenants ||
      !sessions ||
      !tenantColumns.every((name) => tenants.findColumnByName(name)) ||
      !sessionColumns.every((name) => sessions.findColumnByName(name)) ||
      tenants.primaryColumns.map((column) => column.name).join(',') !== 'id' ||
      sessions.primaryColumns.map((column) => column.name).join(',') !== 'id' ||
      tenants.findColumnByName('id')?.type !== 'uuid' ||
      sessions.findColumnByName('tenantId')?.type !== 'uuid' ||
      sessions.findColumnByName('messages')?.type !== 'jsonb' ||
      !this.hasUniqueKey(tenants, 'slug') ||
      !this.hasUniqueKey(tenants, 'phoneNumberId') ||
      !this.hasUniqueKey(sessions, 'phoneNumber,tenantId') ||
      !sessions.foreignKeys.some(
        (key) =>
          key.columnNames.join(',') === 'tenantId' &&
          key.referencedTableName.split('.').at(-1) === 'whatsapp_tenants' &&
          key.referencedColumnNames.join(',') === 'id',
      )
    ) {
      throw new Error(
        'The existing WhatsApp schema does not match the supported baseline.',
      );
    }
  }

  private hasUniqueKey(table: Table, columns: string): boolean {
    return (
      table.indices.some(
        (index) =>
          index.isUnique &&
          !index.where &&
          [...index.columnNames].sort().join(',') === columns,
      ) ||
      table.uniques.some(
        (unique) => [...unique.columnNames].sort().join(',') === columns,
      )
    );
  }
}
