# Pipeline Founder · Pivote a Inmobiliarias (Gran Asunción)

**Objetivo:** Llevar **Puntocode WhatsApp AI Bot Engine** al nicho de **inmobiliarias y corredores de propiedades con pauta en Meta Ads / portales** en Gran Asunción, siguiendo el orden del pack `founder-*` para validar demanda real, oferta, precio, números, operación y lanzamiento sin quemar presupuesto.

## Punto de partida técnico y comercial ya validado

- **Motor IA:** OpenRouter (`DeepSeek V4 / V4.1 Flash`), ~**US$5/mes por tenant** (`~Gs 32.000/mes`) para hasta **60.000 respuestas/mes**.
- **Canal:** API oficial de WhatsApp de Meta (sin emuladores ni riesgo de bloqueo por QR).
- **Aprendizajes del pivote (por qué dejamos odontología):**
  1. En clínicas ya hay recepcionista y casi no hay precios fijos; en inmobiliarias el asesor está en la calle mostrando propiedades y pierde leads de noche/fines de semana.
  2. Cobrar `Gs 500.000` de alta antes de probar frenó el cierre (`0%` en v1). La entrada sin fricción (`Gs 0` alta + prueba real de 14 días) y el precio todo incluido en guaraníes (`~Gs 150.000/mes` base, a validar en este nicho) eliminaron la objeción de precio.
  3. El comprador necesita **ver en vivo cómo funciona** y tener **trazabilidad de cada lead derivado** al asesor.

---

## Orden de ejecución (Pipeline paso a paso)

Ejecutá cada bloque en orden. Cada paso guarda su salida en `founder/` y alimenta al siguiente.

---

### Paso 1 · Mapa de competidores en inmobiliarias
**Comando:** `/founder-competitors`
**Qué resuelve:** Identificar qué usan hoy las inmobiliarias de Paraguay (WhatsApp Business manual, CRMs como Tokko/InmoSoft/Wasi, bots locales como Hola ChatPro/Variablet/Cercai), cuánto cobran y dónde fallan.

**Prompt para copiar y pegar:**
```text
/founder-competitors enfocado en inmobiliarias y corredores de propiedades en Gran Asunción / Paraguay que captan consultas por WhatsApp desde Meta Ads, Instagram o portales. Buscá competidores directos (bots de WhatsApp / IA inmobiliaria en Paraguay), indirectos (CRMs inmobiliarios con bot o respuestas automáticas) y sustitutos (atención manual por WhatsApp Business). Registrá precios públicos, qué incluyen, si usan API oficial o QR, y qué quejas o brechas dejan para Puntocode (API oficial Meta, hasta 60.000 respuestas/mes con costo de IA de US$5/mes por tenant).
```

---

### Paso 2 · Junta de directores sobre el nuevo nicho
**Comando:** `/founder-board`
**Qué resuelve:** Presionar la idea en inmobiliarias desde las 3 lentes (Oferta, Monopolio, Producto) y actualizar las condiciones de inversión (`C1–C8`) para este rubro.

**Prompt para copiar y pegar:**
```text
/founder-board evaluá el pivote de Puntocode al nicho de inmobiliarias y corredores de propiedades en Gran Asunción. El bot responde 24/7 por WhatsApp (API oficial de Meta) preguntas frecuentes de propiedades (precio, expensas, ubicación, requisitos, mascotas, cochera), califica al interesado (zona, presupuesto, compra/alquiler, fecha de visita) y deriva el lead listo al asesor correspondiente. El costo de IA es ~US$5/mes por tenant para 60.000 respuestas. Usá el mapa de founder/competitors.md y decime qué condiciones debe cumplir este piloto para ser ganador.
```

---

### Paso 3 · Panel de 50 compradores inmobiliarios
**Comando:** `/founder-consumer`
**Qué resuelve:** Repartir 50 tarjetas (dueños de inmobiliarias, brokers con equipo de asesores, agentes independientes con pauta) para descubrir objeciones reales en sus palabras antes de diseñar la oferta final.

**Prompt para copiar y pegar:**
```text
/founder-consumer distribuí 50 tarjetas de compradores para el nicho de inmobiliarias y corredores en Gran Asunción (dueños de inmobiliarias chicas/medianas, brokers con 3-10 asesores y agentes independientes que corren pauta en Meta Ads). Probá un pitch inicial sin costo de configuración (alta Gs 0), 14 días de prueba, abono base de Gs 150.000/mes todo incluido (hasta 60.000 respuestas/mes por API oficial de Meta). Quiero saber quién compra, quién no, las razones en sus propias palabras y qué los haría rechazar o aceptar la compra.
```

---

### Paso 4 · Rediseño de la oferta irresistible para inmobiliarias
**Comando:** `/founder-offer`
**Qué resuelve:** Tomar las objeciones del panel de 50 inmobiliarias (ej. *"¿cómo actualizo rápido cuando se alquila/vende una propiedad?"*, *"¿cómo se reparten los leads entre asesores?"*, *"¿y si el cliente manda link o foto de Instagram?"*) y armar el stack ganador + re-test.

**Prompt para copiar y pegar:**
```text
/founder-offer rediseñá la oferta de Puntocode para inmobiliarias usando las objeciones del nuevo panel en founder/panel/results.md y los competidores de founder/competitors.md. Incluí soluciones de bajo costo y alto valor (ej. carga inicial de propiedades destacadas, actualización rápida de propiedades vendidas/alquiladas por WhatsApp, reporte semanal de leads calificados por asesor, prueba de 14 días a Gs 0 sin permanencia). Evaluá la ecuación de valor y re-testeá con un panel rápido para medir cuánto sube la tasa de compra.
```

