# Mi Bowling 3.3.47 · Gastos de cada competición

Decisiones del usuario: solo sus gastos (sin repartos), sin fotos de tickets, separando lo del club.

- En cada competición (Calendario → «＋ Bolera, alojamiento y gastos») hay una tarjeta «Gastos».
- Cada gasto: tipo (alojamiento, combustible, peajes y parking, avión/tren/bus, comidas, inscripción, líneas y partidas, material, otros), importe, concepto, fecha y quién paga:
  - **Lo pago yo** (gasto propio).
  - **Adelanto**: lo pago yo y me lo devuelve el club → «Pendiente» hasta marcar «Cobrado».
  - **Lo paga el club** (se registra, no cuesta).
- Resumen por competición: total, me cuesta, club y por cobrar. El calendario muestra «Gastos X € · pendiente del club Y €».
- Pantalla «Gastos» (desde Lugares o «Temporada»): por temporada (septiembre–agosto), lo que me cuesta, lo que paga el club, lo pendiente de cobrar (marcable), por tipo y por competición.
- Importes en céntimos. Datos en `liga32.lugares.events[id].gastos` (copias y nube). Lógica en `integracion/gastos.js`.
Tests: gastos.test.cjs, gastos-browser.cjs.
