from rest_framework import serializers
from .models import Usuario, Incendio, SolastalgiaRespuesta


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ["id", "username", "email", "localidad"]


class SolastalgiaRespuestaSerializer(serializers.ModelSerializer):
    autor = serializers.SerializerMethodField()
    localidad = serializers.CharField(source="usuario.localidad", read_only=True)

    class Meta:
        model = SolastalgiaRespuesta
        fields = [
            "id", "incendio", "usuario", "tristeza", "ansiedad", "apego", "identidad",
            "desesperacion", "impotencia", "rabia",
            "comentario", "fecha", "autor", "localidad"
        ]
        read_only_fields = ["id", "fecha", "autor", "localidad"]

    def get_autor(self, obj):
        nombre = obj.usuario.get_full_name()
        return nombre if nombre else obj.usuario.username


class IncendioSerializer(serializers.ModelSerializer):
    solastalgia = serializers.SerializerMethodField()

    class Meta:
        model = Incendio
        fields = ["id", "nombre", "descripcion", "provincia", "latitud", "longitud","intensidad", "superficie_ha",  "fecha", "solastalgia"]

    def get_solastalgia(self, obj):
        respuestas = obj.respuestas.all()

        if not respuestas.exists():
            return {
                "media_tristeza": None,
                "media_ansiedad": None,
                "media_apego": None,
                "media_identidad": None,
                "media_desesperacion": None,
                "media_impotencia": None,
                "media_rabia": None,
                "n_respuestas": 0,
                "comentarios": []
            }

        return {
            "media_tristeza": round(sum(r.tristeza for r in respuestas) / len(respuestas), 1),
            "media_ansiedad": round(sum(r.ansiedad for r in respuestas) / len(respuestas), 1),
            "media_apego": round(sum(r.apego for r in respuestas) / len(respuestas), 1),
            "media_identidad": round(sum(r.identidad for r in respuestas) / len(respuestas), 1),
            "media_desesperacion": round(sum(r.desesperacion for r in respuestas) / len(respuestas), 1),
            "media_impotencia": round(sum(r.impotencia for r in respuestas) / len(respuestas), 1),
            "media_rabia": round(sum(r.rabia for r in respuestas) / len(respuestas), 1),
            "n_respuestas": len(respuestas),
            "comentarios": [
                {
                    "autor": r.usuario.get_full_name() or r.usuario.username,
                    "localidad": r.usuario.localidad,
                    "comentario": r.comentario,
                    "fecha": r.fecha
                }
                for r in respuestas
            ]
        }
