import { Test, TestingModule } from '@nestjs/testing';
import {
  buildDefaultPuntocodeRandomTenantSeed,
  PUNTOCODE_PROFILE,
} from '../../tenants/constants/default-puntocode-random.seed';
import { WhatsappTenant } from '../../tenants/entities/whatsapp-tenant.entity';
import { WhatsappSessionStatus } from '../entities/whatsapp-session.entity';
import { WhatsappRouterService } from './whatsapp-router.service';

describe('WhatsappRouterService', () => {
  let service: WhatsappRouterService;
  let multiTenant: WhatsappTenant;
  let singleTenant: WhatsappTenant;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WhatsappRouterService],
    }).compile();

    service = module.get<WhatsappRouterService>(WhatsappRouterService);

    multiTenant = {
      id: 'tenant-1',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...buildDefaultPuntocodeRandomTenantSeed(),
    };

    singleTenant = {
      ...multiTenant,
      id: 'tenant-2',
      slug: 'clinica-demo',
      name: 'Clínica Demo',
      profiles: [
        {
          ...PUNTOCODE_PROFILE,
          id: 'atencion',
          name: 'Clínica Demo',
          buttonTitle: 'Agendar turno',
        },
      ],
    };
  });

  it('should route directly to single profile on "Hola" without asking buttons', () => {
    const route = service.routeIncomingMessage(
      singleTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Hola',
    );
    expect(route.profile?.id).toBe('atencion');
    expect(route.selectedViaButton).toBe(false);
    expect(route.isPreFilledForm).toBe(false);
  });

  it('should return profile=null on generic "Hola" for multi-profile tenant', () => {
    const route = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Hola',
    );
    expect(route.profile).toBeNull();
    expect(route.wantsHuman).toBe(false);
  });

  it('should route to RANDOM when clicking interactive button profile:random', () => {
    const route = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.AWAITING_PROFILE,
      'Impresión 3D',
      'profile:random',
    );
    expect(route.profile?.id).toBe('random');
    expect(route.selectedViaButton).toBe(true);
  });

  it('should support numeric fallback 1 and 2 when AWAITING_PROFILE', () => {
    const route1 = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.AWAITING_PROFILE,
      '1',
    );
    expect(route1.profile?.id).toBe('puntocode');
    expect(route1.selectedViaButton).toBe(true);

    const route2 = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.AWAITING_PROFILE,
      '2',
    );
    expect(route2.profile?.id).toBe('random');
    expect(route2.selectedViaButton).toBe(true);
  });

  it('should route directly to RANDOM from Taplink/Instagram wa.me link', () => {
    const route = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Hola RANDOM, vi su Instagram y quiero consultar por un accesorio 3D para mi setup',
    );
    expect(route.profile?.id).toBe('random');
    expect(route.explicitSwitch).toBe(true);
  });

  it('should route directly to RANDOM on 3D keywords without brand name', () => {
    const route = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Quiero un soporte para auriculares con mi gamertag',
    );
    expect(route.profile?.id).toBe('random');
  });

  it('should route directly to PUNTOCODE on software/SIFEN keywords', () => {
    const route = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Necesito un sistema con facturación electrónica SIFEN',
    );
    expect(route.profile?.id).toBe('puntocode');
  });

  it('should detect pre-filled Puntocode contact form', () => {
    const formMsg = [
      'Hola Puntocode, quisiera cotizar: Web Corporativa.',
      '',
      'Nombre: Juan Perez',
      'Correo: juan@empresa.com.py',
      'Teléfono / Empresa: Acme',
    ].join('\n');

    const route = service.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      formMsg,
    );
    expect(route.profile?.id).toBe('puntocode');
    expect(route.isPreFilledForm).toBe(true);
  });
});
