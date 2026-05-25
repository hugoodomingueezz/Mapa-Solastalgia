from api.models import Usuario, SolastalgiaRespuesta

nombres = [
    'Manolo Garcia', 'Ana Lopez', 'Marta Perez', 'Carlos Fernandez', 'Lucia Morales',
    'Diego Sanchez', 'Elena Romero', 'Pablo Ruiz', 'Laura Torres', 'Sergio Diaz',
    'Carla Navarro', 'Javier Soto', 'Raquel Mendez', 'Alberto Molina', 'Silvia Jimenez',
    'Andres Ramos', 'Patricia Ortega', 'Joaquin Vega', 'Irene Castillo', 'Marta Herrera',
    'Hugo Cruz', 'Berta Alonso', 'Antonio Campos', 'Sonia Leon', 'Miguel Navarro',
    'Claudia Serrano', 'Raul Aguilar', 'Ana Beltran', 'David Prieto', 'Natalia Rojas',
    'Javier Medina', 'Beatriz Fuentes', 'Victor Cano', 'Paula Castro', 'Luis Delgado',
    'Sonia Marquez', 'Marcos Vidal', 'Alicia Blasco', 'Alba Marin', 'Fernando Soler',
    'Teresa Perez', 'Daniel Bravo', 'Nuria Casas', 'Oscar Dominguez', 'Sara Varela',
    'Mario Pineda', 'Noelia Herrero', 'Ivan Prado', 'Carmen Silva', 'Esteban Rubio'
]

comentarios = [
    'Me senti mal al ver el monte que siempre paseo lleno de ceniza.',
    'No pude reconocer el paisaje de mi pueblo tras el incendio.',
    'Es duro ver la montana que cuidamos quemada, pero quiero ayudar a recuperarla.',
    'Me entristecio ver las casas cercanas afectadas y la gente preocupada.',
    'Mi familia llevaba anos pasando fines de semana aqui y ahora esta todo cambiado.',
    'Quede preocupado al ver el humo y la tierra negra donde antes habia flores.',
    'Vi a mis vecinos muy afectados, no era facil ver la zona asi.',
    'Pense en los ninos que jugaban aqui y ahora el terreno esta danado.',
    'Se me rompio el corazon al ver la carretera cubierta de ceniza.',
    'Aunque no fui de los mas afectados, me dolio algo cercano.',
    'Senti nostalgia al recordar los paseos que hacia por esos alrededores.',
    'Me fui a casa con la sensacion de que algo muy querido se ha perdido.',
    'La imagen del bosque quemado me hizo reflexionar sobre el cambio climatico.',
    'Recorde las barbacoas con amigos y ahora el paisaje esta totalmente distinto.',
    'No me esperaba ver tantos arboles destruidos, fue impactante.',
    'En el pueblo todos comentan lo triste que ha quedado el monte.',
    'Camine por la zona tras el fuego y senti una mezcla de pena y rabia.',
    'Me vinieron recuerdos de mi infancia al ver el lugar quemado.',
    'La carretera parecia otra, el olor a humo se me quedo en la ropa.',
    'Vi el valle cubierto de ceniza y no pude evitar sentirme inquieto.',
    'He visto muchas veces ese paisaje y ahora parece irreconocible.',
    'No es solo el fuego, es el silencio que dejo atras lo que mas me afecto.',
    'Mis amigos tambien estan tristes porque este sitio era muy especial para nosotros.',
    'Me senti mal, pero tambien con ganas de apoyar a los vecinos de la zona.',
    'El olor a quemado todavia esta en el aire y eso me hace recordar lo vivido.',
    'Pense en el trabajo de tanta gente que ahora tendra que recomponer todo.',
    'Me costo reconocer el camino de siempre con tanta destruccion.',
    'Lo vi con calma y me di cuenta de cuanto extranamos esa zona verde.',
    'No fue un dia feliz, pero sirvio para valorar mas el entorno.',
    'El monte era un sitio tranquilo y verlo asi me dejo inquieto.',
    'Conocer el dano me hizo pensar en como proteger el entorno en el futuro.',
    'Habia muchos recuerdos en ese lugar y ahora todo esta muy cambiado.',
    'Me entristece, pero se que hay gente trabajando para que vuelva a florecer.',
    'Al ver el terreno quemado, me puse a recordar las rutas que hacia alli.',
    'Aun siendo un poco lejos, conocia bien esa zona y me impacto.',
    'No puedo dejar de pensar en los animales y plantas que se han perdido.',
    'Hay una mezcla de tristeza y esperanza de que se recupere con tiempo.',
    'Vi a varias personas limpiar y eso me dio algo de animo.',
    'Para mi era un lugar de descanso, ahora lo veo distinto y me duele.',
    'Siembra tristeza ver el humo y la ceniza, pero confio en que se recupere.',
    'El paisaje solia ser bonito y ahora tiene un aspecto muy triste.',
    'La gente del pueblo esta unida, y eso ayuda en estos momentos dificiles.',
    'No es solo el fuego, es la sensacion de perdida de algo muy nuestro.',
    'Al hablar con vecinos, todos coincidimos en que esto nos afecta a todos.',
    'Vi como cambiaron los caminos y me costo aceptar la nueva realidad.',
    'Espero que pronto podamos volver a disfrutar de este lugar.',
    'Cuando paseo por la zona, hay un silencio que antes no existia.',
    'Siento pena, pero tambien ganas de colaborar en la recuperacion.',
    'La pagina del incendio se siente mas real cuando lo ves de cerca.',
    'Me entristecio ver como el fuego tomo zonas que creiamos seguras.'
]

usuarios = list(Usuario.objects.filter(username__startswith='registro_').order_by('username'))
if len(usuarios) != len(nombres):
    raise ValueError(f'Número de usuarios esperados {len(nombres)}, encontrados {len(usuarios)}')

for usuario, nombre, comentario in zip(usuarios, nombres, comentarios):
    nombre_split = nombre.split(' ', 1)
    usuario.first_name = nombre_split[0]
    usuario.last_name = nombre_split[1] if len(nombre_split) > 1 else ''
    usuario.save()

    respuestas = SolastalgiaRespuesta.objects.filter(usuario=usuario)
    for respuesta in respuestas:
        respuesta.comentario = comentario
        respuesta.save()

print(f'Actualizados {len(usuarios)} usuarios y {SolastalgiaRespuesta.objects.filter(usuario__username__startswith="registro_").count()} comentarios.')
