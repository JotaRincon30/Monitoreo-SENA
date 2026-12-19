# Regenera data/datos.js a partir de los archivos .json de la carpeta data.
# Uso: python3 actualizar_datos.py
import json, os
base = os.path.dirname(os.path.abspath(__file__))
carpeta = os.path.join(base, 'data')
datos = {}
for nombre in sorted(os.listdir(carpeta)):
    if nombre.endswith('.json'):
        with open(os.path.join(carpeta, nombre), encoding='utf-8') as f:
            datos[nombre[:-5]] = json.load(f)
with open(os.path.join(carpeta, 'datos.js'), 'w', encoding='utf-8') as f:
    f.write('window.MS_DATOS = ' + json.dumps(datos, ensure_ascii=False) + ';\n')
print('data/datos.js actualizado con', len(datos), 'conjuntos de datos')
