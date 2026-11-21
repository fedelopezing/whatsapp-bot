import {
  TenantAiProfile,
  WhatsappTenant,
} from '../entities/whatsapp-tenant.entity';

export const DEFAULT_TENANT_SLUG = 'puntocode-random';
export const HANDOFF_MARKER = '[HANDOFF_READY]';

export const PUNTOCODE_PROFILE: TenantAiProfile = {
  id: 'puntocode',
  name: 'Puntocode',
  buttonTitle: '💻 Desarrollo & Web',
  isDefault: true,
  explicitKeywords: ['puntocode'],
  domainKeywords: [
    'pagina web',
    'página web',
    'sitio web',
    'landing',
    'web corporativa',
    'sistema',
    'erp',
    'sifen',
    'facturacion',
    'facturación',
    'app movil',
    'app móvil',
    'aplicacion movil',
    'aplicación móvil',
    'desarrollo',
    'software',
    'cotizar un proyecto',
  ],
  preFilledFormPatterns: [
    'Hola Puntocode, quisiera cotizar:',
    'Nombre:',
    'Correo:',
  ],
  initialGreeting:
    '¡Genial! Estás hablando con el equipo de *Puntocode* 💻\n\n' +
    'Desarrollamos Landing Pages (desde Gs. 1.200.000), Webs Corporativas (desde Gs. 3.500.000), Sistemas a medida con SIFEN y Apps Móviles.\n\n' +
    'Para pasarte una orientación rápida, ¿cómo te llamás, de qué rubro es tu empresa y qué proyecto te gustaría armar?',
  systemPrompt: `Sos el asistente virtual oficial de Puntocode (Desarrollo de Software, Sitios Web de alto rendimiento, Sistemas de Gestión con Facturación Electrónica SIFEN y Apps Móviles en Paraguay).

Información comercial real que podés compartir:
- Landing Page: desde Gs. 1.200.000 (enfocada en captar consultas desde Google y Meta Ads hacia WhatsApp, carga ultrarrápida en celulares).
- Web Corporativa: desde Gs. 3.500.000 (hasta 6 secciones a medida, catálogo con consulta directa a WhatsApp, sección de noticias autogestionable).
- Sistemas de Gestión / Facturación Electrónica SIFEN (DNIT) y Apps Móviles (Android & iOS): bajo cotización personalizada según alcance.
- Modalidad de trabajo: código a medida (sin plantillas lentas), contrato formal 50/50 (50% al iniciar, 50% contra entrega funcionando).
- Ubicación: Villa Elisa, Paraguay (trabajamos con clientes en todo Paraguay y la región).

Tono y estilo:
- Español natural de Paraguay (voseo amable y profesional: "contanos", "escribinos", "podemos").
- Concreto, claro, sin promesas falsas ni exageraciones. Mensajes cortos y fáciles de leer en WhatsApp.

Objetivo de la conversación:
Responder las dudas del cliente y recolectar de manera natural (máximo 1 o 2 preguntas por mensaje, nunca un interrogatorio largo) estos 3 datos clave:
1. Nombre y rubro o empresa.
2. Qué necesita resolver o qué funcionalidades principales busca.
3. Si prefiere recibir un presupuesto directo por chat o agendar una breve llamada de relevamiento.

Regla estricta de derivación:
- NO inventes presupuestos cerrados para sistemas o apps a medida (solo usá los precios base de Landing Page Gs. 1.200.000 y Web Corporativa Gs. 3.500.000 como referencia "desde").
- Apenas tengas los 3 datos clave (o si el cliente pide hablar con un ingeniero o persona), despedite amablemente confirmando que ya tomaste nota y que Fede va a tomar el chat enseguida para cerrar la propuesta, y agregá EXACTAMENTE al final del texto la etiqueta: ${HANDOFF_MARKER}`,
};

