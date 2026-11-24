import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWhatsappMessaging1780000001000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "whatsapp_sessions"
        ADD COLUMN "version" integer NOT NULL DEFAULT 1,
        ADD COLUMN "handoffReason" text
    `);
    await queryRunner.query(`
      CREATE TABLE "whatsapp_inbound_events" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "tenant_id" uuid NOT NULL,
        "provider_message_id" varchar(255) NOT NULL,
        "phone_number" varchar(30) NOT NULL,
        "payload" jsonb NOT NULL,
        "status" text NOT NULL DEFAULT 'pending',
        "attempts" integer NOT NULL DEFAULT 0,
        "received_at" timestamptz NOT NULL DEFAULT clock_timestamp(),
        "lease_expires_at" timestamptz,
        CONSTRAINT "FK_wa_inbound_tenant" FOREIGN KEY ("tenant_id")
          REFERENCES "whatsapp_tenants" ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_wa_inbound_tenant_message"
        ON "whatsapp_inbound_events" ("tenant_id", "provider_message_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_wa_inbound_ready" ON "whatsapp_inbound_events" ("status", "received_at", "id");
      CREATE INDEX "IDX_wa_inbound_session"
        ON "whatsapp_inbound_events" ("tenant_id", "phone_number", "received_at", "id")
    `);
    await queryRunner.query(`
      CREATE TABLE "whatsapp_outbound_effects" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "inbound_event_id" uuid NOT NULL,
        "purpose" varchar(50) NOT NULL,
        "channel" varchar(30) NOT NULL,
        "recipient" varchar(320) NOT NULL,
        "payload" jsonb NOT NULL,
        "status" text NOT NULL DEFAULT 'pending',
        "attempts" integer NOT NULL DEFAULT 0,
        "next_attempt_at" timestamptz NOT NULL DEFAULT now(),
        "provider_reference" text,
        CONSTRAINT "FK_wa_outbound_event" FOREIGN KEY ("inbound_event_id")
          REFERENCES "whatsapp_inbound_events" ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_wa_outbound_effect"
        ON "whatsapp_outbound_effects" ("inbound_event_id", "purpose", "channel", "recipient");
      CREATE INDEX "IDX_wa_outbound_ready" ON "whatsapp_outbound_effects" ("status", "next_attempt_at")
    `);
  }

  async down(): Promise<void> {
    throw new Error(
      'Messaging tables can contain pending events. Roll back the application and keep the additive schema.',
    );
  }
}
