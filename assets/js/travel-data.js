
const regions={'Los Lagos':'#087f70','Chiloé':'#a56a31','Los Ríos':'#386eb0','Araucanía':'#8056a6'};
const p={airport:['Aeroporto El Tepual – Puerto Montt (PMC)',-41.438889,-73.093889],montt:['Puerto Montt / Angelmó',-41.485,-72.963],varas:['Puerto Varas',-41.319,-72.985],osorno:['Centro de montanha Volcán Osorno',-41.118,-72.529],ensenada:['Ensenada',-41.207,-72.55],petro:['Saltos del Petrohué',-41.136,-72.414],todos:['Lago Todos los Santos / Petrohué',-41.138,-72.402],frut:['Frutillar Bajo',-41.127,-73.03],llan:['Llanquihue',-41.258,-73.008],coch:['Cochamó',-41.493,-72.308],pargua:['Pargua / balsa',-41.794,-73.432],ancud:['Ancud',-41.868,-73.827],castro:['Castro',-42.48,-73.765],dal:['Dalcahue',-42.378,-73.65],val:['Valdivia',-39.814,-73.245],niebla:['Forte de Niebla',-39.87,-73.395],pang:['Panguipulli',-39.643,-72.331],nelt:['Neltume / Huilo Huilo',-39.853,-71.941],fuy:['Puerto Fuy',-39.868,-71.891],salto:['Salto Huilo Huilo',-39.865,-71.968],con:['Coñaripe',-39.566,-72.001],termas:['Termas Geométricas',-39.498,-71.866],lican:['Lican Ray',-39.489,-72.157],pucon:['Pucón',-39.273,-71.977],villar:['Villarrica',-39.285,-72.227],ski:['Centro de montanha Pillán',-39.387,-71.956],ojos:['Ojos del Caburgua',-39.237,-71.823],cab:['Lago Caburgua',-39.207,-71.797]};
const days=[
['Los Lagos','Chegada e Puerto Varas','Puerto Varas',['airport','montt','varas'],['Retirada do carro','Mercado Angelmó, se houver tempo','Orla e igreja histórica']],
['Los Lagos','Vulcão Osorno','Puerto Varas',['varas','ensenada','osorno'],['Neve e teleféricos, conforme operação','Mirantes e Ensenada']],
['Los Lagos','Petrohué e Todos los Santos','Puerto Varas',['varas','petro','todos'],['Cachoeiras do parque Vicente Pérez Rosales','Navegação opcional, conforme clima']],
['Los Lagos','Frutillar e Llanquihue','Puerto Varas',['varas','llan','frut'],['Teatro del Lago','Museu Colonial Alemão','Orla e cafeterias']],
['Los Lagos','Cochamó e Reloncaví','Puerto Varas',['varas','ensenada','coch'],['Estrada panorâmica','Vila e estuário']],
['Chiloé','Balsa, Ancud e Castro','Castro',['varas','pargua','ancud','castro'],['Travessia do Canal de Chacao','Forte San Antonio','Palafitas']],
['Chiloé','Castro e Dalcahue','Castro',['castro','dal'],['Igrejas históricas','Mercado de artesanato','Gastronomia chilota']],
['Los Ríos','Viagem até Valdivia','Valdivia',['castro','pargua','val'],['Travessia de volta ao continente','Ruta 5 Sur','Costanera, se houver tempo']],
['Los Ríos','Valdivia e litoral','Valdivia',['val','niebla'],['Mercado Fluvial','Jardim Botânico e Isla Teja','Forte de Niebla']],
['Los Ríos','Panguipulli e Puerto Fuy','Huilo Huilo',['val','pang','nelt','fuy'],['Lago Panguipulli','Lago Pirihueico','Mirantes da cordilheira']],
['Los Ríos','Reserva Huilo Huilo','Huilo Huilo',['nelt','salto'],['Cachoeiras e floresta','Portal de Los Ciervos, se aberto','Museu dos Vulcões']],
['Araucanía','Termas Geométricas e Pucón','Pucón',['nelt','pang','con','termas','lican','pucon'],['Águas termais em Coñaripe','Lago Calafquén','Confirme restrições para crianças']],
['Araucanía','Vulcão Villarrica','Pucón',['pucon','ski'],['Estação de montanha, se aberta','Brincadeiras na neve','Centro e orla de Pucón']],
['Araucanía','Ojos del Caburgua','Pucón',['pucon','ojos','cab'],['Cachoeiras e lago','Termas opcionais conforme clima']],
['Araucanía','Retorno a Puerto Montt','Retorno',['pucon','villar','airport'],['Saída cedo pela Ruta 5 Sur','Devolução do carro','Voo de retorno']]];

