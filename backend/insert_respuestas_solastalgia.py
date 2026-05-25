from api.models import Incendio, Usuario, SolastalgiaRespuesta

bases = {
    'Ourense': [(3,4,2,3,4,2,3),(4,5,3,4,5,4,4),(2,3,1,2,3,2,2),(4,4,4,3,4,3,4),(3,2,3,3,2,3,3)],
    'Cáceres': [(5,6,5,5,6,5,6),(6,5,6,5,5,6,5),(7,6,5,6,6,6,7),(4,4,5,4,5,4,4),(5,5,4,5,5,5,5)],
    'Sevilla': [(7,7,8,7,8,7,7),(8,6,7,8,7,8,8),(6,7,6,7,6,7,6),(7,8,7,6,7,6,7),(8,8,8,7,8,7,8)],
    'A Coruña': [(2,3,2,1,3,2,2),(3,2,3,2,2,3,3),(1,2,1,2,1,2,1),(2,2,2,3,2,2,2),(3,3,2,2,3,3,2)],
    'Madrid': [(6,7,6,6,7,6,6),(7,6,7,7,6,7,7),(5,5,6,5,5,5,5),(6,6,7,6,6,6,6),(7,7,5,7,7,7,7)],
    'Valencia': [(4,5,4,4,5,4,4),(5,4,5,5,4,5,5),(4,4,3,4,4,4,4),(5,5,5,4,5,5,5),(3,4,4,3,4,3,4)],
    'Murcia': [(8,8,7,8,8,8,8),(7,8,8,7,8,7,8),(8,7,8,8,7,8,7),(7,7,7,8,7,8,7),(8,8,8,7,8,8,8)],
    'Málaga': [(3,4,3,4,4,3,3),(4,3,4,3,3,4,4),(3,3,4,3,4,3,3),(4,4,3,4,3,4,4),(3,4,4,3,4,3,4)],
    'Bizkaia': [(5,5,6,5,5,5,5),(6,6,5,6,6,6,6),(5,6,5,5,6,5,5),(6,5,6,5,5,6,5),(5,5,5,6,5,5,6)],
    'Lleida': [(2,2,3,2,2,2,2),(3,2,2,3,2,3,2),(2,3,2,2,3,2,3),(3,3,2,2,2,3,2),(2,2,2,3,2,2,3)]
}

count = 0
for incendio in Incendio.objects.all():
    provincia = incendio.provincia
    valores = bases.get(provincia, [(4,4,4,4,4,4,4)] * 5)
    for idx, vals in enumerate(valores, start=1):
        username = f"registro_{provincia.lower().replace(' ', '_')}_{idx}"
        user, created = Usuario.objects.get_or_create(
            username=username,
            defaults={
                'email': f'{username}@example.com',
                'localidad': provincia,
                'password': 'not_a_real_password'
            }
        )
        if created:
            user.set_password('Test1234!')
            user.save()
        if SolastalgiaRespuesta.objects.filter(usuario=user, incendio=incendio).exists():
            continue
        SolastalgiaRespuesta.objects.create(
            incendio=incendio,
            usuario=user,
            tristeza=vals[0],
            ansiedad=vals[1],
            apego=vals[2],
            identidad=vals[3],
            desesperacion=vals[4],
            impotencia=vals[5],
            rabia=vals[6],
            comentario=f'Comentario {idx} sobre el incendio en {provincia}. Me preocupa la situación y la sequía en la zona.'
        )
        count += 1
print(f'CREADAS {count} respuestas')
print('TOTAL RESPUESTAS', SolastalgiaRespuesta.objects.count())
print('USUARIOS TOTALES', Usuario.objects.count())