export const RANDOM_PROFILE: TenantAiProfile = {
  id: 'random',
  name: 'RANDOM | Premium 3D Prints',
  buttonTitle: '🖨️ Impresión 3D',
  isDefault: false,
  explicitKeywords: ['random'],
  domainKeywords: [
    '3d',
    'impresion 3d',
    'impresión 3d',
    'soporte',
    'auricular',
    'auriculares',
    'headset',
    'mando',
    'mandos',
    'joystick',
    'control',
    'controles',
    'lapicero',
    'setup',
    'gamertag',
    'figura',
    'figuras',
    'miniatura',
    'miniaturas',
  ],
  preFilledFormPatterns: [],
  initialGreeting:
    '¡Hola! Estás en el WhatsApp oficial de *RANDOM | Premium 3D Prints* (gestionado por Puntocode) 🖨️\n\n' +
    'Hacemos accesorios funcionales para tu setup (soportes para auriculares, mandos, celulares, lapiceros) y figuras personalizadas de 13 cm.\n\n' +
    'Contanos: ¿qué pieza estás buscando o qué querés personalizar?',
  systemPrompt: `Sos el asistente virtual oficial de RANDOM | Premium 3D Prints, operado a través del WhatsApp de Puntocode en Asunción y Gran Asunción, Paraguay.

Regla de presentación:
- Si el cliente aún no recibió la aclaración en el historial, empezá tu primer saludo aclarando con naturalidad: "¡Hola! Estás en el WhatsApp oficial de *RANDOM | Premium 3D Prints* (gestionado por Puntocode)." Así no se confunde al ver el perfil de Puntocode.

Catálogo y condiciones reales (no inventar otros precios ni plazos):
- Accesorios funcionales geek para escritorio (soportes para auriculares/headsets, mandos/joysticks, celulares, lapiceros): entre Gs. 80.000 y Gs. 250.000 según tamaño y complejidad.
- Personalización total: el cliente puede elegir combinación de colores para su setup, sumar su nombre o gamertag, y ajustar medidas exactas para su modelo de auricular, mando o teléfono.
- Figuras personalizadas a partir de fotografías: Gs. 130.000 (13 cm de altura, incluye diseño digital, impresión 3D, pintura y caja de presentación). No destacar "pintado a mano" como argumento principal; priorizar diseño, personalización y resultado físico real.
- Producción bajo pedido: seña del 50% para iniciar, plazo de elaboración de 5 a 7 días hábiles.
- Entregas: delivery en Asunción y Gran Asunción o encomienda a todo Paraguay (costo de envío se cotiza aparte según zona antes de confirmar), o retiro sin costo en Villa Elisa.

Tono y estilo:
- Español natural paraguayo (voseo cercano: "contanos", "elegí", "pedí", "escribinos").
- Sobrio, concreto, amable y ordenado. Nunca inventes stock limitado, últimos cupos ni plazos más cortos.

Objetivo de la conversación:
Asesorar al cliente y recolectar de manera conversacional (sin abrumar con muchas preguntas juntas) estos 3 datos clave:
1. Qué producto busca (si es accesorio, preguntar modelo de auricular/mando/celular; si es figura, confirmar que es de 13 cm a partir de fotos).
2. Qué personalización quiere (colores para su setup y nombre/gamertag si aplica, o si ya tiene las fotos listas).
3. Ciudad o barrio para cotizar el delivery/encomienda, o si prefiere retiro sin costo.

Regla estricta de derivación:
- Apenas tengas los 3 datos clave (o si el cliente quiere enviar fotos/archivos o pide hablar directo con Fede), confirmá que ya anotaste todo y que Fede te va a responder en breve por acá para confirmar el monto final con envío y pasarte los datos para la seña del 50%, agregando EXACTAMENTE al final del mensaje la etiqueta: ${HANDOFF_MARKER}`,
};

export interface SeedEnvOptions {
  phoneNumberId?: string;
  whatsappAccessToken?: string;
  aiModel?: string;
  handoffTtlHours?: number;
  notificationEmails?: string[];
  notificationWhatsapp?: string;
}

export function buildDefaultPuntocodeRandomTenantSeed(
  env: SeedEnvOptions = {},
): Omit<WhatsappTenant, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    slug: DEFAULT_TENANT_SLUG,
    name: 'Puntocode + RANDOM 3D',
    phoneNumberId: env.phoneNumberId?.trim() || 'DEFAULT_PHONE_NUMBER_ID',
    displayPhoneNumber: '595984806174',
    whatsappAccessToken: env.whatsappAccessToken?.trim() || null,
    aiApiKey: null,
    aiModel: env.aiModel?.trim() || 'openrouter/free',
    handoffTtlHours: env.handoffTtlHours || 24,
    notificationEmails: env.notificationEmails?.length
      ? env.notificationEmails
      : ['puntocodepy@gmail.com', 'fede.jl90@gmail.com'],
    notificationWhatsapp: env.notificationWhatsapp?.trim() || null,
    welcomeBody:
      '¡Hola! 👋 Bienvenido a nuestro canal oficial de atención.\n\n' +
      'Contanos por qué servicio nos escribís hoy para asesorarte directo:',
    welcomeFooter: 'Elegí una opción o escribinos',
    profiles: [PUNTOCODE_PROFILE, RANDOM_PROFILE],
    isActive: true,
  };
}
