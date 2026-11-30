import {
  PUNTOCODE_PROFILE,
  RANDOM_PROFILE,
} from '../../../tenants/domain/constants/default-puntocode-random.seed';
import {
  buildDeterministicPilotReply,
  buildPilotTurnDirective,
  commercialAnswer,
  mergeQualification,
  missingQualification,
  qualificationJsonSchema,
} from './whatsapp-profile-qualification.domain';

describe('Pilot profile qualification', () => {
  it('reads authorized RANDOM lead time and the available delivery arrangements', () => {
    expect(
      commercialAnswer(
        'random',
        RANDOM_PROFILE.systemPrompt,
        '¿Cuánto tardan en fabricar?',
      ),
    ).toContain('5 a 7 días hábiles');
    expect(
      commercialAnswer(
        'random',
        RANDOM_PROFILE.systemPrompt,
        '¿Hacen entrega?',
      ),
    ).toContain('retiro sin costo');
  });

  it('asks for human confirmation on shipping costs, unlisted deadlines and promotions', () => {
    const confirm = 'El equipo puede confirmarte ese dato.';
    expect(
      commercialAnswer(
        'random',
        RANDOM_PROFILE.systemPrompt,
        '¿Cuánto sale el envío?',
      ),
    ).toContain(confirm);
    expect(
      commercialAnswer(
        'puntocode',
        PUNTOCODE_PROFILE.systemPrompt,
        '¿Cuál es el plazo?',
      ),
    ).toContain(confirm);
    expect(
      commercialAnswer(
        'random',
        RANDOM_PROFILE.systemPrompt,
        '¿Ofrecen alguna promo para figuras?',
      ),
    ).toContain(confirm);
  });

  it('keeps the figure measurement missing until the customer confirms 13 cm', () => {
    const result = mergeQualification(
      'random',
      { product: 'figura', location: 'Villa Elisa' },
      {
        variant: '20 cm',
        personalization: 'con mis fotos',
      },
      [
        {
          role: 'user',
          content: 'La quiero de 20 cm con mis fotos',
          timestamp: '2026-11-20T10:00:00Z',
        },
      ],
    );
    expect(result).toEqual({
      product: 'figura',
      location: 'Villa Elisa',
      personalization: 'con mis fotos',
    });
    expect(missingQualification('random', result).map(([key]) => key)).toEqual([
      'variant',
    ]);
  });

  it('builds a strict JSON schema for pilot qualification extraction', () => {
    const schema = qualificationJsonSchema('puntocode') as {
      type: string;
      required: string[];
      additionalProperties: boolean;
      properties: Record<string, { type: string[] }>;
    };

    expect(schema.type).toBe('object');
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required).toEqual(['name', 'company', 'need', 'preference']);
    expect(schema.properties.name).toEqual({ type: ['string', 'null'] });
  });

  it('builds a turn directive with confirmed fields, authorized answer and pending questions', () => {
    const directive = buildPilotTurnDirective({
      profile: 'puntocode',
      firstTurn: false,
      confirmedFields: { name: 'Juan Perez' },
      missingFields: [
        ['company', '¿Cuál es tu empresa o rubro?'],
        ['need', '¿Qué necesitás resolver con el proyecto?'],
      ],
      authorizedCommercialAnswer:
        'Landing Page: desde Gs. 1.200.000 (enfocada en captar consultas).',
      readyForHandoff: false,
    });

    expect(directive).toContain('name="Juan Perez"');
    expect(directive).toContain('Landing Page: desde Gs. 1.200.000');
    expect(directive).toContain('¿Cuál es tu empresa o rubro?');
  });

  it('greets on first turn in deterministic fallback for Puntocode and RANDOM', () => {
    const reply = buildDeterministicPilotReply({
      profile: 'puntocode',
      firstTurn: true,
      authorizedCommercialAnswer: '',
      missingFields: [['name', '¿Cómo te llamás?']],
      readyForHandoff: false,
    });

    expect(reply).toContain('Gracias por escribir a *Puntocode*');
    expect(reply).toContain('¿Cómo te llamás?');
  });

  it('accepts natural chat and call expressions for Puntocode preference', () => {
    const base = {
      name: 'Javier',
      company: 'Ferretería',
      need: 'Web con pagos online',
    };

    const byWrite = mergeQualification(
      'puntocode',
      base,
      { preference: 'Que él me escriba' },
      [
        {
          role: 'user',
          content: 'Que él me escriba',
          timestamp: '2026-11-30T16:18:00Z',
        },
      ],
    );
    expect(byWrite.preference).toBe('Que él me escriba');
    expect(missingQualification('puntocode', byWrite)).toEqual([]);

    const byHere = mergeQualification(
      'puntocode',
      base,
      { preference: 'Prefiero seguir por acá' },
      [
        {
          role: 'user',
          content: 'Prefiero seguir por acá',
          timestamp: '2026-11-30T15:59:00Z',
        },
      ],
    );
    expect(byHere.preference).toBe('Prefiero seguir por acá');

    const byCall = mergeQualification(
      'puntocode',
      base,
      { preference: 'Que me llame' },
      [
        {
          role: 'user',
          content: 'Que me llame',
          timestamp: '2026-11-30T16:19:00Z',
        },
      ],
    );
    expect(byCall.preference).toBe('Que me llame');
  });
});
