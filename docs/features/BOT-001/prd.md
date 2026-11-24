# PRD · BOT-001 · Atención y derivación de leads por WhatsApp

**Estado** · Propuesta de MVP para piloto  
**Fecha** · 2026-11-21  
**Fuente de producto** · [Contexto de product marketing v1](../../product-marketing.md)

El primer lanzamiento se concreta en el [PRD de Puntocode + RANDOM](../../prd-puntocode-random-bot.md) y su [RFC](rfc.md). Ese lanzamiento usa el número de Puntocode con dos perfiles. Los criterios de este documento sirven de base para el motor y se aplican al piloto según la matriz del RFC.

## Problema y resultado esperado

Una pyme paraguaya que recibe consultas por WhatsApp pierde oportunidades cuando tarda en responder, sobre todo fuera de horario o en picos de demanda. Su equipo comercial también dedica tiempo a repetir respuestas sobre horarios, disponibilidad de servicios y precios. El primer lanzamiento debe comprobar si el bot puede responder con información autorizada, reunir los datos necesarios y pasar la conversación a una persona sin interrumpirla después.

El dueño o responsable comercial define la información y las reglas del negocio. El contacto escribe en el WhatsApp que ya usa para consultar. El vendedor o recepcionista recibe un resumen con lo necesario para continuar en el mismo chat. Puntocode gestiona la puesta en marcha como parte del servicio llave en mano. Para Puntocode, el siguiente paso comercial es que una pyme pruebe el flujo y solicite una demo o cotización.

## Alcance

**Primer piloto propuesto.** Una pyme de servicios en Paraguay, con un número de WhatsApp y un único perfil comercial. El primer caso es una consulta de texto sobre un servicio que termina en una derivación para seguimiento humano. El tipo de servicio y la pyme se confirman antes del piloto. El aislamiento se comprueba con un segundo negocio sintético.

1. Puntocode configura el número en la API oficial de WhatsApp, el perfil, las respuestas autorizadas, los datos a pedir, los destinatarios de WhatsApp y correo y el tiempo de pausa.
2. El contacto envía un mensaje. El bot responde en español paraguayo, con voseo claro, sin menú numérico y con hasta dos preguntas por respuesta.
3. El bot reúne los datos configurados. Para el piloto se propone nombre, servicio o necesidad y preferencia de contacto. Si el contacto pide una persona, el bot deriva con los datos disponibles y señala los que faltan.
4. Al derivar, el bot genera un resumen y solicita las alertas por WhatsApp y correo. El equipo humano continúa en el mismo chat. El bot queda en pausa durante 24 horas por defecto, con duración configurable por negocio y reactivación manual por un operador autorizado.

**Fuera del MVP.** Enrutamiento entre marcas o áreas, botones de selección, enlaces `wa.me` con selección de perfil, interpretación especial de formularios prearmados, atribución de anuncios, CRM, agenda automática, panel de autoservicio y campañas salientes. Los contactos que llegan desde anuncios pueden usar el mismo flujo de texto entrante.

## Criterios de aceptación

