from concurrent.futures import ThreadPoolExecutor, as_completed
from ultralytics import YOLO
from prediction_methods import validar_y_parsear_datetime, recortar_imagen_explicitamente, enviar_datos_al_backend
import os

# --- CONFIGURACIÓN ---
ruta_modelo = "C:/Users/samue/Documents/Códigos/Modular/Scripts/entrenamientos/entrenamiento1/weights/best.pt"
ID_TRAMPA = 1
URL_API = "http://127.0.0.1:8000/api/counts"

imagenes = [
    "worker/2025-10-01 155203.jpg",
    "worker/2025-09-30 155203.jpg",
    "worker/2025-09-30 155203.jpg",
    "worker/2025-09-29 155203.jpg",
    "worker/2025-09-28 155203.jpg",
    "worker/2025-09-27 155203.jpg",
    "worker/2025-09-19 155203.jpg",
    "worker/2025-09-18 155203.jpg",
    "worker/2025-09-17 155203.jpg",
    "worker/2025-09-16 155203.jpg",
    "worker/2025-09-15 155203.jpg",
    "worker/2025-09-14 155203.jpg",
    "worker/2025-09-13 155203.jpg",
    "worker/2025-09-12 155203.jpg",
    "worker/2025-09-11 155203.jpg",
    "worker/2025-09-10 155203.jpg",
    "worker/2025-09-10 155203.jpg",
    "worker/2025-08-30 155203.jpg",
    "worker/2025-08-30 155203.jpg",
    "worker/2025-08-29 155203.jpg",
    "worker/2025-08-28 155203.jpg",
    "worker/2025-08-27 155203.jpg",
    "worker/2025-08-19 155203.jpg",
    "worker/2025-07-18 155203.jpg",
    "worker/2025-07-17 155203.jpg",
    "worker/2025-07-16 155203.jpg",
    "worker/2025-07-15 155203.jpg",
    "worker/2025-07-14 155203.jpg",
    "worker/2025-07-13 155203.jpg",
    "worker/2025-07-12 155203.jpg",
    "worker/2025-07-11 155203.jpg",
    "worker/2025-07-10 155203.jpg",
    "worker/2025-07-10 155203.jpg"
]

model = YOLO(ruta_modelo)

def procesar_imagen_parallel(ruta_imagen: str):
    """Procesa una sola imagen usando el modelo ya cargado."""
    nombre_archivo = os.path.basename(ruta_imagen)
    fecha = validar_y_parsear_datetime(nombre_archivo)

    if not os.path.exists(ruta_imagen):
        return f"La ruta no existe: {ruta_imagen}"
    if fecha is None:
        return f"El nombre '{nombre_archivo}' no cumple formato 'YYYY-MM-DD HHMMSS'"

    fragmentos = recortar_imagen_explicitamente(ruta_imagen, 640)
    if not fragmentos:
        return f"No se generaron fragmentos para {ruta_imagen}"

    results = model.predict(source=fragmentos, conf=0.5, verbose=False)

    conteo = {}
    for result in results:
        for box in result.boxes:
            class_id = int(box.cls[0])
            class_name = model.names[class_id].lower()
            conteo[class_name] = conteo.get(class_name, 0) + 1

    if conteo:
        enviar_datos_al_backend(URL_API, ID_TRAMPA, fecha, conteo)
        return f"Procesada {ruta_imagen} con conteo {conteo}"
    else:
        return f"No se detectaron objetos en {ruta_imagen}"

# --- EJECUCIÓN EN PARALELO ---
if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=3) as executor:
        futures = {executor.submit(procesar_imagen_parallel, img): img for img in imagenes}
        for future in as_completed(futures):
            print(future.result())