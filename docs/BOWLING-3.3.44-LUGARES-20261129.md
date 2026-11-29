# Mi Bowling 3.3.44 · Lugares (boleras y alojamientos) por competición

- Cada competición del calendario tiene «＋ Bolera y alojamiento» → pantalla de la competición con:
  - **Bolera** (propone la guardada que coincide con la sede; si no, «Nueva bolera» con el nombre de la sede).
  - **Alojamiento** con entrada, salida, nº de reserva, precio y notas de habitaciones.
  - **Otros sitios** (restaurante, parking…), y **notas de la competición** (horarios, quién conduce…).
- Cada lugar: tipo, nombre, dirección, enlace pegado de Google Maps / Apple Mapas / Waze, «Usar mi ubicación actual», teléfono (llamar con un toque) y notas.
- Botones Google / Apple / Waze: usan las coordenadas del enlace o de la ubicación; si no hay, buscan por nombre y dirección.
  Los enlaces cortos (maps.app.goo.gl) se abren tal cual en Google Maps; Waze busca por nombre y dirección.
- El calendario muestra bolera y alojamiento con sus botones dentro de la competición. «Lugares» (Calendario) es la biblioteca de sitios guardados, reutilizables entre competiciones.
- Datos en `liga32.lugares` (clave protegida: entra en copias locales y en la nube). Lógica pura en `integracion/lugares.js`.
Tests: lugares.test.cjs, lugares-browser.cjs.
