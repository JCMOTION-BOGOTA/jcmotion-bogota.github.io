/* Tabla de alimentos del plan de nutrición.
   Valores por 100 g copiados tal cual de la base oficial del Departamento de Agricultura de EE. UU.
   (USDA National Nutrient Database for Standard Reference, Release 28, hoy "SR Legacy" en FoodData Central).
   usda = código NDB del alimento. k = kcal, p = proteína, c = carbohidratos, g = grasa, todo por 100 g.
   med = [gramos por medida casera, singular, plural]. Generado por generar_alimentos.py: no editar a mano. */
window.ALIMENTOS = {
 "huevo": {
  "n": "Huevo",
  "usda": "01123",
  "desc": "EGG,WHL,RAW,FRSH",
  "k": 143.0,
  "p": 12.56,
  "c": 0.72,
  "g": 9.51,
  "med": [
   50,
   "huevo",
   "huevos"
  ],
  "paso": 1,
  "min": 1,
  "max": 4,
  "grupo": "proteina",
  "nota": "Huevo de gallina grande, peso sin cáscara"
 },
 "arepa": {
  "n": "Arepa de harina de maíz blanco",
  "usda": "20322",
  "desc": "CORNMEAL,DEGERMED,ENR,WHITE",
  "k": 370.0,
  "p": 7.11,
  "c": 79.45,
  "g": 1.75,
  "med": [
   40,
   "arepa mediana",
   "arepas medianas"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 4,
  "grupo": "harina",
  "nota": "Valor de 40 g de harina de maíz blanca precocida (desgerminada) por arepa, sin queso ni mantequilla"
 },
 "clara": {
  "n": "Clara de huevo",
  "usda": "01124",
  "desc": "EGG,WHITE,RAW,FRESH",
  "k": 52.0,
  "p": 10.9,
  "c": 0.73,
  "g": 0.17,
  "med": [
   33,
   "clara de huevo",
   "claras de huevo"
  ],
  "paso": 1,
  "min": 1,
  "max": 6,
  "grupo": "proteina",
  "nota": "Clara de un huevo grande, 33 g"
 },
 "griego": {
  "n": "Yogur griego natural sin azúcar",
  "usda": "01256",
  "desc": "YOGURT,GREEK,PLN,NONFAT",
  "k": 59.0,
  "p": 10.19,
  "c": 3.6,
  "g": 0.39,
  "med": [
   170,
   "vaso de yogur griego",
   "vasos de yogur griego"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "lacteo",
  "nota": "Yogur griego natural sin grasa y sin azúcar. 1 vaso = 170 g"
 },
 "pan": {
  "n": "Pan tajado blanco",
  "usda": "18069",
  "desc": "BREAD,WHITE,COMMLY PREP (INCL SOFT BREAD CRUMBS)",
  "k": 266.0,
  "p": 8.85,
  "c": 49.42,
  "g": 3.33,
  "med": [
   29,
   "tajada de pan",
   "tajadas de pan"
  ],
  "paso": 1,
  "min": 1,
  "max": 6,
  "grupo": "pan",
  "nota": "Pan blanco de molde, tajada de 29 g"
 },
 "queso": {
  "n": "Queso fresco tipo campesino",
  "usda": "01228",
  "desc": "CHEESE,FRSH,QUESO FRESCO",
  "k": 299.0,
  "p": 18.09,
  "c": 2.98,
  "g": 23.82,
  "med": [
   30,
   "tajada de queso",
   "tajadas de queso"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "lacteo",
  "nota": "USDA no tiene queso campesino: se usa queso fresco, el más parecido. Tajada de 30 g"
 },
 "avena": {
  "n": "Avena en hojuelas (cruda)",
  "usda": "08120",
  "desc": "CEREALS,OATS,REG & QUICK,NOT FORT,DRY",
  "k": 379.0,
  "p": 13.15,
  "c": 67.7,
  "g": 6.52,
  "med": [
   40,
   "media taza de avena",
   "medias tazas de avena"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 3,
  "grupo": "harina",
  "nota": "1/2 taza = 40 g de avena en hojuelas, pesada antes de cocinar"
 },
 "leche": {
  "n": "Leche descremada",
  "usda": "01085",
  "desc": "MILK,NONFAT,FLUID,W/ ADDED VIT A & VIT D (FAT FREE OR SKIM)",
  "k": 34.0,
  "p": 3.37,
  "c": 4.96,
  "g": 0.08,
  "med": [
   245,
   "vaso de leche",
   "vasos de leche"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "lacteo",
  "nota": "Leche descremada (o deslactosada descremada). 1 vaso = 240 ml"
 },
 "yogur": {
  "n": "Yogur natural sin azúcar",
  "usda": "01117",
  "desc": "YOGURT,PLN,LOFAT,12 GRAMS PROT PER 8 OZ",
  "k": 63.0,
  "p": 5.25,
  "c": 7.04,
  "g": 1.55,
  "med": [
   170,
   "vaso de yogur",
   "vasos de yogur"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "lacteo",
  "nota": "Yogur natural bajo en grasa, sin azúcar. 1 vaso = 170 g"
 },
 "banano": {
  "n": "Banano",
  "usda": "09040",
  "desc": "BANANAS,RAW",
  "k": 89.0,
  "p": 1.09,
  "c": 22.84,
  "g": 0.33,
  "med": [
   118,
   "banano mediano",
   "bananos medianos"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "fruta",
  "nota": "Banano mediano, 118 g sin cáscara"
 },
 "papaya": {
  "n": "Papaya picada",
  "usda": "09226",
  "desc": "PAPAYAS,RAW",
  "k": 43.0,
  "p": 0.47,
  "c": 10.82,
  "g": 0.26,
  "med": [
   145,
   "taza de papaya",
   "tazas de papaya"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "fruta",
  "nota": "1 taza picada = 145 g"
 },
 "manzana": {
  "n": "Manzana",
  "usda": "09003",
  "desc": "APPLES,RAW,WITH SKIN",
  "k": 52.0,
  "p": 0.26,
  "c": 13.81,
  "g": 0.17,
  "med": [
   182,
   "manzana mediana",
   "manzanas medianas"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "fruta",
  "nota": "Manzana mediana con cáscara, 182 g"
 },
 "mani": {
  "n": "Maní tostado sin sal",
  "usda": "16390",
  "desc": "PEANUTS,ALL TYPES,DRY-ROASTED,WO/SALT",
  "k": 587.0,
  "p": 24.35,
  "c": 21.26,
  "g": 49.66,
  "med": [
   28,
   "puñado de maní",
   "puñados de maní"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "otro",
  "nota": "1 puñado = 28 g"
 },
 "arroz": {
  "n": "Arroz blanco cocido",
  "usda": "20345",
  "desc": "RICE,WHITE,LONG-GRAIN,REG,CKD,ENR,W/SALT",
  "k": 130.0,
  "p": 2.69,
  "c": 28.17,
  "g": 0.28,
  "med": [
   158,
   "taza de arroz",
   "tazas de arroz"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 4,
  "grupo": "grano",
  "nota": "1 taza de arroz ya cocido = 158 g"
 },
 "pasta": {
  "n": "Pasta cocida",
  "usda": "20121",
  "desc": "PASTA,CKD,ENR,WO/ ADDED SALT",
  "k": 158.0,
  "p": 5.8,
  "c": 30.86,
  "g": 0.93,
  "med": [
   124,
   "taza de pasta",
   "tazas de pasta"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 4,
  "grupo": "grano",
  "nota": "1 taza de pasta ya cocida = 124 g"
 },
 "papa": {
  "n": "Papa cocida sin cáscara",
  "usda": "11367",
  "desc": "POTATOES,BLD,CKD WO/ SKN,FLESH,WO/ SALT",
  "k": 86.0,
  "p": 1.71,
  "c": 20.01,
  "g": 0.1,
  "med": [
   150,
   "papa mediana",
   "papas medianas"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 3,
  "grupo": "verdura",
  "nota": "Papa mediana cocida, unos 150 g"
 },
 "platano": {
  "n": "Plátano maduro cocido",
  "usda": "09278",
  "desc": "PLANTAINS,COOKED",
  "k": 116.0,
  "p": 0.79,
  "c": 31.15,
  "g": 0.18,
  "med": [
   80,
   "medio plátano",
   "medios plátanos"
  ],
  "paso": 1,
  "min": 1,
  "max": 4,
  "grupo": "verdura",
  "nota": "Medio plátano maduro cocido o asado (no frito), unos 80 g"
 },
 "yuca": {
  "n": "Yuca (pesada cruda y pelada)",
  "usda": "11134",
  "desc": "CASSAVA,RAW",
  "k": 160.0,
  "p": 1.36,
  "c": 38.06,
  "g": 0.28,
  "med": [
   100,
   "trozo de yuca",
   "trozos de yuca"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 4,
  "grupo": "verdura",
  "nota": "Trozo de 100 g pesado crudo y pelado (USDA da el valor de la yuca cruda)"
 },
 "frijol": {
  "n": "Fríjol rojo cocido",
  "usda": "16033",
  "desc": "BEANS,KIDNEY,RED,MATURE SEEDS,CKD,BLD,WO/SALT",
  "k": 127.0,
  "p": 8.67,
  "c": 22.8,
  "g": 0.5,
  "med": [
   177,
   "taza de fríjol",
   "tazas de fríjol"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 1.5,
  "grupo": "grano",
  "nota": "1 taza de fríjol ya cocido, sin caldo graso = 177 g"
 },
 "lenteja": {
  "n": "Lentejas cocidas",
  "usda": "16070",
  "desc": "LENTILS,MATURE SEEDS,CKD,BLD,WO/SALT",
  "k": 116.0,
  "p": 9.02,
  "c": 20.13,
  "g": 0.38,
  "med": [
   198,
   "taza de lentejas",
   "tazas de lentejas"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 1.5,
  "grupo": "grano",
  "nota": "1 taza de lentejas ya cocidas = 198 g"
 },
 "pollo": {
  "n": "Pechuga de pollo sin piel, asada",
  "usda": "05064",
  "desc": "CHICKEN,BROILERS OR FRYERS,BREAST,MEAT ONLY,CKD,RSTD",
  "k": 165.0,
  "p": 31.02,
  "c": 0.0,
  "g": 3.57,
  "med": [
   1,
   "g",
   "g"
  ],
  "paso": 10,
  "min": 100,
  "max": 250,
  "grupo": "proteina",
  "nota": "Peso ya cocida. 120 g es más o menos la palma de la mano"
 },
 "carne": {
  "n": "Carne molida de res 90/10, cocida",
  "usda": "23565",
  "desc": "BEEF,GROUND,90% LN MEAT / 10% FAT,CRUMBLES,CKD,PAN-BROWNED",
  "k": 230.0,
  "p": 28.45,
  "c": 0.0,
  "g": 12.04,
  "med": [
   1,
   "g",
   "g"
  ],
  "paso": 10,
  "min": 90,
  "max": 220,
  "grupo": "proteina",
  "nota": "Peso ya cocida (90 % magra)"
 },
 "atun": {
  "n": "Atún en agua, escurrido",
  "usda": "15121",
  "desc": "FISH,TUNA,LT,CND IN H2O,DRND SOL",
  "k": 86.0,
  "p": 19.44,
  "c": 0.0,
  "g": 0.96,
  "med": [
   100,
   "lata de atún",
   "latas de atún"
  ],
  "paso": 0.5,
  "min": 0.5,
  "max": 2,
  "grupo": "proteina",
  "nota": "1 lata pequeña escurrida = unos 100 g"
 },
 "aguacate": {
  "n": "Aguacate",
  "usda": "09037",
  "desc": "AVOCADOS,RAW,ALL COMM VAR",
  "k": 160.0,
  "p": 2.0,
  "c": 8.53,
  "g": 14.66,
  "med": [
   50,
   "cuarto de aguacate",
   "cuartos de aguacate"
  ],
  "paso": 1,
  "min": 1,
  "max": 2,
  "grupo": "fruta",
  "nota": "1/4 de aguacate = 50 g"
 },
 "brocoli": {
  "n": "Brócoli cocido",
  "usda": "11091",
  "desc": "BROCCOLI,CKD,BLD,DRND,WO/SALT",
  "k": 35.0,
  "p": 2.38,
  "c": 7.18,
  "g": 0.41,
  "med": [
   78,
   "media taza de brócoli",
   "medias tazas de brócoli"
  ],
  "paso": 1,
  "min": 1,
  "max": 2,
  "grupo": "verdura",
  "nota": "1/2 taza = 78 g"
 },
 "lechuga": {
  "n": "Lechuga",
  "usda": "11252",
  "desc": "LETTUCE,ICEBERG (INCL CRISPHEAD TYPES),RAW",
  "k": 14.0,
  "p": 0.9,
  "c": 2.97,
  "g": 0.14,
  "med": [
   36,
   "media taza de lechuga",
   "medias tazas de lechuga"
  ],
  "paso": 1,
  "min": 1,
  "max": 2,
  "grupo": "verdura",
  "nota": "1/2 taza picada = 36 g"
 },
 "tomate": {
  "n": "Tomate",
  "usda": "11529",
  "desc": "TOMATOES,RED,RIPE,RAW,YEAR RND AVERAGE",
  "k": 18.0,
  "p": 0.88,
  "c": 3.89,
  "g": 0.2,
  "med": [
   90,
   "medio tomate picado",
   "tomates"
  ],
  "paso": 1,
  "min": 1,
  "max": 2,
  "grupo": "verdura",
  "nota": "1/2 taza picado = 90 g"
 },
 "aceite": {
  "n": "Aceite vegetal",
  "usda": "04582",
  "desc": "OIL,CANOLA",
  "k": 884.0,
  "p": 0.0,
  "c": 0.0,
  "g": 100.0,
  "med": [
   5,
   "cucharadita de aceite",
   "cucharaditas de aceite"
  ],
  "paso": 1,
  "min": 1,
  "max": 4,
  "grupo": "otro",
  "nota": "1 cucharadita = 5 g. Es el aceite para cocinar esa comida"
 }
};
window.ALIMENTOS_FUENTE = 'USDA FoodData Central, SR Legacy (Release 28)';
