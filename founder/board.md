# Acta del Directorio · Pivote de Puntocode al Nicho Inmobiliario (Gran Asunción)

**Veredicto:** **3 FUND IF** (`Offers`: 7/10 · `Monopoly`: 6/10 · `Product`: 7/10)  
**Puntaje promedio:** **6,7 / 10**  
**Memos individuales:** [Lente de Ofertas](board/offers.md) · [Lente de Monopolio](board/monopoly.md) · [Lente de Producto](board/product.md)

---

## 1. Riesgos compartidos por más de un miembro (ordenados por gravedad)

1. **Fricción oculta de implementación y "costuras rotas" (`Offers`, `Monopoly`, `Product`):** Los tres miembros coinciden en que el mayor riesgo operativo no es el bot en sí, sino sus bordes: (a) cómo migrar o convivir con el número de WhatsApp actual de la inmobiliaria en Meta Cloud API (que implica verificación comercial y dejar de usar la app estándar en ese teléfono si se migra la línea), (b) cómo mantener actualizados precios, expensas, disponibilidad y requisitos sin doble carga manual, y (c) cómo entregar el lead al corredor sin obligar al comprador a repetir datos.
2. **Falta de foso defensible y riesgo de quedar como commodity (`Offers`, `Monopoly`):** Ambos advierten que competir solo por "API oficial + tarifa plana barata" no alcanza. `Labia Bot` ya opera sobre la API oficial de Meta desde US$49/mes sin setup y entiende *voseo* y *jopara*; `2clics` (US$35,99–54,99/mes) y `KiteProp` ya tienen el inventario de propiedades adentro y podrían sumar un agente LLM nativo.
3. **Economía unitaria incompleta (`Offers`, `Monopoly`, `Product`):** El costo directo de IA (~US$5/mes por tenant para 60.000 respuestas) es solo una parte de la ecuación. Faltan modelar los cargos de Meta Cloud API por conversación, las horas humanas de onboarding/soporte local en Gran Asunción y el costo de adquisición (CAC).
4. **Credibilidad y experiencia conversacional (`Offers`, `Product`):** Si el bot alucina un precio, expensa o requisito de garantía, o interroga como un formulario rígido, el interesado abandona y el dueño vuelve a la atención manual.

### Desacuerdos relevantes entre miembros
- **Tamaño del primer piloto (`Product` vs. `Monopoly`):** `Product` exige acotar el primer piloto a **1 sola inmobiliaria** para pulir de punta a punta las costuras de onboarding, actualización de fichas y traspaso al asesor antes de multiplicar errores. `Monopoly` pide probar rápido con **3 a 5 inmobiliarias pagas** en 30–45 días para validar distribución repetible y no quedar atrapado en un caso único.
- **Integraciones con portales/CRMs (`Product` vs. `Monopoly`):** `Product` insiste en decir "no" a construir módulos de CRM o integraciones complejas durante el piloto; `Monopoly` sostiene que sin una ventaja propietaria pospiloto (como lectura automática de fichas desde InfoCasas/2clics/Tokko o atribución de Meta Ads a visitas), un competidor puede copiar la propuesta en 6 meses.

---

## 2. Checklist de condiciones para aprobar el pivote y ganar el piloto

### A. Condiciones previas y de oferta (antes de escalar)
- [ ] **Definir precio por tenant y margen completo** (`/founder-pricing` y `/founder-cfo`): modelar abono mensual, eventual fee de implementación, cargos de Meta Cloud API, horas de soporte humano local y CAC.
- [ ] **Validar demanda, volumen y tolerancia al bot** (`/founder-consumer`): medir cuántos leads mensuales entran fuera de horario en Gran Asunción, cuánto vale una operación perdida y qué porcentaje de compradores completa la calificación sin pedir un humano antes.
- [ ] **Empaquetar la oferta "llave en mano" sin cambio de CRM**: incluir configuración guiada de Meta Cloud API, carga inicial de catálogo/FAQ y una garantía medible de SLA (por ejemplo, mes sin cargo si no cumple tiempo de respuesta y derivación).

### B. Condiciones del piloto ganador (ventana de 30–45 días en Gran Asunción)
- [ ] **Cliente objetivo correcto:** Iniciar con **1 inmobiliaria activa** para pulir el flujo end-to-end (`Product`) y escalar de inmediato a **3–5 inmobiliarias con pauta activa** en Meta Ads (Click-to-WhatsApp), Instagram o InfoCasas/Clasipar (`Monopoly`, `Offers`), con compromiso de pago o tarifa piloto definida (sin pilotos eternos gratis).
- [ ] **Despliegue en ≤ 48–72 horas:** Pasar de la firma a bot respondiendo en producción sobre campañas reales sin obligar a abandonar su CRM actual (`Tokko`, `2clics`, `Wasi`, `KiteProp` o planilla) ni exigir ingeniería a medida.
- [ ] **Velocidad y cobertura 24/7:** **100% de las consultas entrantes** respondidas en **< 5–10 segundos** (y siempre < 1 minuto) durante 30 días continuos, incluyendo noches (20:00–08:00) y fines de semana, con **cero caídas o bloqueos en Meta**.
- [ ] **Cero alucinaciones en datos críticos:** Tasa de error grave cercana a **0%** en precio, expensas, ubicación, cochera, mascotas y requisitos de garantía, operando con naturalidad en español paraguayo (*voseo*) y escalando al asesor cuando falte un dato.
- [ ] **Handoff limpio y adopción real de corredores:** El asesor recibe el lead calificado (zona, presupuesto, compra/alquiler, propiedad y horario tentativo de visita) de inmediato, sin que el comprador repita datos ni los corredores vuelvan al manejo manual.
- [ ] **Impacto comercial, retención paga y prueba social:** Recuperar o agendar al menos **1+ visita atribuible al bot** (o umbral acordado con el cliente), lograr que el cliente **renueve pagando el abono pleno** al cierre del piloto y obtener **testimonio/caso escrito** para futuros cierres.

### C. Condición estratégica pospiloto (para evitar comoditización)
- [ ] **Construir al menos un activo difícil de copiar:** Antes de buscar los primeros 100 clientes, definir el diferencial propietario del vertical (sincronización automática de inventario desde portales/CRMs usados en Paraguay o atribución directa de anuncios de Meta Ads a visitas agendadas).

---

## 3. La versión más fuerte de este negocio según el directorio

La versión ganadora de Puntocode no es un "chatbot barato de US$5 de IA", sino un **sistema llave en mano de recuperación y calificación de leads inmobiliarios para Gran Asunción** que se enchufa en 48 horas delante de las campañas actuales de Meta Ads, Instagram e InfoCasas —sin obligar a la inmobiliaria a cambiar de CRM ni arriesgar su número con conexiones QR—, responde en segundos en español paraguayo sin inventar datos de fichas, entrega al asesor un comprador ya perfilado listo para visitar y se cobra por inmobiliaria (no por asiento de corredor) con un margen protegido por la API oficial de Meta y soporte local real.
