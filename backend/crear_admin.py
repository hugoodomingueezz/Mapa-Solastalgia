import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from api.models import Usuario

# Verificar si el usuario admin ya existe
if Usuario.objects.filter(username='admin').exists():
    print("El usuario admin ya existe")
else:
    # Crear el usuario admin
    admin = Usuario.objects.create_user(
        username='admin',
        password='admin',
        email='admin@solastalgia.com',
        localidad='Admin',
        is_admin=True
    )
    print(f"Usuario admin creado exitosamente: {admin.username}")
