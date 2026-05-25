from django.db import models
from django.contrib.auth.models import AbstractUser


# -----------------------------
# USUARIO EXTENDIDO
# -----------------------------
class Usuario(AbstractUser):
    localidad = models.CharField(max_length=100)
    is_admin = models.BooleanField(default=False)

    def __str__(self):
        return self.username


# -----------------------------
# INCENDIO
# -----------------------------
class Incendio(models.Model):
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True)
    provincia = models.CharField(max_length=100)
    fecha = models.DateField()

    latitud = models.FloatField()
    longitud = models.FloatField()

    intensidad = models.CharField(max_length=10)  # alta, media, baja
    superficie_ha = models.FloatField(default=0.0)

    def __str__(self):
        return self.nombre




# -----------------------------
# RESPUESTA DE SOLASTALGIA
# -----------------------------
class SolastalgiaRespuesta(models.Model):
    incendio = models.ForeignKey(
        Incendio,
        on_delete=models.CASCADE,
        related_name="respuestas"
    )
    usuario = models.ForeignKey(
        Usuario,
        on_delete=models.CASCADE
    )

    # Variables emocionales
    tristeza = models.IntegerField()   # 0-10
    ansiedad = models.IntegerField()   # 0-10
    apego = models.IntegerField()      # 0-10
    identidad = models.IntegerField()  # 0-10
    desesperacion = models.IntegerField(default=5)   # 0-10
    impotencia = models.IntegerField(default=5)      # 0-10
    rabia = models.IntegerField(default=5)           # 0-10

    # Comentario tipo "publicación"
    comentario = models.TextField(blank=True)

    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Solastalgia de {self.usuario.username} en {self.incendio.nombre}"
