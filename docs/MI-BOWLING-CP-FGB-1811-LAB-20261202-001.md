# MI-BOWLING-CP-FGB-1811-LAB-20261202-001

Estado: LAB implementado, pruebas de lógica e integración de funciones JavaScript PASS; homologación navegador pendiente. NO GO publicación.
Base main 3.3.48: c4573806b9ac77dde6847b8f1d3468f8c3feebd7.
Rama: lab/calendario-fgb-1811-20261202.
HEAD funcional verificado: 299326b7e90bf98e1eae47e2346ed361b4242b85.
Fuente: Federación Galega de Bolos, calendario provisional 18/11/2026, 2 páginas. SHA256 PDF d7130d3605a468a716b836b8e5909beaa8e512b3f7e98c249a1d5bb11a72a803. No se subió el PDF.

## Diferencia real
31 eventos (10 gallegos, 21 nacionales); 30 idénticos y un cambio en FGB-2627-13: 02–03/01/2027 → 09–10/01/2027. IDs y las tres sedes de Liga Nacional sin indicar se conservan. Se conserva capa de Circular FEB 6249, incluida sede femenina Torrevieja. Se actualiza fecha de fuente. El calendario existente muestra el control plegable de Máster/Selección, sin duplicar calendario.

## Reglas y límites
Máster: 12 partidas/2 torneos Santa Cristina, 12/2 Arenal, 6/1 Vilagarcía; no sumar el propio Máster para sus requisitos previos. 20 plazas masculinas, 12 femeninas, renuncias/excepciones según fuente. Selección: 38 partidas contando Máster; mínimos por sede 12/12/6 y participación en Máster. Control orientativo, no certifica clasificación, club, validez federativa ni convocatoria. Fuente del cálculo: sesiones propias oficiales completas, identificadas por fecha, nombre y sede; coincidencias ambiguas no computan. Entrenamientos, nacionales, partidas incompletas/excluidas y duplicados por ID no cuentan. No sumar PDF federativos para evitar doble conteo. No añade claves ni escrituras a almacenamiento; no lee datos reales en LAB.

## Evidencias ejecutadas
- JavaScript V8: sintaxis de aplicación, calendario y SW, equivalencia JSON/script, 31/10/21, solo evento 13 distinto, capa Torrevieja, 6 casos sintéticos (30, 38 con Máster, exclusiones, ambigüedad, torneos distintos, mínimos por sede): PASS.
- Segunda lectura desde el HEAD funcional: ejecución del bloque exacto calendarView y funciones asociadas con dependencias simuladas y datos ficticios: 10 comprobaciones PASS (fecha antigua/nueva, simultaneidad, contador, bolera, filtros nacional/personal, inmutabilidad, circular oficial, 77 recursos SW y 74 hashes idénticos).
- Hashes de calendario y app originales verificados contra SW; actualizados 3 registros de los 77, 74 intactos; nombre caché LAB nuevo. Suite Node preparada: tests/calendario-fgb-1811.test.cjs, no ejecutada bajo Node en checkout completo.
- No hay run CI constatado para HEAD funcional; Chromium/WebKit, offline real, Safari físico y regresión completa no ejecutados. Contenedor sin acceso directo a GitHub; workflow histórico registry-compact-lab restringido a ramas históricas. El test histórico resultados-fgb-browser.cjs contiene fecha antigua 02/01/2027 y requiere revisar los PDF de series antes de modificarlo. No se alteró ese test ni sus fixtures.
- Diff funcional: cinco archivos, cinco commits, main inalterado; no merge, PR, deploy ni acceso a datos personales. Rama LAB nueva desde main porque la rama de calendario de noviembre es ancestro con 219 commits posteriores; preservada intacta.

Siguiente: homologar exactamente este LAB, actualizar únicamente la expectativa/fixture de fecha si se confirma nueva serie federativa, ejecutar Node y Chromium/WebKit con datos ficticios, verificar offline y conservación de almacenamiento; no publicar sin autorización expresa.
