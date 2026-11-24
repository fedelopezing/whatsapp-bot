# PRD · BOT-003 · Redacción conversacional híbrida para perfiles piloto

**Estado** · Aprobado para implementación  
**Fecha** · 2026-11-23  
**Dependencias** · [BOT-001](../BOT-001/prd.md), [BOT-002](../BOT-002/rfc.md)

## Problema y resultado esperado

En la implementación actual de los perfiles piloto (`Puntocode` y `RANDOM | Premium 3D Prints`), el bot utiliza OpenRouter únicamente para extraer campos JSON (`extractQualification`) y construye la respuesta al cliente concatenando cadenas fijas de dominio (`commercialAnswer` + preguntas literales del diccionario). Como resultado:

1. El `systemPrompt` configurado por perfil no participa en la redacción de respuestas de los perfiles piloto.
2. Ante un saludo como `"Hola"` en Puntocode, el bot omite saludar o presentarse y responde directamente con `"¿Cómo te llamás? ¿Cuál es tu empresa o rubro?"`.
3. Ante respuestas parciales o consultas abiertas, la conversación se siente rígida y robótica.

Se busca implementar una **arquitectura híbrida (Opción A: Dominio decide, IA redacta)** donde el dominio siga controlando la validación de datos, las reglas comerciales autorizadas y el momento de derivación, pero OpenRouter redacte la respuesta final usando el `systemPrompt` del perfil y una directiva de turno generada por el dominio. Además, se ajustarán los `systemPrompt` piloto para lograr un tono cálido, natural en español paraguayo y útil para WhatsApp.

## Alcance

- **Incluido:**
  - Generación guiada de respuestas (`generateGuidedReply`) en el puerto de IA y el adaptador de OpenRouter para perfiles piloto.
  - Construcción determinística de directiva de turno en dominio (`buildPilotTurnDirective`) con: presentación inicial de marca, campos confirmados, 1 o 2 preguntas pendientes, respuesta comercial autorizada (si aplica) y cierre/derivación cuando corresponda.
  - Fallback determinístico amable (incluyendo saludo inicial) si la llamada de redacción falla o excede el timeout, sin disparar `ai_unavailable` ni perder los datos ya extraídos.
  - Ajuste de `PUNTOCODE_PROFILE.systemPrompt` y `RANDOM_PROFILE.systemPrompt` en la semilla por defecto.
- **Fuera de alcance:**
  - Cambio de modelo por defecto (`openrouter/free` se mantiene en esta etapa de pruebas).
  - Cambios de esquema en PostgreSQL o migraciones.

## Criterios de aceptación

| ID | Dado este contexto | Cuando ocurre | Resultado observable |
| --- | --- | --- | --- |
| AC-1 | Sesión activa en Puntocode o RANDOM sin datos previos | El cliente saluda (`"Hola"`) | El bot saluda y se presenta con la marca correspondiente (en RANDOM incluye la aclaración de gestión por Puntocode), usa el flujo guiado con `systemPrompt` y pide hasta 2 datos iniciales. |
| AC-2 | Sesión piloto tras pregunta doble o con datos parciales | El cliente responde un dato (`"Juan perez"`) o hace una consulta comercial cubierta/no cubierta | El bot reconoce el dato aportado, respeta estrictamente las cifras y plazos autorizados (sin inventar precios/promociones no autorizados) y pide únicamente 1 o 2 campos faltantes. |
| AC-3 | Turno piloto donde `extractQualification` tuvo éxito | Falla o expira `generateGuidedReply` en OpenRouter | El bot conserva los campos validados, responde con un fallback determinístico amable (con saludo en primer turno) y mantiene la sesión en `ACTIVE_BOT` salvo que la calificación ya esté completa. |
| AC-4 | Semilla piloto de Puntocode y RANDOM | Se revisan o inyectan los `systemPrompt` | Los prompts reflejan tono cercano en español paraguayo, respuestas breves para WhatsApp, manejo de saludos y reglas de no invención alineadas al flujo híbrido. |
