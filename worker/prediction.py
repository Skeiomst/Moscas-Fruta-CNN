from concurrent.futures import ThreadPoolExecutor, as_completed
from ultralytics import YOLO
from prediction_methods import validar_y_parsear_datetime, recortar_imagen_explicitamente, enviar_datos_al_backend
import os

# --- CONFIGURACIÓN ---
ruta_modelo = "C:/Users/samue/Documents/Códigos/Modular/Scripts/entrenamientos/entrenamiento1/weights/best.pt"
ID_TRAMPA = 1
URL_API = "http://127.0.0.1:8000/api/counts"

imagenes = [
    "./2025-10-06 223503.jpg",
    "./2025-10-06 223501.jpg",
    "./2025-10-06 223502.jpg"
]


def procesar_imagen_parallel(ruta_imagen: str):
    """Procesa una sola imagen usando el modelo ya cargado."""
    model = YOLO(ruta_modelo)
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