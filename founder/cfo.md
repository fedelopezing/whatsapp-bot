# Análisis Financiero (CFO) · Puntocode Vertical Inmobiliaria (Gran Asunción)

> **Nota del CFO**
> - **El margen (Gs. 250.000 vs. Gs. 150.000):** A **Gs. 250.000/mes (`US$39,56`)**, cada cliente deja **US$20,92 de contribución (53%)** y el margen neto al plan de 28 clientes es **47%**. A **Gs. 150.000/mes (`US$23,73`)**, cada cliente deja apenas **US$5,09 (21%)**, el margen al plan cae a **12%** y **el Año 1 termina en pérdida (-US$286 después del startup)** sin recuperar la inversión inicial en 12 meses.
> - **La línea crítica a vigilar:** El **precio por cliente** y el **costo de Meta Cloud API fuera de Click-to-WhatsApp**. En el escenario `Gs. 150.000`, si los costos variables suben apenas **+15%** (p. ej. más mensajes de servicio de Meta o 15 minutos extra de soporte), el punto de equilibrio salta de **12 a 27 clientes** y el Año 1 pierde **-US$717** tras startup. A `Gs. 250.000`, el mismo shock de +15% mantiene un margen de **40%** y payback en el **Mes 7**.
> - **Caja necesaria antes de autofinanciarse:** **US$407** en el plan de `Gs. 250.000` (payback en **Mes 7**) vs. **US$552** en el de `Gs. 150.000` (sin payback en el Año 1).
> - **Tres formas concretas de mejorar el margen:**
>   1. **Vender el plan base a Gs. 250.000/mes (`US$39,56`) y dejar Gs. 150.000 solo con alcance acotado:** sube la contribución de **US$5,09 a US$20,92** (+US$15,83/cliente-mes) y baja el equilibrio de **12 a 3 clientes**.
>   2. **Conectar los cargos de Meta Cloud API a la tarjeta del Meta Business del cliente:** elimina **US$2,26/mes** de costo variable promedio (y elimina el riesgo de quiebre por picos fuera de CTWA), subiendo la contribución a **US$23,18 (59%)** y el margen al plan a **53%**.
>   3. **Estandarizar el onboarding a 1 hora y cobrar por transferencia SIPAP (0% comisión):** ahorra **US$3,18/mes** amortizados, llevando la contribución a **US$24,10 (61%)** y la ganancia operativa Año 1 de **US$2.502 a US$3.342**.
> - **Condiciones del Directorio (`founder/board.md`):** Se cumple la condición de modelar IA + Meta + onboarding/soporte + CAC antes de escalar. Queda demostrado que **Gs. 150.000/mes "todo incluido" no soporta onboarding y soporte humano intenso**, mientras **Gs. 250.000/mes** sí es financieramente sano.
> - *Aviso:* Los ingresos están expresados antes de impuestos (en Paraguay corresponde sumar IVA 10% al facturar localmente). Este análisis no constituye asesoramiento contable, fiscal ni legal; un contador debe validar estructura societaria, facturación e impuestos antes de operar.

---

## 1. Comparativa directa: Gs. 150.000/mes vs. Gs. 250.000/mes (por `client-month`)

*Conversión de referencia BCP: `Gs. 6.320 / USD`. Fuentes detalladas en [cfo-sources.md](cfo-sources.md).*

| Concepto | Gs. 150.000 (`US$23,73`) | Gs. 250.000 (`US$39,56`) |
| --- | ---: | ---: |
| **Precio mensual antes de IVA** | **US$23,73** | **US$39,56** |
| Costo directo de IA (OpenRouter, hasta 60k resp./mes) | -US$5,00 | -US$5,00 |
| Meta Cloud API (estimación 200 msg servicio sobre 1.000 gratis) | -US$2,26 | -US$2,26 |
| Soporte humano continuo (~15 min/mes) | -US$3,00 | -US$3,00 |
| Comisión pasarela de cobro (~3,5%)* | -US$1,38 | -US$1,38 |
| Onboarding humano amortizado (2,5 h = US$30 en 10 meses) | -US$3,00 | -US$3,00 |
| CAC amortizado (US$40 en 10 meses) | -US$4,00 | -US$4,00 |
| **Costo variable total por cliente-mes** | **-US$18,64** | **-US$18,64** |
| **Contribución por cliente-mes** | **US$5,09 (21%)** | **US$20,92 (53%)** |
| **Equilibrio operativo (fijos US$60/mes)** | **12 clientes** | **3 clientes** |
| **Margen neto al plan (28 clientes)** | **12%** | **47%** |
| **Resultado Año 1 operativo** | **+US$64** | **+US$2.502** |
| **Resultado Año 1 tras startup (US$350)** | **-US$286 (Pérdida)** | **+US$2.152** |
| **Mes de payback del startup** | **No recupera en Año 1** | **Mes 7** |
| **Caja máxima necesaria** | **US$552** | **US$407** |

