import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { WhatsappTenantOrmEntity } from '../tenants/infrastructure/persistence/whatsapp-tenant.orm-entity';
import { WhatsappInboundEventOrmEntity } from '../whatsapp/infrastructure/persistence/whatsapp-inbound-event.orm-entity';
import { WhatsappOutboundEffectOrmEntity } from '../whatsapp/infrastructure/persistence/whatsapp-outbound-effect.orm-entity';
import { WhatsappSessionOrmEntity } from '../whatsapp/infrastructure/persistence/whatsapp-session.orm-entity';
import { BaselineWhatsapp1780000000000 } from './migrations/1780000000000-baseline-whatsapp';
import { AddWhatsappMessaging1780000001000 } from './migrations/1780000001000-add-whatsapp-messaging';
import { AddWhatsappProfileContext1780000002000 } from './migrations/1780000002000-add-whatsapp-profile-context';

export function databaseOptions(
  get: (key: string) => string | undefined,
): PostgresConnectionOptions {
  return {
    type: 'postgres',
    host: get('DB_HOST') ?? 'localhost',
    port: Number(get('DB_PORT') ?? '5432'),
    username: get('DB_USERNAME') ?? 'postgres',
    password: get('DB_PASSWORD') ?? 'postgres',
    database: get('DB_NAME') ?? 'puntocode_whatsapp_bot',
    connectTimeoutMS: 5_000,
    installExtensions: false,
    synchronize: false,
    entities: [
      WhatsappTenantOrmEntity,
      WhatsappSessionOrmEntity,
      WhatsappInboundEventOrmEntity,
      WhatsappOutboundEffectOrmEntity,
    ],
    migrations: [
      BaselineWhatsapp1780000000000,
      AddWhatsappMessaging1780000001000,
      AddWhatsappProfileContext1780000002000,
    ],
  };
}
