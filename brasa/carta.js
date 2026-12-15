/* Carta de Brasa Mayor: la usan la página del cliente y la app del dueño (agotados).
   Formato: [id, categoría, nombre, descripción, precio, etiqueta]. Precios de ejemplo. */
window.BM_CARTA={
 nombre:"Brasa Mayor",mesas:15,envio:4000,
 CATS:[["corte","Cortes a la brasa"],["almuerzo","Almuerzo del día"],["tipico","Platos típicos"],["entrada","Para picar"],["bebida","Bebidas"],["postre","Postres"]],
 P:[
 ["c1","corte","Punta de anca 300 g","A la brasa de leña, con papa criolla, arepa y chimichurri",42900,"La favorita"],
 ["c2","corte","Churrasco 350 g","Con papas a la francesa, ensalada y ají de la casa",44900],
 ["c3","corte","Costillas BBQ","Media rack ahumada con mazorca y papa al vapor",38900],
 ["c4","corte","Pechuga a la brasa","Con arroz, ensalada y plátano maduro",29900],
 ["c5","corte","Picada familiar (4 personas)","Res, cerdo, pollo, chorizo, morcilla, papa criolla, arepas y guacamole",89900,"Para compartir"],
 ["a1","almuerzo","Almuerzo ejecutivo","Sopa del día, principio, carne a la brasa, arroz, ensalada y jugo",18900,"Hasta 3 p. m."],
 ["a2","almuerzo","Almuerzo especial","Con proteína a elección: punta de anca, cerdo o pollo",23900],
 ["t1","tipico","Bandeja paisa","Fríjoles, arroz, carne molida, chicharrón, chorizo, huevo, maduro y aguacate",32900],
 ["t2","tipico","Ajiaco santafereño","Con pollo, mazorca, crema, alcaparras, arroz y aguacate",26900],
 ["t3","tipico","Sobrebarriga en salsa criolla","Con papa salada, arroz y ensalada",28900],
 ["e1","entrada","Chorizo santarrosano con arepa","Dos unidades con limón",12900],
 ["e2","entrada","Patacones con hogao","Tres patacones con hogao y queso",11900],
 ["e3","entrada","Empanadas x4","De carne y papa, con ají",9900],
 ["b1","bebida","Limonada de coco","Vaso grande",9900],
 ["b2","bebida","Jugo natural en agua o leche","Mora, lulo, maracuyá o mango",7900],
 ["b3","bebida","Cerveza nacional","Botella",6500],
 ["d1","postre","Postre de natas","Receta de la abuela",8900],
 ["d2","postre","Brevas con arequipe","Con queso campesino",9900]
 ],
 /* lo que el dueño puede marcar agotado además de la carta */
 EXTRA:[["arma:burger","Arma tu hamburguesa"],["arma:carne","Arma tu carne"]]
};
