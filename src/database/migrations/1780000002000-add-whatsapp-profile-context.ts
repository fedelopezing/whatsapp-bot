import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWhatsappProfileContext1780000002000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "whatsapp_sessions" ADD COLUMN "profileContext" jsonb
    `);
  }

  async down(): Promise<void> {
    throw new Error(
      'Keep the profile context when rolling the application back.',
    );
  }
}
