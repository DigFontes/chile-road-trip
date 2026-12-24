// Local copies of licensed Wikimedia Commons photographs. Each entry links to the original file and license.
const photoManifest=Object.freeze({
  "varas": {
    "src": "assets/images/varas.jpg",
    "file": "Panoramica Puerto Varas 2023.jpg",
    "author": "Alexmrz",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Panoramica_Puerto_Varas_2023.jpg"
  },
  "osorno": {
    "src": "assets/images/osorno.jpg",
    "file": "Volcán Osorno, Puerto Varas, Chile.jpg",
    "author": "Gabriela Arriagada Bruneau",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Volc%C3%A1n_Osorno,_Puerto_Varas,_Chile.jpg"
  },
  "petro": {
    "src": "assets/images/petro.jpg",
    "file": "Saltos de Petrohue.JPG",
    "author": "Anne Sophie",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Saltos_de_Petrohue.JPG"
  },
  "todos": {
    "src": "assets/images/todos.jpg",
    "file": "Lago Todos los Santos, X Región de Los Lagos, Chile.jpg",
    "author": "Carlos Teixidor Cadenas",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Lago_Todos_los_Santos,_X_Regi%C3%B3n_de_Los_Lagos,_Chile.jpg"
  },
  "frut": {
    "src": "assets/images/frut.jpg",
    "file": "Muelle de Frutillar.jpg",
    "author": "Dylan.x.Parker",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Muelle_de_Frutillar.jpg"
  },
  "coch": {
    "src": "assets/images/coch.jpg",
    "file": "Estuario de reloncaví (34012429574).jpg",
    "author": "Nicolás from seno de reloncaví, Chile",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Estuario_de_reloncav%C3%AD_(34012429574).jpg"
  },
  "ancud": {
    "src": "assets/images/ancud.jpg",
    "file": "Ancud - Fuerte San Antonio.jpg",
    "author": "Catherina Rodas Krause",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Ancud_-_Fuerte_San_Antonio.jpg"
  },
  "castro": {
    "src": "assets/images/castro.jpg",
    "file": "Palafitos de Castro.jpg",
    "author": "Christian Córdova",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Palafitos_de_Castro.jpg"
  },
  "dal": {
    "src": "assets/images/dal.jpg",
    "file": "Iglesia y plaza de Dalcahue.jpg",
    "author": "Cristian Bórquez (Seo2) from Santiago de Chile, Chile",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Iglesia_y_plaza_de_Dalcahue.jpg"
  },
  "val": {
    "src": "assets/images/val.jpg",
    "file": "Costanera y feria fluvial de Valdivia.JPG",
    "author": "Lin linao",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Costanera_y_feria_fluvial_de_Valdivia.JPG"
  },
  "niebla": {
    "src": "assets/images/niebla.jpg",
    "file": "Fuerte Niebla.jpg",
    "author": "Manxuc",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Fuerte_Niebla.jpg"
  },
  "pang": {
    "src": "assets/images/pang.jpg",
    "file": "Lago Panguipulli.jpg",
    "author": "KG Photography",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Lago_Panguipulli.jpg"
  },
  "nelt": {
    "src": "assets/images/nelt.jpg",
    "file": "Reserva Huilo Huilo 06.jpg",
    "author": "Maritza Figueroa Saavedra",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Reserva_Huilo_Huilo_06.jpg"
  },
  "fuy": {
    "src": "assets/images/fuy.jpg",
    "file": "PuertoFuyPirihueico.jpg",
    "author": "Clunk",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:PuertoFuyPirihueico.jpg"
  },
  "salto": {
    "src": "assets/images/salto.jpg",
    "file": "Salto Huilo-Huilo.jpg",
    "author": "Jose.goooo",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Salto_Huilo-Huilo.jpg"
  },
  "termas": {
    "src": "assets/images/termas.jpg",
    "file": "Termas Geometricas.jpg",
    "author": "Aeveraal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Termas_Geometricas.jpg"
  },
  "pucon": {
    "src": "assets/images/pucon.jpg",
    "file": "Pucón, Villarrica 01.jpg",
    "author": "Draceane",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Puc%C3%B3n,_Villarrica_01.jpg"
  },
  "ski": {
    "src": "assets/images/ski.jpg",
    "file": "J25 059 Volcán Villarrica, Centro de Ski.jpg",
    "author": "Falk2",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:J25_059_Volc%C3%A1n_Villarrica,_Centro_de_Ski.jpg"
  },
  "ojos": {
    "src": "assets/images/ojos.jpg",
    "file": "Ojos del Caburgua, Chile.JPG",
    "author": "Qaywsx",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Ojos_del_Caburgua,_Chile.JPG"
  },
  "cab": {
    "src": "assets/images/cab.jpg",
    "file": "Lago Caburgua, Chile.JPG",
    "author": "Qaywsx",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Lago_Caburgua,_Chile.JPG"
  }
});
function photoFor(key){return photoManifest[key]||null}
function fillPhoto(el,key,credit){
 const photo=photoFor(key==='Puerto Varas'?'varas':key);if(!el||!photo)return;
 const loader=document.getElementById('heroPhotoLoading');if(loader)loader.hidden=false;
 el.onload=()=>{if(loader)loader.hidden=true;if(credit){credit.href=photo.source;credit.textContent='Foto: '+photo.author+' · '+photo.license;credit.hidden=false}};
 el.onerror=()=>{if(loader)loader.hidden=true;el.hidden=true;if(credit)credit.hidden=true};
 el.hidden=false;el.src=photo.src;
}
