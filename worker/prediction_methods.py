from PIL import Image
from ultralytics import YOLO
import os
from datetime import datetime
import requests
import json

def validar_y_parsear_datetime(nombre_archivo: str):
    """Valida si el nombre de un archivo coincide con el formato 'YYYY-MM-DD HHMMSS'."""
    formato_esperado = "%Y-%m-%d %H%M%S"
    try:
        nombre_base = os.path.splitext(nombre_archivo)[0]
        return datetime.strptime(nombre_base, formato_esperado)
    except ValueError:
        return None

def recortar_imagen_explicitamente(ruta_imagen: str, tamano_maximo: int = 640):
    """Recorta una imagen en fragmentos y los devuelve como lista de objetos PIL."""
    try:
        imagen_original = Image.open(ruta_imagen)
        if imagen_original.mode != 'RGB':
            imagen_original = imagen_original.convert('RGB')
    except IOError:
        print(f"Error: No se pudo abrir la imagen en la ruta: {ruta_imagen}")
        return []

    ancho, alto = imagen_original.size
    fragmentos = []
    for y in range(0, alto, tamano_maximo):
        for x in range(0, ancho, tamano_maximo):
            caja = (x, y, min(x + tamano_maximo, ancho), min(y + tamano_maximo, alto))
            recorte = imagen_original.crop(caja)
            if recorte.width > 0 and recorte.height > 0:
                fragmentos.append(recorte)
    return fragmentos

def enviar_datos_al_backend(url_api: str, id_trampa: int, fecha_conteo: datetime, conteo_objetos: dict):
    """Envía los resultados de la predicción al backend."""
    payload = {
        "idtrap": id_trampa,
        "counted_at": fecha_conteo.isoformat(),
        "counts": conteo_objetos,
        "source": "prediction_script_v1.0"
    }

    print("\n" + "="*40)
    print("Enviando datos al backend...")
    print(f"URL: {url_api}")
    print(f"Datos: {json.dumps(payload, indent=2)}")

    try:
        response = requests.post(url_api, json=payload)
        if response.status_code == 200:
            print("¡Datos guardados exitosamente!")
            print("Respuesta:", response.json())
        else:
            print(f"Error {response.status_code}: {response.text}")
    except requests.exceptions.ConnectionError:
        print(f"No se pudo conectar al backend en {url_api}")
    except Exception as e:
        print(f"Error inesperado: {e}")
    print("="*40)

def procesar_imagen(ruta_imagen: str, ruta_modelo: str, id_trampa: int, url_api: str):
    """Procesa una sola imagen: valida, recorta, predice y envía resultados."""
    nombre_archivo = os.path.basename(ruta_imagen)
    fecha = validar_y_parsear_datetime(nombre_archivo)

    if not os.path.exists(ruta_imagen):
        print(f"La ruta no existe: {ruta_imagen}")
        return
    if fecha is None:
        print(f"El nombre '{nombre_archivo}' no cumple formato 'YYYY-MM-DD HHMMSS'")
        return

    fragmentos = recortar_imagen_explicitamente(ruta_imagen, 640)
    if not fragmentos:
        print("No se generaron fragmentos.")
        return

    model = YOLO(ruta_modelo)
    results = model.predict(source=fragmentos, conf=0.5)

    conteo = {}
    for result in results:
        for box in result.boxes:
            class_id = int(box.cls[0])
            class_name = model.names[class_id].lower()
            conteo[class_name] = conteo.get(class_name, 0) + 1

    if conteo:
        print("Conteo final:", conteo)
        enviar_datos_al_backend(url_api, id_trampa, fecha, conteo)
    else:
        print("No se detectaron objetos.")