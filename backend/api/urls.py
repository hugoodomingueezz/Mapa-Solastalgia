from django.urls import path
from .views import (
    registro,
    login_view,
    logout_view,
    usuario_actual,
    IncendioListView,
    SolastalgiaCreateView,
    SolastalgiaListView,
    CrearIncendioView,
    EliminarIncendioView,
    IncendioListAdminView
)

urlpatterns = [
    path("registro/", registro),
    path("login/", login_view),
    path("logout/", logout_view),
    path("usuario/", usuario_actual),
    path("incendios_es/", IncendioListView.as_view()),
    path("incendios_admin/", IncendioListAdminView.as_view()),
    path("incendios_crear/", CrearIncendioView.as_view()),
    path("incendios_eliminar/<int:incendio_id>/", EliminarIncendioView.as_view()),
    path("solastalgia/", SolastalgiaCreateView.as_view()),
    path("solastalgia/<int:incendio_id>/", SolastalgiaListView.as_view()),
]
