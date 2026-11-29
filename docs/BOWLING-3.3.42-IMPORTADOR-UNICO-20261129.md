# Mi Bowling 3.3.42 · Importador único de PDF y fotos en Mis bolas

## Importador único
- Nuevo «Importar PDF» (Inicio y Calendario). Se eligen uno o varios PDF y la app reconoce cada uno:
  resultados FEB tras un enfrentamiento, cuadro de enfrentamientos de la Liga, documentos FGB
  (general, parejas, series, pistas, distribución) y clasificación del Cto. España de Parejas.
- Avisa de PDF escaneados (sin texto) y de formatos aún no reconocidos.
- «Revisar» abre la vista previa del importador de siempre (nada se guarda sin confirmar). Los FGB se revisan juntos.
- Con un solo PDF reconocido se abre directamente.
- Lógica pura en `integracion/importador-pdf.js` (`MiBowlingImportador.detect`).
- Con los PDF reales: 7 de 8 reconocidos; «Clasificación equipos» aún no; la circular 6220 es escaneada.

## Mis bolas
- Las bolas sin foto propia muestran la del catálogo completo (solo se muestra; no se guarda en el móvil).

Tests: importador-unico-browser, catalogo-local-fotos-browser (ampliado).
