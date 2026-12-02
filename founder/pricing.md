# Estrategia de Precios · Puntocode Vertical Inmobiliaria (Gran Asunción)

Basado en las **50 respuestas Van Westendorp** del panel de compradores ([pricing-curve.md](pricing-curve.md)), la referencia competitiva de [competitors.md](competitors.md) y el costo directo de IA conocido (**~US$5/mes por tenant** para hasta 60.000 respuestas).

---

## 1. Curva de sensibilidad de precios (50 compradores simulados, 0 descartados)

| Punto | Valor (Gs./mes) | Significado |
| --- | ---: | --- |
| **PMC** (límite inferior) | **Gs. 118.813** | Por debajo de esto, demasiados piensan que es demasiado barato para ser bueno. |
| **OPP** (precio óptimo) | **Gs. 150.816** | Mínima resistencia (misma proporción dice "muy barato" y "muy caro"). |
| **IPP** (precio de indiferencia) | **Gs. 249.275** | Misma proporción lo llama "ganga" y "caro". |
| **PME** (límite superior) | **Gs. 551.850** | Por encima de esto, demasiados no compran. |

- **Rango aceptable:** **Gs. 118.813 a Gs. 551.850 / mes**.
- **Medianas del panel:** muy barato `Gs. 80.000` · ganga `Gs. 150.000` · empieza a ser caro `Gs. 450.000` · demasiado caro `Gs. 800.000`.
- **Dónde cae el precio actual (`Gs. 150.000/mes`):** **Dentro** del rango aceptable y prácticamente clavado en el **OPP (`Gs. 150.816`)**, percibido como una **ganga**.

### Contraste con competidores y estructura de costos
- **Competencia directa e indirecta:** `CRM RS` cobra **Gs. 150.000/mes** (sin bot IA); `2clics` cobra **US$35,99–54,99/mes** (~Gs. 280.000–430.000/mes); `Labia Bot` y `Whaticket` arrancan en **US$49/mes** (~Gs. 380.000/mes); `Hola ChatPro` (QR) cobra **US$89–149/mes**; `Kommo` Advanced cobra **US$35/usuario/mes** con pago mínimo de 6 meses.
- **Estado de economía unitaria (`/founder-cfo` pendiente):** Todavía no se ejecutó `/founder-cfo` para este pivote inmobiliario (solo se conoce el costo directo de IA de **~US$5/mes** ≈ Gs. 38.000–40.000/mes para 60.000 respuestas; faltan modelar cargos de Meta Cloud API por conversación, horas de onboarding/soporte y CAC). A **Gs. 150.000/mes**, el margen bruto antes de Meta y soporte es de apenas ~Gs. 110.000/mes (~US$14), muy sensible si hay soporte humano; a **Gs. 250.000–350.000/mes** (cerca del IPP **Gs. 249.275** y aún debajo de `Labia Bot`/`Whaticket`), el margen se más que duplica.

---

## 2. El precio recomendado y la escalera (Good / Better / Best)

En lugar de un único plan de Gs. 150.000/mes para todo el mercado, el panel mostró dos realidades distintas: los **agentes independientes** cuidan cada gasto fijo frente a WhatsApp Business gratis, mientras los **dueños de inmobiliarias y brokers (3–10 asesores)** tienen medianas más altas (`barato` en Gs. 250.000–300.000) y buscan trazabilidad sin perder su app del celular.

| Nivel | Precio recomendado | Para quién | Qué incluye (razón para subir de escalón) |
| --- | ---: | --- | --- |
| **Good · Independiente** | **Gs. 150.000 / mes** | Corredor independiente con pauta en Meta Ads / InfoCasas | 1 línea WhatsApp en **API oficial Meta con Coexistencia** (no perdés tu app del celular), bot IA 24/7 en español paraguayo (hasta 10.000–15.000 respuestas/mes cubiertas), 1 base de conocimiento simple (planilla/ficha) y calificación + resumen al mismo chat. |
| **Better · Inmobiliaria (Recomendado)** | **Gs. 250.000 / mes** | Inmobiliaria chica/mediana (2–5 asesores) | Todo lo anterior + **hasta 60.000 respuestas/mes**, **derivación inteligente a 3–5 asesores**, **bandeja/pipeline simple compartido** para que el dueño no pierda leads en celulares personales y actualización automática de planilla/catálogo. |
| **Best · Broker / Desarrolladora** | **Gs. 450.000 / mes** | Brokers con 6–10+ asesores o desarrolladoras | Todo lo anterior + **hasta 10 asesores**, seguimiento automático (*follow-up*) a leads fríos, integración/lectura con portales o CRM (`InfoCasas`, `Tokko`, `2clics`, `KiteProp`) y soporte prioritario local en Gran Asunción. |