---

### Paso 5 · Ajuste de precios ganador (Van Westendorp)
**Comando:** `/founder-pricing`
**Qué resuelve:** Calcular la curva de sensibilidad de precio sobre las respuestas del panel inmobiliario y definir una escalera (ej. Agente Independiente vs. Inmobiliaria con varios asesores vs. Integración CRM/Calendar).

**Prompt para copiar y pegar:**
```text
/founder-pricing calculá la curva de Van Westendorp con las respuestas del panel inmobiliario, eliminá el costo de configuración si el panel lo exige, y definí un precio ganador para al menos el 80% de los compradores respecto a la nueva oferta. Armá una escalera Good / Better / Best adaptada a inmobiliarias (por ejemplo: Agente solo / Inmobiliaria con múltiples asesores / Con integración de agenda o catálogo) manteniendo margen saludable sobre los US$5/mes de IA por tenant. Luego corré /founder-consumer con 50 tarjetas al nuevo precio para validar el cierre.
```

---

### Paso 6 · Números del CFO y punto de equilibrio
**Comando:** `/founder-cfo`
**Qué resuelve:** Verificar margen real por tenant-mes, horas de alta y soporte, costos de Meta/hosting/cobro, punto de equilibrio y capital necesario para operar los primeros 10–20 clientes.

**Prompt para copiar y pegar:**
```text
/founder-cfo actualizá founder/numbers.json con el precio ganador de inmobiliarias, alta Gs 0, consumo de IA de US$5/mes por tenant (60.000 respuestas con DeepSeek V4 Flash en OpenRouter) y estimación realista de horas de implementación y soporte por inmobiliaria. Calculá margen de contribución, punto de equilibrio en clientes activos, proyección mes a mes del Año 1 y sensibilidad si sube el soporte o el churn.
```

---

### Paso 7 · Operaciones del día 1 (SOPs inmobiliarios)
**Comando:** `/founder-ops`
**Qué resuelve:** Cómo dar de alta una inmobiliaria en menos de 2 horas, cómo mantener al día la cartera de propiedades sin que el bot ofrezca una ya alquilada/vendida, cómo derivar a cada asesor y qué hacer si falla un aviso.

**Prompt para copiar y pegar:**
```text
/founder-ops diseñá la operación día 1 para dar de alta y mantener inmobiliarias en Puntocode: qué datos pedimos en el onboarding (ficha de propiedades activas, zonas, requisitos de alquiler/venta, lista de asesores receptores), cómo actualizamos propiedades vendidas/alquiladas sin fricción, protocolo de traspaso a humano y fallos de aviso, y registro de riesgos. Alimentá los costos operativos reales de vuelta a founder/numbers.json.
```

---

### Paso 8 · Estrategia de marketing y prospección directa
**Comando:** `/founder-marketing`
**Qué resuelve:** Cómo conseguir las primeras 5 inmobiliarias piloto en Gran Asunción (outreach por WhatsApp/Instagram a inmobiliarias que hoy corren Meta Ads, demo de 2 minutos sin tocar su número, primeros 10 hooks).

**Prompt para copiar y pegar:**
```text
/founder-marketing creá el plan de captación de 30 días para inmobiliarias en Gran Asunción usando las objeciones reales del panel inmobiliario. Incluí: posicionamiento frente a atención manual y CRMs, canales concretos (prospección directa sobre anuncios activos en Meta Ad Library / Instagram en Asunción y Gran Asunción), 10 hooks para primer contacto y anuncios, guion de demo en 2 minutos usando un número de prueba de Puntocode, y métricas semanales a vigilar.
```

---

### Paso 9 · Identidad de marca / oferta (Opcional)
**Comando:** `/founder-brand`
**Qué resuelve:** Afinar el nombre comercial de la solución inmobiliaria, promesa en una línea y tono de comunicación si querés presentarlo como producto verticalizado.

**Prompt para copiar y pegar:**
```text
/founder-brand definí la promesa en una línea, tagline, voz y brief visual para posicionar la oferta inmobiliaria de Puntocode en Paraguay, alineado con el posicionamiento de founder/marketing.md (sin cambiar el nombre legal si no hace falta, enfocando el naming del producto/servicio).
```

---

### Paso 10 · Plan de lanzamiento y prueba real en la calle
**Comando:** `/founder-launch`
**Qué resuelve:** Pasar de simulación a clientes reales: cómo cerrar los primeros 3–5 pilotos reales en 14 días (antes de construir funciones extra), run sheet de apertura y qué medir los primeros 30 días.

**Prompt para copiar y pegar:**
```text
/founder-launch armá el plan de lanzamiento fechado para conseguir los primeros 3 a 5 pilotos reales con inmobiliarias de Gran Asunción que corran pauta en Meta Ads. Incluí una prueba real barata de validación previa (landing/demo con precio y activación en 48 hs), checklist de cuenta regresiva, guion del día de lanzamiento y tablero de métricas de los primeros 30 días (tasa de respuesta fuera de horario, leads calificados entregados y conversión a visita).
```

---

### Paso 11 · Plan de negocio consolidado
**Comando:** `/founder-plan`
**Qué resuelve:** Unificar todo en un documento ejecutivo con veredicto automático calculado desde los números (`Profitable` / `Not yet` / `Incomplete`) y resumen de 1 página.

**Prompt para copiar y pegar:**
```text
/founder-plan compilá todo el análisis del pivote inmobiliario (junta, competidores, panel de compradores, oferta, precios, CFO, operaciones, marketing y lanzamiento) en el plan de negocio final con el veredicto calculado desde los números y una versión ejecutiva de una página.
```
