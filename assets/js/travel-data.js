
const regions={'Los Lagos':'#087f70','Chiloé':'#a56a31','Los Ríos':'#386eb0','Araucanía':'#8056a6'};
const p={airport:['Aeroporto de Puerto Montt',-41.4389,-73.094],montt:['Puerto Montt / Angelmó',-41.485,-72.963],varas:['Puerto Varas',-41.319,-72.985],osorno:['Centro de montanha Volcán Osorno',-41.118,-72.529],ensenada:['Ensenada',-41.207,-72.55],petro:['Saltos del Petrohué',-41.136,-72.414],todos:['Lago Todos los Santos / Petrohué',-41.138,-72.402],frut:['Frutillar Bajo',-41.127,-73.03],llan:['Llanquihue',-41.258,-73.008],coch:['Cochamó',-41.493,-72.308],pargua:['Pargua / balsa',-41.794,-73.432],ancud:['Ancud',-41.868,-73.827],castro:['Castro',-42.48,-73.765],dal:['Dalcahue',-42.378,-73.65],val:['Valdivia',-39.814,-73.245],niebla:['Forte de Niebla',-39.87,-73.395],pang:['Panguipulli',-39.643,-72.331],nelt:['Neltume / Huilo Huilo',-39.853,-71.941],fuy:['Puerto Fuy',-39.868,-71.891],salto:['Salto Huilo Huilo',-39.865,-71.968],con:['Coñaripe',-39.566,-72.001],termas:['Termas Geométricas',-39.498,-71.866],lican:['Lican Ray',-39.489,-72.157],pucon:['Pucón',-39.273,-71.977],villar:['Villarrica',-39.285,-72.227],ski:['Centro de montanha Pillán',-39.387,-71.956],ojos:['Ojos del Caburgua',-39.237,-71.823],cab:['Lago Caburgua',-39.207,-71.797]};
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

const url=k=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p[k][0]+', Chile');