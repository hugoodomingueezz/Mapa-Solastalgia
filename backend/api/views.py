from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.authtoken.models import Token
from django.contrib.auth.hashers import make_password
from django.contrib.auth import authenticate, login, logout

from django.views.decorators.csrf import csrf_exempt




from .models import Usuario, Incendio, SolastalgiaRespuesta
from .serializers import UsuarioSerializer, IncendioSerializer, SolastalgiaRespuestaSerializer


# -----------------------------
# REGISTRO
# -----------------------------
@api_view(['POST'])
def registro(request):
    data = request.data

    if Usuario.objects.filter(username=data.get("username")).exists():
        return Response({"error": "El usuario ya existe"}, status=400)

    user = Usuario.objects.create(
        username=data.get("username"),
        email=data.get("email"),
        localidad=data.get("localidad"),
        password=make_password(data.get("password")),
        is_admin=False  # Siempre False para nuevos usuarios
    )

    return Response(UsuarioSerializer(user).data, status=201)


# -----------------------------
# LOGIN
# -----------------------------

@api_view(['POST'])
@csrf_exempt
def login_view(request):
    print("RECIBIDO:", request.data)

    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(request, username=username, password=password)

    if user is None:
        return Response({"error": "Credenciales incorrectas"}, status=400)

    login(request, user)
    
    # Obtener o crear token
    token, created = Token.objects.get_or_create(user=user)
    
    return Response({
        "ok": True, 
        "mensaje": "Login correcto",
        "token": token.key,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "localidad": user.localidad,
            "is_admin": user.is_admin,
        }
    }, status=200)







# -----------------------------
# LOGOUT
# -----------------------------
@api_view(['POST'])
def logout_view(request):
    logout(request)
    return Response({"mensaje": "Sesión cerrada"})


# -----------------------------
# USUARIO ACTUAL
# -----------------------------
@api_view(['GET'])
def usuario_actual(request):
    if not request.user.is_authenticated:
        return Response({"error": "No autenticado"}, status=401)

    user = request.user

    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "localidad": user.localidad,
        "is_admin": user.is_admin,
    })


# -----------------------------
# LISTA DE INCENDIOS
# -----------------------------
class IncendioListView(APIView):
    def get(self, request):
        incendios = Incendio.objects.all()
        serializer = IncendioSerializer(incendios, many=True)
        return Response(serializer.data)


# -----------------------------
# CREAR RESPUESTA DE SOLASTALGIA
# -----------------------------
class SolastalgiaCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        incendio_id = request.data.get("incendio_id")

        try:
            incendio = Incendio.objects.get(id=incendio_id)
        except Incendio.DoesNotExist:
            return Response({"error": "Incendio no encontrado"}, status=404)

        if user.localidad.lower() != incendio.provincia.lower():
            return Response(
                {"error": "No puedes rellenar este formulario porque no eres de la zona"},
                status=403
            )

        # Verificar si ya respondió
        if SolastalgiaRespuesta.objects.filter(usuario=user, incendio=incendio).exists():
            return Response(
                {"error": "Ya has respondido este formulario"},
                status=400
            )

        # Crear un nuevo diccionario con los datos
        data = {
            "usuario": user.id,
            "incendio": incendio.id,
            "tristeza": request.data.get("tristeza"),
            "ansiedad": request.data.get("ansiedad"),
            "apego": request.data.get("apego"),
            "identidad": request.data.get("identidad"),
            "comentario": request.data.get("comentario", "")
        }

        serializer = SolastalgiaRespuestaSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)

        return Response(serializer.errors, status=400)


# LISTAR RESPUESTAS DE UN INCENDIO
# ---------
class SolastalgiaListView(APIView):
    def get(self, request, incendio_id):
        try:
            incendio = Incendio.objects.get(id=incendio_id)
        except Incendio.DoesNotExist:
            return Response({"error": "Incendio no encontrado"}, status=404)

        respuestas = SolastalgiaRespuesta.objects.filter(incendio=incendio).select_related('usuario')
        
        if respuestas.exists():
            # Calcular media de emociones
            media_tristeza = sum(r.tristeza for r in respuestas) / len(respuestas)
            media_ansiedad = sum(r.ansiedad for r in respuestas) / len(respuestas)
            media_apego = sum(r.apego for r in respuestas) / len(respuestas)
            media_identidad = sum(r.identidad for r in respuestas) / len(respuestas)
            media_desesperacion = sum(r.desesperacion for r in respuestas) / len(respuestas)
            media_impotencia = sum(r.impotencia for r in respuestas) / len(respuestas)
            media_rabia = sum(r.rabia for r in respuestas) / len(respuestas)
            media_general = (
                media_tristeza + media_ansiedad + media_apego + media_identidad +
                media_desesperacion + media_impotencia + media_rabia
            ) / 7
        else:
            media_tristeza = media_ansiedad = media_apego = media_identidad = 0
            media_desesperacion = media_impotencia = media_rabia = media_general = 0

        serializer = SolastalgiaRespuestaSerializer(respuestas, many=True)
        
        return Response({
            "total_respuestas": respuestas.count(),
            "medias": {
                "tristeza": round(media_tristeza, 2),
                "ansiedad": round(media_ansiedad, 2),
                "apego": round(media_apego, 2),
                "identidad": round(media_identidad, 2),
                "desesperacion": round(media_desesperacion, 2),
                "impotencia": round(media_impotencia, 2),
                "rabia": round(media_rabia, 2),
                "general": round(media_general, 2)
            },
            "respuestas": serializer.data
        })


# -----------------------------
# CREAR INCENDIO (SOLO ADMIN)
# -----------------------------
class CrearIncendioView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if not user.is_admin:
            return Response({"error": "No tienes permisos de administrador"}, status=403)

        data = request.data
        
        try:
            incendio = Incendio.objects.create(
                nombre=data.get("nombre"),
                descripcion=data.get("descripcion", ""),
                provincia=data.get("provincia"),
                fecha=data.get("fecha"),
                latitud=float(data.get("latitud")),
                longitud=float(data.get("longitud")),
                intensidad=data.get("intensidad"),
                superficie_ha=float(data.get("superficie_ha", 0))
            )
            serializer = IncendioSerializer(incendio)
            return Response(serializer.data, status=201)
        except Exception as e:
            return Response({"error": str(e)}, status=400)


# -----------------------------
# ELIMINAR INCENDIO (SOLO ADMIN)
# -----------------------------
class EliminarIncendioView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, incendio_id):
        user = request.user

        if not user.is_admin:
            return Response({"error": "No tienes permisos de administrador"}, status=403)

        try:
            incendio = Incendio.objects.get(id=incendio_id)
            incendio.delete()
            return Response({"mensaje": "Incendio eliminado correctamente"}, status=200)
        except Incendio.DoesNotExist:
            return Response({"error": "Incendio no encontrado"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=400)


# -----------------------------
# LISTAR TODOS LOS INCENDIOS (ADMIN)
# -----------------------------
class IncendioListAdminView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if not user.is_admin:
            return Response({"error": "No tienes permisos de administrador"}, status=403)

        incendios = Incendio.objects.all().order_by('-fecha')
        serializer = IncendioSerializer(incendios, many=True)
        return Response(serializer.data)
