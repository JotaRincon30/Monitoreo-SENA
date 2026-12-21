# Monitor SENA · Conflictividad nacional

Tablero de seguimiento de la conflictividad en el SENA (Servicio Nacional de Aprendizaje): alertas, mapa de riesgo de las 33 regionales y 117 centros de formación, agenda, cronología, sindicatos, actores, medios y cuentas en seguimiento.

## Cómo abrirlo

1. En línea: activa GitHub Pages en **Settings → Pages** (rama `main`, carpeta `/ (root)`) y el tablero queda en una dirección web.
2. Sin internet: descarga el repositorio (botón verde **Code** → **Download ZIP**) y descomprímelo.
3. Abre el archivo `index.html` con doble clic. Funciona sin internet.

## Qué hay en cada carpeta

| Carpeta o archivo | Qué contiene |
|---|---|
| `index.html` | La página del tablero. |
| `data/` | Los datos del tablero, uno por tema (`alertas.json`, `regionales.json`, `agenda.json`, etc.). `datos.js` los reúne para que la página los lea. |
| `css/`, `js/`, `fonts/` | Diseño, código y tipografía Work Sans. |
| `actualizar_datos.py` | Vuelve a armar `data/datos.js` después de cambiar algún `.json`. |

## Cómo actualizar los datos

1. Reemplaza o edita los archivos `.json` de la carpeta `data/`.
2. Ejecuta `python3 actualizar_datos.py`.
3. Sube los cambios al repositorio.

## Corte de esta versión

21 de diciembre de 2026, 12:45 p. m. (hora de Colombia).

## Licencias

- Tipografía Work Sans: SIL Open Font License (`fonts/OFL-LICENSE.txt`).
- Librería D3: licencia ISC (`js/d3-LICENSE.txt`).
- Límites departamentales: Natural Earth, dominio público.