*\*Nota: en el modelo base de `numbers.json` se aplica la comisión de US$1,38; si a Gs. 150.000 la comisión fuera exactamente 3,5% (US$0,83), la contribución subiría apenas a US$5,64 y el Año 1 seguiría por debajo del payback.*

---

## 2. Año 1 mes a mes (Plan base: Gs. 250.000/mes = US$39,56)

Fijos mensuales: **US$60/mes** (VPS/DB/Backups `US$35` + Dominio/monitoreo `US$25`; sin sueldo fijo del fundador en Año 1). Startup: **US$350**. Capacidad estimada: **60 clientes activos** por operador.

| Mes | Clientes activos | Ingresos (USD) | Costo variable | Fijos | Resultado mensual | Acumulado (tras -US$350) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | US$40 | US$19 | US$60 | -US$39 | -US$389 |
| 2 | 2 | US$79 | US$37 | US$60 | -US$18 | -US$407 |
| 3 | 4 | US$158 | US$75 | US$60 | +US$24 | -US$384 |
| 4 | 6 | US$237 | US$112 | US$60 | +US$66 | -US$318 |
| 5 | 8 | US$316 | US$149 | US$60 | +US$107 | -US$211 |
| 6 | 10 | US$396 | US$186 | US$60 | +US$149 | -US$61 |
| **7** | **13** | **US$514** | **US$242** | **US$60** | **+US$212** | **+US$150 (Payback)** |
| 8 | 16 | US$633 | US$298 | US$60 | +US$275 | +US$425 |
| 9 | 19 | US$752 | US$354 | US$60 | +US$337 | +US$763 |
| 10 | 22 | US$870 | US$410 | US$60 | +US$400 | +US$1.163 |
| 11 | 25 | US$989 | US$466 | US$60 | +US$463 | +US$1.626 |
| 12 | 28 | US$1.108 | US$522 | US$60 | +US$526 | +US$2.152 |

---

## 3. Análisis de sensibilidad (What-if)

| Escenario | Margen al plan (28 clientes) | Clientes para equilibrio | Ganancia operativa Año 1 |
| --- | ---: | ---: | ---: |
| **Base Gs. 250.000 (`US$39,56`)** | **47%** | **3** | **+US$2.502** |
| Gs. 250k · Precio -10% (`US$35,60`) | 42% | 4 | +US$1.892 |
| Gs. 250k · Volumen -20% (22 clientes mes 12) | 46% | 3 | +US$1.857 |
| Gs. 250k · Costos variables +15% (`US$21,44`) | 40% | 4 | +US$2.071 |
| **Base Gs. 150.000 (`US$23,73`)** | **12%** | **12** | **+US$64** *(bandera roja: no recupera startup)* |
| Gs. 150k · Volumen -20% | 10% | 12 | -US$93 *(pérdida)* |
| Gs. 150k · Costos variables +15% (`US$21,44`) | 1% | 27 | -US$367 *(pérdida)* |

---

## 4. Banderas rojas detectadas

1. **Gs. 150.000/mes "todo incluido" no recupera el startup en Año 1 (`-US$286`)** cuando se contabilizan onboarding, soporte y CAC reales. Solo sirve como puerta de entrada si el onboarding es casi autoservicio (≤ 30 min) y sin cargos de Meta absorbidos por Puntocode.
2. **Riesgo oculto de Meta Cloud API ("hasta 60.000 respuestas/mes"):** Desde octubre de 2026, Meta cobra **US$0,0113 por mensaje de servicio** en Paraguay a partir del mensaje **1.001/mes** fuera de la ventana gratuita de 72 h de anuncios Click-to-WhatsApp. Si un cliente de InfoCasas/portales dispara 5.000 respuestas de servicio fuera de CTWA, Meta facturaría **US$45,20** — más que todo el abono de Gs. 150.000 o Gs. 250.000. **Regla obligatoria:** los cargos de Meta por encima del cupo gratuito deben ir vinculados a la tarjeta del cliente en Meta Business (o topar mensajes de servicio fuera de CTWA).
3. **Sueldo del fundador no incluido en fijos:** Si a partir del Mes 6–12 el operador/fundador se asigna un retiro de, por ejemplo, **US$500/mes**, el punto de equilibrio a Gs. 250.000 sube de **3 a 27 clientes activos**.
