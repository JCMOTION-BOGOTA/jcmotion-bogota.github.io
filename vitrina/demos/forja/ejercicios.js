/* Catálogo de ejercicios del gimnasio (demo de JC Motion).
   Cada familia tiene un movimiento base (mov) que anima la figura 3D, y cada variante
   le pone el implemento: barra, barraZ, manc (mancuernas), kb (pesa rusa), disco, polea,
   cuerda (polea con cuerda), maquina, smith, cuerpo (peso corporal) o banda.
   Formato: [grupo, familia, mov, [3 consejos], [[id, nombre, implemento, opciones], ...]] */
window.EJERCICIOS = [
  /* ---------- PECHO ---------- */
  ['Pecho', 'Press plano', 'press', ['Escápulas juntas y pegadas al banco, pies firmes en el piso', 'Baja hasta la mitad del pecho, controlando', 'Codos a unos 45°, no abiertos del todo'], [
    ['banca', 'Press plano con barra', 'barra'], ['press_plano_manc', 'Press plano con mancuernas', 'manc'],
    ['chest_press', 'Press de pecho en máquina (chest press)', 'maquina', { ang: 82 }], ['press_plano_smith', 'Press plano en smith', 'smith']]],
  ['Pecho', 'Press inclinado', 'press', ['Banco entre 30° y 45°', 'Baja hasta sentir el estiramiento arriba del pecho', 'Sube sin chocar el peso arriba'], [
    ['press_incl_barra', 'Press inclinado con barra', 'barra', { ang: 38 }], ['inclinado', 'Press inclinado con mancuernas', 'manc', { ang: 38 }],
    ['press_incl_maq', 'Press inclinado en máquina', 'maquina', { ang: 60 }], ['press_incl_smith', 'Press inclinado en smith', 'smith', { ang: 38 }],
    ['press_incl_polea', 'Press inclinado en polea', 'polea', { ang: 38 }]]],
  ['Pecho', 'Press declinado', 'press', ['Pies bien enganchados en el banco', 'Baja la barra a la parte baja del pecho', 'No despegues la cadera del banco'], [
    ['press_decl_barra', 'Press declinado con barra', 'barra', { ang: -16 }], ['press_decl_manc', 'Press declinado con mancuernas', 'manc', { ang: -16 }],
    ['press_decl_maq', 'Press declinado en máquina', 'maquina', { ang: -16 }], ['press_decl_smith', 'Press declinado en smith', 'smith', { ang: -16 }]]],
  ['Pecho', 'Aperturas', 'apertura', ['Codos un poco doblados todo el recorrido', 'Abre hasta sentir el estiramiento, sin dolor en el hombro', 'Junta las manos apretando el pecho'], [
    ['pec_deck', 'Aperturas en máquina (pec deck)', 'maquina', { mov: 'pecdeck' }], ['aperturas_manc', 'Aperturas con mancuernas en banco plano', 'manc'],
    ['aperturas_incl', 'Aperturas con mancuernas en banco inclinado', 'manc', { ang: 38 }], ['cruce_alto', 'Cruce de poleas alto (crossover)', 'polea', { mov: 'cruce', alto: 1 }],
    ['cruce_medio', 'Cruce de poleas medio', 'polea', { mov: 'cruce', alto: .5 }], ['cruce_bajo', 'Cruce de poleas bajo', 'polea', { mov: 'cruce', alto: 0 }]]],
  ['Pecho', 'Fondos', 'fondos', ['Inclina el torso hacia adelante para trabajar el pecho', 'Baja hasta que el hombro quede a la altura del codo', 'Sube sin trabar los codos'], [
    ['fondos_pecho', 'Fondos en paralelas para pecho', 'cuerpo', { incl: .35 }], ['fondos_asist', 'Fondos asistidos en máquina', 'maquina', { incl: .3 }]]],
  ['Pecho', 'Pullover', 'pullover', ['Brazos casi estirados, codos apenas doblados', 'Lleva el peso detrás de la cabeza hasta sentir el estiramiento', 'Vuelve hasta encima del pecho, sin pasarte'], [
    ['pullover_manc', 'Pullover con mancuerna', 'manc', { una: 1 }], ['pullover_barra', 'Pullover con barra', 'barraZ'],
    ['pullover_polea', 'Pullover en polea', 'cuerda', { mov: 'pullover_polea' }]]],
  ['Pecho', 'Peso corporal', 'flexiones', ['Cuerpo en línea recta de la cabeza a los pies', 'Manos un poco más abiertas que los hombros', 'Baja hasta casi tocar el piso'], [
    ['flexiones', 'Flexiones de pecho', 'cuerpo']]],

  /* ---------- ESPALDA ---------- */
  ['Espalda', 'Jalones', 'jalon', ['Pecho afuera y espalda recta', 'Jala con los codos hacia abajo, no con las manos', 'Sube lento hasta estirar los brazos'], [
    ['jalon_prono', 'Jalón al pecho agarre prono', 'polea', { ancho: .44 }], ['jalon_neutro', 'Jalón al pecho agarre neutro', 'polea', { ancho: .18 }],
    ['jalon_cerrado', 'Jalón al pecho agarre cerrado', 'polea', { ancho: .12 }], ['jalon_nuca', 'Jalón trasnuca', 'polea', { ancho: .46, nuca: 1 }],
    ['jalon_brazo_est', 'Jalón con brazo estirado en polea', 'cuerda', { mov: 'pullover_polea' }]]],
  ['Espalda', 'Dominadas', 'dominada', ['Arranca colgado con los brazos estirados', 'Sube hasta que la barbilla pase la barra', 'Baja controlando, sin balancearte'], [
    ['dominada_prona', 'Dominadas pronas', 'cuerpo', { ancho: .38 }], ['dominada_supina', 'Dominadas supinas (chin-ups)', 'cuerpo', { ancho: .2 }],
    ['dominada_neutra', 'Dominadas neutras', 'cuerpo', { ancho: .16 }], ['dominada_asist', 'Dominadas asistidas en máquina', 'maquina', { ancho: .34 }],
    ['dominada_lastre', 'Dominadas con lastre', 'cuerpo', { ancho: .34, lastre: 1 }]]],
  ['Espalda', 'Remos', 'remo', ['Espalda recta y abdomen apretado', 'Jala hacia el ombligo llevando los codos atrás', 'Aprieta la espalda un segundo arriba'], [
    ['remo', 'Remo con barra', 'barra'], ['remo_pendlay', 'Remo Pendlay', 'barra', { pendlay: 1 }], ['remo_serrucho', 'Remo con mancuerna (serrucho)', 'manc'],
    ['remo_gironda', 'Remo en polea baja (gironda)', 'polea', { mov: 'remo_sentado' }], ['remo_maquina', 'Remo en máquina', 'maquina', { mov: 'remo_sentado' }],
    ['remo_tbar', 'Remo T-bar', 'barra', { tbar: 1 }], ['remo_pecho_apoyado', 'Remo con pecho apoyado', 'manc', { apoyado: 1 }]]],
  ['Espalda', 'Peso muerto', 'peso_muerto', ['Barra pegada a las piernas todo el tiempo', 'Empuja el piso con las piernas y estira la cadera', 'Espalda neutra, nunca redonda'], [
    ['peso_muerto', 'Peso muerto convencional', 'barra'], ['rumano', 'Peso muerto rumano', 'barra', { mov: 'rumano' }], ['rack_pull', 'Rack pull', 'barra', { desde: .45 }]]],
  ['Espalda', 'Extensión lumbar', 'hiperext', ['Cadera apoyada en el cojín', 'Sube hasta quedar en línea, sin echarte para atrás', 'Baja despacio'], [
    ['hiperext_banco', 'Hiperextensiones en banco romano', 'cuerpo'], ['hiperext_maq', 'Hiperextensiones en máquina', 'maquina']]],

  /* ---------- HOMBROS ---------- */
  ['Hombros', 'Press de hombros', 'press_hombro', ['Abdomen apretado y espalda recta', 'Empieza con el peso a la altura de las orejas', 'Estira los brazos sin trabar los codos'], [
    ['militar_barra', 'Press militar con barra', 'barra'], ['militar', 'Press militar con mancuernas', 'manc'], ['press_hombro_maq', 'Press de hombros en máquina', 'maquina', { sent: 1 }],
    ['press_hombro_smith', 'Press de hombros en smith', 'smith', { sent: 1 }], ['arnold', 'Arnold press', 'manc', { arnold: 1, sent: 1 }]]],
  ['Hombros', 'Elevaciones laterales', 'lateral', ['Codos un poco doblados todo el tiempo', 'Sube hasta la altura de los hombros, no más', 'Baja lento, en dos segundos'], [
    ['lateral_manc', 'Elevaciones laterales con mancuernas', 'manc'], ['lateral_polea', 'Elevaciones laterales en polea', 'polea'], ['lateral_maq', 'Elevaciones laterales en máquina', 'maquina', { sent: 1 }]]],
  ['Hombros', 'Elevaciones frontales', 'frontal', ['Brazos casi estirados', 'Sube al frente hasta la altura de los ojos', 'Sin impulso con la espalda'], [
    ['frontal_manc', 'Elevaciones frontales con mancuernas', 'manc'], ['frontal_disco', 'Elevaciones frontales con disco', 'disco'],
    ['frontal_barra', 'Elevaciones frontales con barra', 'barra'], ['frontal_polea', 'Elevaciones frontales en polea', 'cuerda']]],
  ['Hombros', 'Deltoide posterior', 'pajaro', ['Torso inclinado y espalda recta', 'Abre los brazos hacia los lados, codos suaves', 'Aprieta atrás un segundo'], [
    ['pajaro_manc', 'Pájaros con mancuernas', 'manc'], ['pajaro_polea', 'Pájaros en polea', 'polea'],
    ['face_pull', 'Face pull', 'cuerda', { mov: 'face_pull' }], ['pec_deck_inverso', 'Inverso en pec deck', 'maquina', { mov: 'pecdeck', inverso: 1 }]]],

  /* ---------- TRAPECIO ---------- */
  ['Trapecio', 'Encogimientos', 'encogimiento', ['Brazos estirados, que no se doblen', 'Sube los hombros hacia las orejas', 'Aguanta arriba un segundo y baja lento'], [
    ['encog_barra', 'Encogimientos con barra', 'barra'], ['encog_manc', 'Encogimientos con mancuernas', 'manc', { ori: 'z' }], ['encog_smith', 'Encogimientos en smith', 'smith'],
    ['encog_maq', 'Encogimientos en máquina', 'maquina'], ['encog_polea', 'Encogimientos en polea', 'polea', { bajo: 1 }]]],
  ['Trapecio', 'Remo al cuello', 'remo_cuello', ['Agarre a lo ancho de los hombros', 'Sube con los codos por encima de las manos', 'Hasta la altura del pecho, no más'], [
    ['remo_cuello_barra', 'Remo al cuello con barra', 'barra'], ['remo_cuello_manc', 'Remo al cuello con mancuernas', 'manc'], ['remo_cuello_polea', 'Remo al cuello en polea', 'polea', { bajo: 1 }]]],
  ['Trapecio', 'Caminata del granjero', 'granjero', ['Hombros atrás y pecho afuera', 'Pasos cortos y firmes', 'Aprieta fuerte el agarre'], [
    ['granjero_manc', 'Caminata del granjero con mancuernas', 'manc', { ori: 'z' }], ['granjero_kb', 'Caminata del granjero con kettlebells', 'kb']]],

  /* ---------- BÍCEPS ---------- */
  ['Bíceps', 'Curl de bíceps', 'curl', ['Codos quietos al lado del cuerpo', 'Sube girando la muñeca hacia afuera', 'Baja completo y despacio'], [
    ['curl_barra', 'Curl con barra recta', 'barra'], ['curl_z', 'Curl con barra Z', 'barraZ'], ['curl', 'Curl con mancuernas', 'manc'],
    ['curl_alterno', 'Curl alterno con mancuernas', 'manc', { alterno: 1 }], ['curl_polea', 'Curl en polea baja', 'polea', { bajo: 1 }]]],
  ['Bíceps', 'Curl martillo', 'curl', ['Palmas mirándose todo el tiempo', 'Codos pegados al cuerpo', 'Sube hasta el hombro y baja lento'], [
    ['martillo_manc', 'Curl martillo con mancuernas', 'manc', { ori: 'z' }], ['martillo_cuerda', 'Curl martillo con cuerda en polea', 'cuerda', { bajo: 1 }]]],
  ['Bíceps', 'Curl predicador', 'curl', ['Brazos bien apoyados en el cojín', 'No estires del todo abajo para cuidar el codo', 'Sube apretando el bíceps'], [
    ['predicador_z', 'Curl predicador con barra Z', 'barraZ', { pred: 1 }], ['predicador_manc', 'Curl predicador con mancuerna', 'manc', { pred: 1 }], ['predicador_maq', 'Curl predicador en máquina', 'maquina', { pred: 1 }]]],
  ['Bíceps', 'Otros curls', 'curl', ['Codo fijo, solo se mueve el antebrazo', 'Sin balancear el cuerpo', 'Baja en dos segundos'], [
    ['curl_concentrado', 'Curl concentrado sentado', 'manc', { sent: 1 }], ['curl_inclinado', 'Curl inclinado con mancuernas', 'manc', { incl: 1 }],
    ['curl_arana', 'Curl araña', 'barraZ', { pred: 1 }], ['curl_bayesian', 'Curl bayesian en polea', 'polea', { bajo: 1 }]]],

  /* ---------- TRÍCEPS ---------- */
  ['Tríceps', 'Extensiones en polea', 'ext_polea', ['Codos pegados al cuerpo, que no se muevan', 'Estira hasta abajo y aprieta', 'Sube controlando, sin dejar que la polea te jale'], [
    ['ext_barra_recta', 'Extensión en polea con barra recta', 'polea'], ['ext_barra_v', 'Extensión en polea con barra V', 'polea'], ['triceps', 'Extensión en polea con cuerda (pushdown)', 'cuerda']]],
  ['Tríceps', 'Press francés', 'frances', ['Codos apuntando al techo y quietos', 'Baja el peso hacia la frente despacio', 'Estira los brazos sin trabar'], [
    ['frances_z', 'Press francés con barra Z', 'barraZ'], ['frances_manc', 'Press francés con mancuernas', 'manc'], ['frances_polea', 'Press francés en polea', 'cuerda']]],
  ['Tríceps', 'Extensión por encima de la cabeza', 'copa', ['Codos cerca de la cabeza, apuntando arriba', 'Baja el peso detrás de la cabeza', 'Estira por completo arriba'], [
    ['copa_manc', 'Copa con mancuerna a dos manos', 'manc', { una: 1 }], ['copa_una', 'Copa con mancuerna a una mano', 'manc', { una: 1 }], ['copa_polea', 'Extensión por encima de la cabeza en polea con cuerda', 'cuerda']]],
  ['Tríceps', 'Fondos para tríceps', 'fondos', ['Torso derecho, sin inclinarte', 'Codos atrás, no abiertos', 'Sube hasta estirar los brazos'], [
    ['fondos_bancos', 'Fondos entre bancos', 'cuerpo', { mov: 'fondo_banco' }], ['fondos_triceps', 'Fondos en paralelas para tríceps', 'cuerpo', { incl: .05 }],
    ['fondos_maq', 'Máquina de fondos', 'maquina', { incl: .05 }]]],
  ['Tríceps', 'Patada de tríceps', 'patada_triceps', ['Brazo pegado al cuerpo y paralelo al piso', 'Estira el codo hacia atrás', 'Aguanta un segundo estirado'], [
    ['patada_manc', 'Patada de tríceps con mancuerna', 'manc'], ['patada_polea', 'Patada de tríceps en polea', 'polea']]],
  ['Tríceps', 'Press cerrado', 'press', ['Manos a lo ancho de los hombros', 'Codos pegados al cuerpo al bajar', 'Empuja con los tríceps'], [
    ['press_cerrado_barra', 'Press cerrado con barra', 'barra', { cerrado: 1 }], ['press_cerrado_manc', 'Press cerrado con mancuernas', 'manc', { cerrado: 1 }]]],

  /* ---------- ANTEBRAZO ---------- */
  ['Antebrazo', 'Curl de muñeca', 'muneca', ['Antebrazos apoyados en los muslos', 'Solo se mueve la muñeca', 'Movimiento corto y controlado'], [
    ['muneca_prono_barra', 'Curl de muñeca en pronación con barra', 'barra'], ['muneca_supino_barra', 'Curl de muñeca en supinación con barra', 'barra'],
    ['muneca_manc', 'Curl de muñeca con mancuernas', 'manc']]],
  ['Antebrazo', 'Curl inverso', 'curl', ['Palmas mirando hacia abajo', 'Codos quietos', 'Sube y baja lento'], [
    ['curl_inverso_z', 'Curl inverso con barra Z', 'barraZ'], ['curl_inverso_barra', 'Curl inverso con barra recta', 'barra']]],
  ['Antebrazo', 'Agarre', 'colgado', ['Agarre firme con toda la mano', 'Hombros activos, no colgados del todo', 'Respira normal'], [
    ['dead_hang', 'Colgarse de la barra (dead hang)', 'cuerpo'], ['granjero_agarre', 'Caminata del granjero para agarre', 'manc', { mov: 'granjero', ori: 'z' }], ['pinza_discos', 'Pinza con discos', 'disco', { mov: 'granjero' }]]],

  /* ---------- ABDOMEN ---------- */
  ['Abdomen', 'Crunch', 'crunch', ['Manos detrás de la cabeza sin jalar el cuello', 'Sube despegando solo los hombros', 'Exhala al subir'], [
    ['crunch_piso', 'Crunch en colchoneta', 'cuerpo'], ['crunch_maq', 'Crunch en máquina', 'maquina', { mov: 'crunch_rodillas' }], ['crunch_polea', 'Crunch en polea alta (rezos)', 'cuerda', { mov: 'crunch_rodillas' }]]],
  ['Abdomen', 'Elevaciones de piernas', 'elev_piernas', ['Sin balancearte', 'Sube las piernas con el abdomen', 'Baja despacio'], [
    ['elev_colgado', 'Elevación de piernas colgado', 'cuerpo'], ['elev_paralelas', 'Elevación de piernas en paralelas (captain’s chair)', 'cuerpo', { paralelas: 1 }],
    ['elev_tumbado', 'Elevación de piernas tumbado', 'cuerpo', { mov: 'elev_tumbado' }]]],
  ['Abdomen', 'Planchas', 'plancha', ['Cuerpo en línea, sin hundir la cadera', 'Aprieta abdomen y glúteos', 'Respira normal y aguanta'], [
    ['plancha_frontal', 'Plancha frontal', 'cuerpo'], ['plancha_lateral', 'Plancha lateral', 'cuerpo', { lateral: 1 }],
    ['plancha_arrastre', 'Plancha con arrastre', 'disco'], ['plancha_rkc', 'Plancha RKC', 'cuerpo']]],
  ['Abdomen', 'Rueda abdominal', 'rueda', ['Rodillas en el piso y abdomen apretado', 'Rueda hacia adelante sin hundir la espalda', 'Vuelve jalando con el abdomen'], [
    ['rueda', 'Rueda abdominal (ab wheel rollout)', 'cuerpo']]],
  ['Abdomen', 'Oblicuos', 'rotacion', ['Gira desde el tronco, no solo los brazos', 'Espalda recta', 'Movimiento controlado'], [
    ['russian_twist', 'Russian twist', 'disco'], ['woodchopper', 'Woodchopper en polea', 'polea', { mov: 'lenador' }], ['flexion_lateral', 'Flexión lateral con mancuerna', 'manc', { mov: 'lateral_tronco' }]]],

  /* ---------- PIERNA ---------- */
  ['Pierna', 'Sentadillas', 'sentadilla', ['Rodillas en la dirección de la punta del pie', 'Baja hasta que el muslo quede paralelo al piso', 'Espalda recta y pecho afuera'], [
    ['sentadilla', 'Sentadilla libre con barra', 'barra'], ['sentadilla_frontal', 'Sentadilla frontal', 'barra', { frontal: 1 }],
    ['goblet', 'Sentadilla goblet', 'kb', { goblet: 1 }], ['bulgara', 'Sentadilla búlgara', 'manc', { mov: 'bulgara', ori: 'z' }],
    ['hack', 'Hack squat', 'maquina', { hack: 1 }], ['prensa', 'Prensa inclinada', 'maquina', { mov: 'prensa' }],
    ['pendulo', 'Sentadilla péndulo', 'maquina', { hack: 1 }], ['sentadilla_smith', 'Sentadilla en smith', 'smith']]],
  ['Pierna', 'Extensión de cuádriceps', 'ext_cuad', ['Espalda apoyada en el respaldo', 'Estira las piernas por completo', 'Baja controlando'], [
    ['ext_cuad', 'Extensión de cuádriceps en máquina', 'maquina']]],
  ['Pierna', 'Zancadas', 'zancada', ['Paso largo y torso derecho', 'La rodilla de atrás casi toca el piso', 'Empuja con el talón de adelante'], [
    ['zancada_caminando', 'Zancadas caminando', 'manc', { ori: 'z' }], ['zancada_estatica', 'Zancadas estáticas', 'manc', { ori: 'z' }],
    ['zancada_reversa', 'Zancadas reversas', 'manc', { ori: 'z' }], ['zancada_smith', 'Zancadas en smith', 'smith']]],
  ['Pierna', 'Femoral', 'curl_femoral', ['Cadera pegada al cojín', 'Lleva los talones hacia la cola', 'Baja despacio'], [
    ['femoral_tumbado', 'Curl femoral tumbado', 'maquina'], ['femoral_sentado', 'Curl femoral sentado', 'maquina', { mov: 'femoral_sentado' }],
    ['femoral_pie', 'Curl femoral de pie', 'maquina', { mov: 'patada_gluteo', femoral: 1 }], ['rumano_manc', 'Peso muerto rumano con mancuernas', 'manc', { mov: 'rumano', ori: 'z' }],
    ['buenos_dias', 'Buenos días (good mornings)', 'barra', { mov: 'rumano', espalda: 1 }], ['nordico', 'Curl nórdico', 'cuerpo', { mov: 'nordico' }]]],
  ['Pierna', 'Aductores y abductores', 'abductor', ['Espalda apoyada en el respaldo', 'Abre o cierra las piernas con control', 'Aguanta un segundo al final'], [
    ['aductor_maq', 'Máquina de aductores', 'maquina', { cierra: 1 }], ['abductor_maq', 'Máquina de abductores', 'maquina']]],

  /* ---------- GLÚTEOS ---------- */
  ['Glúteos', 'Empujes de cadera', 'hip_thrust', ['Espalda alta apoyada en el banco', 'Sube la cadera apretando los glúteos', 'Barbilla abajo y costillas cerradas'], [
    ['hip_thrust_barra', 'Hip thrust con barra', 'barra'], ['hip_thrust_maq', 'Hip thrust en máquina', 'maquina'], ['hip_thrust_smith', 'Hip thrust en smith', 'smith'],
    ['puente_gluteo', 'Puente de glúteo (glute bridge)', 'cuerpo', { piso: 1 }]]],
  ['Glúteos', 'Patadas de glúteo', 'patada_gluteo', ['Torso quieto y abdomen apretado', 'Lleva la pierna atrás apretando el glúteo', 'Sin arquear la espalda'], [
    ['patada_gluteo_polea', 'Patada de glúteo en polea', 'polea'], ['patada_gluteo_maq', 'Patada de glúteo en máquina', 'maquina']]],
  ['Glúteos', 'Abducción', 'abductor', ['Espalda recta', 'Abre las rodillas hacia afuera', 'Vuelve despacio'], [
    ['abduccion_maq', 'Abducción en máquina', 'maquina'], ['abduccion_banda', 'Abducción con banda', 'banda']]],
  ['Glúteos', 'Compuestos para glúteo', 'sentadilla', ['Pies firmes y rodillas hacia afuera', 'Empuja con los talones', 'Aprieta los glúteos arriba'], [
    ['sentadilla_sumo', 'Sentadilla sumo', 'kb', { sumo: 1, goblet: 1 }], ['peso_muerto_sumo', 'Peso muerto sumo', 'barra', { mov: 'peso_muerto', sumo: 1 }],
    ['bulgara_incl', 'Sentadilla búlgara con inclinación', 'manc', { mov: 'bulgara', ori: 'z', incl: 1 }], ['step_up', 'Step-ups altos', 'manc', { mov: 'step_up', ori: 'z' }]]],

  /* ---------- PANTORRILLA ---------- */
  ['Pantorrilla', 'Elevación de talones de pie', 'talones', ['Sube lo más alto que puedas', 'Aguanta arriba un segundo', 'Baja hasta estirar bien'], [
    ['talones_maq', 'Elevación de talones de pie en máquina', 'maquina'], ['talones_smith', 'Elevación de talones en smith', 'smith'],
    ['talones_manc', 'Elevación de talones con mancuerna en escalón', 'manc', { ori: 'z' }]]],
  ['Pantorrilla', 'Elevación de talones sentado', 'talones_sentado', ['Rodillas a 90°', 'Sube los talones lo más alto posible', 'Baja lento'], [
    ['soleo_maq', 'Elevación de talones sentado en máquina (sóleo)', 'maquina'], ['soleo_peso', 'Elevación de talones sentado con peso en rodillas', 'disco']]],
  ['Pantorrilla', 'En prensa', 'prensa', ['Solo la punta de los pies en la plataforma', 'Rodillas estiradas sin trabar', 'Empuja con la punta'], [
    ['talones_prensa', 'Elevación de talones en prensa', 'maquina', { talones: 1 }]]],

  /* ---------- CARDIO ---------- */
  ['Cardio', 'Máquinas', 'trote', ['Empieza suave los primeros minutos', 'Mantén un ritmo en el que puedas hablar un poco', 'Hidrátate'], [
    ['cinta_caminata', 'Cinta: caminata inclinada', 'cardio', { cardio: 'cinta', ritmo: .55 }], ['cinta_trote', 'Cinta: trote', 'cardio', { cardio: 'cinta' }],
    ['cinta_sprint', 'Cinta: sprint', 'cardio', { cardio: 'cinta', ritmo: 1.6 }], ['eliptica', 'Elíptica', 'cardio', { cardio: 'eliptica', mov: 'eliptica' }],
    ['bici', 'Bicicleta estática', 'cardio', { cardio: 'bici', mov: 'bici' }], ['spinning', 'Spinning', 'cardio', { cardio: 'bici', mov: 'bici', ritmo: 1.4 }],
    ['remo_indoor', 'Remo indoor (ergómetro)', 'cardio', { cardio: 'remo', mov: 'remo_ergo' }], ['escaladora', 'Escaladora (stairmaster)', 'cardio', { cardio: 'escaladora', mov: 'escalera' }],
    ['skierg', 'SkiErg', 'cardio', { mov: 'ski' }], ['air_bike', 'Air bike / assault bike', 'cardio', { cardio: 'bici', mov: 'bici', ritmo: 1.5 }]]],
  ['Cardio', 'Formatos', 'trote', ['Calienta antes', 'Respeta los tiempos de trabajo y descanso', 'Termina con unos minutos suaves'], [
    ['hiit', 'HIIT (intervalos)', 'cardio', { cardio: 'bici', mov: 'bici', ritmo: 1.6 }], ['liss', 'LISS (bajo impacto constante)', 'cardio', { cardio: 'cinta', ritmo: .55 }],
    ['circuito', 'Circuito metabólico', 'kb', { mov: 'sentadilla', goblet: 1 }]]]
];
