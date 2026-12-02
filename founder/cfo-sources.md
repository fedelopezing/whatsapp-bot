# Fuentes y supuestos · Economía unitaria Puntocode (Vertical Inmobiliaria)

Todos los montos en `founder/numbers.json` están expresados en **dólares estadounidenses (USD)** antes de impuestos (en Paraguay corresponde agregar IVA 10% si se factura localmente).

## 1. Tipo de cambio y precios evaluados
- **Tipo de cambio BCP de referencia:** **Gs. 6.321,18 / USD** (redondeado a `Gs. 6.320 / USD` para conversiones). Fuente: [Banco Central del Paraguay](https://www.bcp.gov.py/).
- **Precio Plan Inmobiliaria (base en `numbers.json`):** **Gs. 250.000 / mes** = **US$39,56 / mes** (IPP del análisis Van Westendorp en [pricing.md](pricing.md)).
- **Precio Plan Independiente (comparado con `--price 23.73`):** **Gs. 150.000 / mes** = **US$23,73 / mes** (OPP del análisis Van Westendorp en [pricing.md](pricing.md)).

## 2. Costos variables por `client-month`
1. **Costo directo de IA (`US$5,00`):** Dato proporcionado por el fundador (hasta 60.000 respuestas/mes por tenant).
2. **Cargos Meta WhatsApp Cloud API (`US$2,26` — estimación sobre tarifa pública):**
   - Según la tabla oficial de Meta para **Rest of Latin America** (vigente desde el 1 de octubre de 2026), los mensajes entrantes son gratuitos, las conversaciones iniciadas desde anuncios **Click-to-WhatsApp (CTWA)** tienen ventana gratuita de 72 horas, cada número incluye **1.000 mensajes de servicio gratis/mes**, y desde el mensaje 1.001 se cobra **US$0,0113** por mensaje entregado de servicio/utilidad (marketing **US$0,0740**). Fuentes: [Meta / UseInvent](https://www.useinvent.com/) · [ContactShip](https://contactship.ai/).
   - *Estimación:* 200 mensajes de servicio/utilidad mensuales por encima del cupo gratuito de 1.000 (para consultas que llegan desde InfoCasas, Clasipar o carteles fuera de CTWA) = `200 × US$0,0113 = US$2,26/mes`.
3. **Soporte humano continuo (`US$3,00` — estimación):** 15 minutos/mes por tenant a US$12/hora para ajustes de fichas o dudas operativas.
4. **Comisión de cobro (`US$1,38` — estimación):** ~3,5% sobre US$39,56 para cobros con tarjeta/pasarela (a Gs. 150.000 equivale a US$0,83; por transferencia bancaria SIPAP sería US$0).
5. **Onboarding humano amortizado (`US$3,00` — estimación):** 2,5 horas por alta (vinculación por Meta Coexistence + carga inicial de propiedades y reglas) a US$12/hora = **US$30,00** iniciales, amortizados en una vida media estimada de **10 meses** por cliente.
6. **CAC amortizado (`US$4,00` — estimación):** **US$40,00** de costo de adquisición por cliente cerrado (pauta Meta Ads + tiempo de prospección), amortizados en **10 meses** de vida media estimada.

## 3. Costos fijos mensuales, startup y rampa
- **Fijos mensuales (`US$60,00/mes` — estimación):** VPS/base de datos multi-tenant (`US$35`) + dominio/monitoreo (`US$25`). *Nota: no incluye sueldo fijo del fundador en el Año 1.*
- **Inversión inicial (`US$350,00` — estimación):** Landing/línea de prueba/material demo (`US$150`) + pauta inicial de captación (`US$200`).
- **Rampa Año 1 (`1 → 28` clientes activos pagos):** Calibrada con la tasa de compra inicial del panel (`8%` en frío sobre 50 compradores en [results.md](panel/results.md)), asumiendo mejora al incorporar Meta Coexistence en el pitch.