| ID | Dado este contexto | Cuando ocurre | Resultado observable |
| --- | --- | --- | --- |
| AC-1 | Un operador de Puntocode tiene los datos del número, perfil y destinos de alerta del negocio piloto | Completa el alta y envía un mensaje de prueba por el número oficial | El número atiende con la identidad y las reglas del negocio configurado, sin un cambio de código por cliente. |
| AC-2 | Un número con un único perfil tiene respuestas autorizadas sobre un servicio | El contacto saluda o hace una consulta cubierta, incluso fuera de horario | Recibe una respuesta automática sin menú numérico, con voseo natural, información del negocio y hasta dos preguntas por turno. |
| AC-3 | El negocio requiere una cotización personalizada o carece de un precio, plazo o promoción confirmado | El contacto pide ese dato | El bot explica que el equipo debe confirmarlo y ofrece la derivación. La respuesta no inventa cifras, plazos ni promociones. |
| AC-4 | Un contacto inicia una consulta comercial y aporta datos en varios mensajes | Primero quedan campos requeridos incompletos y luego se completa el último | El bot pide solo los datos que faltan. Al completarse, confirma el pase en el chat y se registra una derivación con número de contacto, necesidad, datos recolectados y motivo del pase. |
| AC-5 | El contacto todavía tiene datos pendientes | Pide hablar con una persona | La derivación ocurre en ese turno, con lo disponible y los campos pendientes. El equipo recibe el motivo del pase y el bot entra en pausa. |
| AC-6 | Una derivación se crea con ambos canales configurados | Los proveedores procesan los avisos | Los destinatarios del negocio reciben el resumen por WhatsApp y correo en el entorno de prueba. El mismo evento entrante repetido no vuelve a crear la derivación ni duplica los avisos. |
| AC-7 | El bot está en pausa por derivación | El contacto escribe antes del vencimiento, luego vuelve a escribir al vencer o tras una reactivación manual autorizada | Antes del vencimiento el bot permanece en silencio. Al vencer la duración configurada o reactivarse manualmente, el próximo mensaje vuelve al bot. La pausa predeterminada es de 24 horas. |
| AC-8 | El mismo teléfono escribe a dos números de WhatsApp configurados para negocios distintos | Inicia una consulta con cada negocio y se deriva en uno de ellos | Cada número responde con su propia información. Historiales, estados y destinatarios quedan aislados. La pausa del primero no afecta al segundo. |
| AC-9 | Hay una consulta con un fallo del proveedor de IA o una derivación con un fallo de notificación | Se procesa el fallo | Ante un fallo de IA, se ofrece el pase a una persona con un mensaje breve si el canal entrante permite responder. Ante un fallo de notificación, se conserva la derivación y su pausa, se registra el resultado por canal y Puntocode puede identificar el aviso pendiente de recuperación. Un canal que funciona puede completar su envío aunque el otro falle. |

## Medición del piloto

| Indicador | Definición |
| --- | --- |
| Tiempo hasta la primera respuesta | Tiempo entre la recepción del primer mensaje de una conversación nueva elegible y el primer envío automático confirmado. Registrar mediana, percentil 90 y cuántas conversaciones del total elegible no obtuvieron respuesta. |
| Tasa de calificación | Conversaciones elegibles con todos los datos comerciales requeridos divididas por conversaciones elegibles. Registrar aparte los contactos que pidieron atención humana con datos pendientes. |
| Avisos completados por canal | Derivaciones con envío confirmado por el servicio de WhatsApp o correo divididas por derivaciones con ese canal configurado. Registrar por separado las derivaciones con confirmación en ambos canales. |
| Seguimiento humano | Derivaciones que el equipo piloto confirma haber atendido divididas por el total de derivaciones. Registrar el tiempo de seguimiento cuando el equipo pueda confirmarlo. |

Una conversación elegible es una sesión nueva iniciada por un contacto del piloto mediante un mensaje de texto a un número habilitado. Un reintento del mismo mensaje no suma otra conversación. En este flujo, la conversión de la pyme es calificar y entregar el lead para que lo atienda su equipo. Para la captación comercial de Puntocode, la conversión es que una pyme interesada solicite una demo o cotización. Esa acción se mide fuera del piloto del bot. Durante el piloto se registra la línea base antes de fijar metas de tiempo, conversión o duración del seguimiento.

## Supuestos y decisiones pendientes

El brief confirma el público paraguayo, la atención entrante por API oficial, la calificación y la derivación por WhatsApp y correo como propuesta del producto. Este PRD toma esas capacidades como requisitos de un proyecto nuevo. El piloto de una sola pyme, los tres campos comerciales iniciales y la selección de métricas son propuestas de alcance.

| Decisión | Responsable propuesto | Cuándo resolverla |
| --- | --- | --- |
| Elegir la pyme, el número y la persona responsable de atender las derivaciones. | Puntocode y negocio piloto | Antes de habilitar el entorno piloto. |
| Aprobar información comercial, campos obligatorios, destinatarios, disponibilidad humana y duración de la pausa. | Negocio piloto con Puntocode | Antes de la prueba de aceptación. |
| Acordar acceso al historial, retención de contactos y contenido permitido en los avisos. | Puntocode y negocio piloto | Antes de usar datos reales. |
| Acordar el período de observación, ventana de seguimiento y modo de confirmación humana. | Responsable de producto y operador piloto | Antes de medir resultados. |

El RFC partirá de AC-1 a AC-9 para decidir cómo implementar la recepción de eventos autorizados, la deduplicación, la separación de datos, el procesamiento de alertas y la recuperación ante fallos.
