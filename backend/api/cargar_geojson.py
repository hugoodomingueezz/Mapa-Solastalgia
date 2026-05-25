import json
from .models import Incendio

def cargar_incendios_desde_geojson(ruta="api/data/incendios_2025.geojson"):
    print("Cargando incendios desde:", ruta)
    with open(ruta, "r", encoding="utf-8") as f:
        data = json.load(f)

    for feature in data["features"]:
        props = feature["properties"]
        lon, lat = feature["geometry"]["coordinates"]

        Incendio.objects.create(
            nombre=props["nombre"],
            descripcion=f"Incendio en {props['provincia']}",
            provincia=props["provincia"],
            fecha=props["fecha"],
            latitud=lat,
            longitud=lon,
            intensidad=props["intensidad"],       # alta / media / baja
            superficie_ha=props["superficie_ha"]  # número
        )

    print("🔥 Incendios cargados correctamente en la base de datos.")

