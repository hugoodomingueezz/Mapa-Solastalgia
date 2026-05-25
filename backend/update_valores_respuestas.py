import os
import random
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from api.models import Incendio, SolastalgiaRespuesta

def normalize_value(value):
    return value if value >= 5 else random.randint(5, 10)


def normalize_values(vals):
    return tuple(normalize_value(v) for v in vals)

valores_por_provincia = {
    'Ourense': [
        (3, 8, 5, 2, 6, 4, 9),
        (1, 4, 7, 6, 2, 3, 5),
        (6, 5, 2, 9, 3, 7, 4),
        (4, 3, 6, 8, 5, 2, 7),
        (2, 9, 4, 3, 7, 5, 6),
    ],
    'Cáceres': [
        (9, 4, 6, 8, 5, 7, 3),
        (6, 7, 10, 4, 8, 6, 9),
        (5, 8, 5, 9, 7, 4, 6),
        (10, 6, 7, 5, 9, 8, 4),
        (3, 5, 8, 6, 4, 9, 7),
        (7, 9, 6, 4, 8, 5, 10),
        (8, 6, 4, 10, 6, 7, 5),
    ],
    'Sevilla': [
        (10, 9, 8, 7, 10, 9, 8),
        (7, 10, 9, 8, 9, 8, 10),
        (9, 8, 10, 9, 8, 10, 9),
        (8, 9, 7, 10, 9, 8, 10),
        (10, 8, 9, 7, 10, 9, 8),
    ],
    'A Coruña': [
        (1, 2, 2, 3, 1, 2, 1),
        (2, 1, 3, 1, 2, 1, 2),
        (1, 3, 1, 2, 1, 3, 2),
        (2, 2, 1, 2, 2, 1, 3),
        (1, 2, 2, 1, 3, 2, 1),
    ],
    'Madrid': [
        (9, 5, 7, 8, 9, 6, 7),
        (6, 9, 8, 5, 7, 10, 6),
        (8, 6, 5, 9, 8, 7, 9),
        (7, 8, 9, 6, 7, 8, 5),
        (5, 7, 6, 10, 6, 9, 8),
    ],
    'Valencia': [
        (5, 10, 3, 6, 4, 8, 2),
        (4, 6, 8, 3, 7, 5, 9),
        (8, 5, 4, 9, 6, 3, 7),
        (6, 4, 9, 5, 8, 2, 6),
        (7, 3, 6, 8, 5, 7, 4),
    ],
    'Murcia': [
        (10, 9, 10, 8, 10, 9, 8),
        (8, 10, 9, 10, 9, 10, 8),
        (9, 8, 10, 9, 8, 10, 9),
        (8, 9, 8, 10, 9, 8, 10),
        (10, 9, 8, 9, 10, 8, 9),
    ],
    'Málaga': [
        (2, 10, 4, 7, 3, 9, 6),
        (6, 3, 9, 4, 7, 5, 10),
        (5, 8, 2, 9, 6, 4, 7),
        (9, 4, 7, 5, 10, 6, 3),
        (4, 7, 8, 3, 5, 10, 6),
    ],
    'Bizkaia': [
        (7, 5, 9, 6, 10, 4, 8),
        (6, 9, 5, 8, 7, 10, 6),
        (10, 6, 7, 5, 8, 9, 4),
        (5, 8, 6, 10, 6, 5, 9),
        (8, 7, 4, 9, 5, 8, 6),
    ],
    'Lleida': [
        (2, 4, 2, 3, 2, 1, 3),
        (3, 2, 1, 4, 2, 3, 2),
        (1, 3, 3, 2, 1, 2, 4),
        (2, 2, 4, 1, 3, 2, 2),
        (3, 1, 2, 3, 2, 4, 1),
    ],
}

count = 0
for incendio in Incendio.objects.all():
    valores = valores_por_provincia.get(incendio.provincia)
    if not valores:
        continue
    respuestas = list(SolastalgiaRespuesta.objects.filter(incendio=incendio, usuario__username__startswith='registro_').order_by('id'))
    for respuesta, vals in zip(respuestas, valores):
        t, a, p, i, d, im, r = normalize_values(vals)
        respuesta.tristeza = t
        respuesta.ansiedad = a
        respuesta.apego = p
        respuesta.identidad = i
        respuesta.desesperacion = d
        respuesta.impotencia = im
        respuesta.rabia = r
        respuesta.save()
        count += 1

print(f'Valores actualizados en {count} respuestas')
