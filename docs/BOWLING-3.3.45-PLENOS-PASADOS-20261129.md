# Mi Bowling 3.3.45 · Entradas y plenos: pocket y plenos pasados

Nueva tarjeta «Entradas y plenos» en Estadísticas → General (respeta el filtro de bola y periodo):
- Pocket 1–3 (diestro; 1–2 zurdo): entradas, plenos y % que acaban en pleno.
- Pasada 1–2: bolas marcadas con «Entró 1–2»; **plenos pasados** (cruce que fue pleno), % y sin pleno.
- Sin entrada: canal o bolo 1 en pie (nunca pocket).
- «Pocket + pasados»: entradas buenas más plenos pasados sobre el total.
- «De tus N plenos, M fueron pasados (x%)».
- Bolos que quedan tras pocket sin pleno (los más repetidos; solo con anotación por bolos).
Reglas de pocket sin cambios. Lógica en integracion/pocket-entrada-real.js (campos nuevos; los antiguos se conservan).
Tests: pocket-entrada-real.test (plenos pasados, zurdos, anotación por cantidad), pocket-entrada-real-browser (tarjeta).
