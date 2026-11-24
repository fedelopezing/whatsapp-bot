import {
  buildDefaultPuntocodeRandomTenantSeed,
  PUNTOCODE_PROFILE,
} from '../../../tenants/domain/constants/default-puntocode-random.seed';
import { WhatsappSessionStatus } from '../models/whatsapp-session.model';
import { WhatsappTenantConfig } from '../models/whatsapp-tenant-config.model';
import { WhatsappRouterDomain } from './whatsapp-router.domain';

describe('WhatsappRouterDomain', () => {
  let router: WhatsappRouterDomain;
  let multiTenant: WhatsappTenantConfig;
  let singleTenant: WhatsappTenantConfig;

  beforeEach(() => {
    router = new WhatsappRouterDomain();

    multiTenant = {
      id: 'tenant-1',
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
    const route = router.routeIncomingMessage(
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
    const route = router.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Hola',
    );
    expect(route.profile).toBeNull();
    expect(route.wantsHuman).toBe(false);
  });

  it('should route to RANDOM when clicking interactive button profile:random', () => {
    const route = router.routeIncomingMessage(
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
    const route1 = router.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.AWAITING_PROFILE,
      '1',
      undefined,
      true,
    );
    expect(route1.profile?.id).toBe('puntocode');
    expect(route1.selectedViaButton).toBe(true);

    const route2 = router.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.AWAITING_PROFILE,
      '2',
      undefined,
      true,
    );
    expect(route2.profile?.id).toBe('random');
    expect(route2.selectedViaButton).toBe(true);
  });

  it('should route directly to RANDOM from Taplink/Instagram wa.me link', () => {
    const route = router.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Hola RANDOM, vi su Instagram y quiero consultar por un accesorio 3D para mi setup',
    );
    expect(route.profile?.id).toBe('random');
    expect(route.explicitSwitch).toBe(true);
  });

  it('should route directly to RANDOM on 3D keywords without brand name', () => {
    const route = router.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      'Quiero un soporte para auriculares con mi gamertag',
    );
    expect(route.profile?.id).toBe('random');
  });

  it('should route directly to PUNTOCODE on software/SIFEN keywords', () => {
    const route = router.routeIncomingMessage(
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

    const route = router.routeIncomingMessage(
      multiTenant,
      null,
      WhatsappSessionStatus.ACTIVE_BOT,
      formMsg,
    );
    expect(route.profile?.id).toBe('puntocode');
    expect(route.isPreFilledForm).toBe(true);
  });

  it('should prioritize the prepared prefix even when the other brand appears in the message', () => {
    const route = router.routeIncomingMessage(
      multiTenant,
      'puntocode',
      WhatsappSessionStatus.ACTIVE_BOT,
      'Hola RANDOM, vengo de Puntocode por un soporte.',
    );
    expect(route.profile?.id).toBe('random');
  });

  it('should retain an active profile for domain words without an explicit switch', () => {
    const route = router.routeIncomingMessage(
      multiTenant,
      'puntocode',
      WhatsappSessionStatus.ACTIVE_BOT,
      'Necesito soporte',
    );
    expect(route.profile?.id).toBe('puntocode');
  });

  it.each([
    'Hola Puntocode, quisiera cotizar: Web\nNombre:\nCorreo: ana@ejemplo.test',
    'Hola Puntocode, quisiera cotizar: Web\nNombre: Ana\nCorreo: correo-inválido',
    'Texto sin el encabezado del formulario\nNombre: Ana\nCorreo: ana@ejemplo.test',
  ])(
    'should decline direct handoff for incomplete or unrecognized forms',
    (form) => {
      const route = router.routeIncomingMessage(
        multiTenant,
        null,
        WhatsappSessionStatus.ACTIVE_BOT,
        form,
      );
      expect(route.isPreFilledForm).toBe(false);
    },
  );
});