// Airport reference positions from DGAC Chile (AIP/IFIS).
const airportInfo=[
  {
    "key": "airport",
    "code": "PMC",
    "icao": "SCTE",
    "city": "Puerto Montt",
    "region": "Los Lagos",
    "name": "El Tepual",
    "lat": -41.438889,
    "lng": -73.093889,
    "note": "Aeroporto de chegada e retorno do roteiro original.",
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCTE"
  },
  {
    "key": "air_mhc",
    "code": "MHC",
    "icao": "SCPQ",
    "city": "Chiloé / Castro",
    "region": "Chiloé",
    "name": "Mocopulli",
    "lat": -42.340278,
    "lng": -73.715833,
    "note": "Alternativa para Chiloé, próximo de Dalcahue e Castro.",
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCPQ"
  },
  {
    "key": "air_zos",
    "code": "ZOS",
    "icao": "SCJO",
    "city": "Osorno",
    "region": "Los Lagos",
    "name": "Cañal Bajo – Carlos Hott Siebert",
    "lat": -40.611389,
    "lng": -73.060556,
    "note": "Alternativa de chegada ou saída no corredor da Ruta 5.",
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCJO"
  },
  {
    "key": "air_zal",
    "code": "ZAL",
    "icao": "SCVD",
    "city": "Valdivia",
    "region": "Los Ríos",
    "name": "Pichoy",
    "lat": -39.649444,
    "lng": -73.086389,
    "note": "Alternativa de acesso à região de Los Ríos.",
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCVD"
  },
  {
    "key": "air_zco",
    "code": "ZCO",
    "icao": "SCQP",
    "city": "Temuco / Freire",
    "region": "Araucanía",
    "name": "La Araucanía",
    "lat": -38.925833,
    "lng": -72.651389,
    "note": "Alternativa para terminar a viagem perto da região de Pucón; confirme devolução do carro em outro aeroporto.",
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCQP"
  },
  {
    "key": "air_zpc",
    "code": "ZPC",
    "icao": "SCPC",
    "city": "Pucón",
    "region": "Araucanía",
    "name": "Aeródromo de Pucón",
    "lat": -39.291389,
    "lng": -71.920833,
    "note": "Aeródromo regional; não conte com voos comerciais regulares no inverno sem confirmar a oferta.",
    "local": true,
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCPC"
  }
  ,{
    "key": "air_puq",
    "code": "PUQ",
    "icao": "SCCI",
    "city": "Punta Arenas",
    "region": "Magallanes",
    "name": "Presidente Carlos Ibáñez del Campo",
    "lat": -53.003611,
    "lng": -70.853611,
    "note": "Porta de entrada da Patagônia austral. Fica fora do roteiro original de 15 dias; avalie voos internos e um trecho separado de carro.",
    "outsideRoute": true,
    "source": "https://aipchile.dgac.gob.cl/mobile/aerodromo/designador/SCCI"
  }
];
const airportByKey=Object.fromEntries(airportInfo.map(a=>[a.key,a]));
airportInfo.forEach(a=>{if(a.key!=='airport')p[a.key]=[a.name+' – '+a.city+' ('+a.code+')',a.lat,a.lng]});
const url=k=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p[k][0]+', Chile');