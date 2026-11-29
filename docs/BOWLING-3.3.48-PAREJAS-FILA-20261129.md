# Mi Bowling 3.3.48 · Clasificación de parejas: fila errónea señalada

Problema (captura del usuario 29/11/2026): al guardar la clasificación salía «Revisa posiciones, categorías y bolos (0–7200)» sin decir qué fila.
- El lector tomaba la fecha de cabecera «28 Y 29 NOV 2026» como una fila (posición 28, bolos 2026). Ahora las líneas con mes y número se ignoran.
- Al guardar, si una fila falla, se marca en rojo, se lleva a la vista y se indica el motivo: falta categoría, bolos vacíos o fuera de 0–7200, posición no válida o repetida, o falta el nombre; con el cursor en el campo a corregir. Se puede desmarcar «Incl.».
- Bolos vacíos ya no se guardan como 0.
Tests: parejas-2026-clasificacion.test (fecha, fila y motivo), parejas-2026-pdf-browser.