*Por qué funciona esta escalera:*
- **Gs. 150.000/mes** ancla la entrada exactamente en el **OPP** (`Gs. 150.816`) para captar corredores sin fricción.
- **Gs. 250.000/mes** ancla el plan principal de inmobiliarias exactamente en el **IPP** (`Gs. 249.275`), manteniendo ventaja de precio frente a `Labia Bot` y `Whaticket` (US$49/mes ≈ Gs. 380.000) pero con más del doble de margen neto que el plan de Gs. 150.000.
- **Gs. 450.000/mes** queda por debajo del **PME** (`Gs. 551.850`) y sigue costando una fracción de `Kommo` para un equipo de 6–10 corredores.

---

## 3. Oferta de lanzamiento (sin entrenar al mercado a esperar descuentos)

- **Condición de lanzamiento (primeros 10 clientes piloto en Gran Asunción o por 30 días):**
  - **Alta Gs. 0** (bonificación del setup asistido de Meta Coexistence + carga inicial de fichas, en lugar de cobrar implementación inicial aparte).
  - **14 días de prueba** sobre su número actual en modo Coexistencia (o número secundario de respaldo si prefieren probar antes).
  - **Garantía de SLA:** si en los primeros 30 días pagos el bot no responde 24/7 en menos de 10 segundos o no califica leads según lo acordado, no se cobra ese mes.
- **Por qué no regalar el abono mensual:** Bajar el abono debajo de `PMC` (`Gs. 118.813`) dispara desconfianza (`too_cheap`). Es mejor bonificar el **setup inicial** con fecha límite clara y mantener intacto el abono mensual pleno.

---

## 4. Qué testear con compradores reales (Gran Asunción)

Los datos de 50 compradores simulados sirven para elegir qué precios testear, no son prueba real de conversión. Testear **dos precios dentro del rango** en llamadas/WhatsApp o dos landing pages con inmobiliarias reales:

1. **Test A (Entrada en OPP):** **Gs. 150.000 / mes** (plan Independiente) vs. **Gs. 250.000 / mes** (plan Inmobiliaria) con **Coexistencia Meta (no perdés tu WhatsApp del celular)** explícita desde el primer párrafo.
2. **Test B (Ancla en IPP para agencias):** Proponer directo el plan **Inmobiliaria a Gs. 250.000 / mes** (con alta Gs. 0 y 14 días de prueba) a 10 dueños/brokers de Gran Asunción que ya corren Meta Ads, midiendo tasa de activación de prueba y conversión a pago en el día 15.

---

## 5. Objeciones textuales de precio del panel (para responder en oferta y marketing)

1. **`P012` (Agente independiente):** *"Como trabajo independiente y ya pago pauta en Meta Ads, trato de no sumar abonos mensuales fijos cuando hoy me arreglo con WhatsApp Business gratis y respondo apenas salgo de una visita. Aunque Gs. 150.000 no es una locura, prefiero pagar por resultados o cierres antes que asumir otro costo fijo todos los meses."*
2. **`P034` (Agente independiente):** *"Como agente independiente ya me arreglo con WhatsApp Business gratis y respuestas rápidas; sumar Gs. 150.000 fijos todos los meses por hasta 60.000 respuestas que jamás voy a usar me pesa más que responder yo mismo."*
3. **`P003` (Agente independiente):** *"Además, ya invierto en pauta de Meta Ads y prefiero evitar otro abono fijo de Gs. 150.000/mes mientras pueda contestar con respuestas rápidas gratis."*

*Lectura clave para marketing:* El comprador independiente siente que **"60.000 respuestas/mes" es algo que nunca va a usar** y compara contra **Gs. 0**; en cambio, **destacar que con 1 solo alquiler o venta recuperada fuera de horario se paga todo el año del servicio** (y no prometer un techo técnico absurdo como 60.000 mensajes al corredor chico) elimina esa fricción.
