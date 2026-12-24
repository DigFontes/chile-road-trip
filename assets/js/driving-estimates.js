// OSRM driving route legs queried 2026-12-24; OSM road network, not live traffic.
// Distances in km, duration rounded to whole minutes. No straight-line estimates.
const drivingLegs=[
 [
  {
   "from": "airport",
   "to": "montt",
   "km": 14.9,
   "min": 20
  },
  {
   "from": "montt",
   "to": "varas",
   "km": 19.5,
   "min": 21
  }
 ],
 [
  {
   "from": "varas",
   "to": "ensenada",
   "km": 45,
   "min": 55
  },
  {
   "from": "ensenada",
   "to": "osorno",
   "km": 15,
   "min": 24
  },
  {
   "from": "osorno",
   "to": "varas",
   "km": 59.9,
   "min": 79
  }
 ],
 [
  {
   "from": "varas",
   "to": "petro",
   "km": 60.1,
   "min": 77
  },
  {
   "from": "petro",
   "to": "todos",
   "km": 1,
   "min": 2
  },
  {
   "from": "todos",
   "to": "varas",
   "km": 61.1,
   "min": 80
  }
 ],
 [
  {
   "from": "varas",
   "to": "llan",
   "km": 9.5,
   "min": 10
  },
  {
   "from": "llan",
   "to": "frut",
   "km": 22.4,
   "min": 20
  },
  {
   "from": "frut",
   "to": "varas",
   "km": 31.5,
   "min": 27
  }
 ],
 [
  {
   "from": "varas",
   "to": "ensenada",
   "km": 45,
   "min": 55
  },
  {
   "from": "ensenada",
   "to": "coch",
   "km": 48.2,
   "min": 57
  },
  {
   "from": "coch",
   "to": "varas",
   "km": 93.7,
   "min": 113
  }
 ],
 [
  {
   "from": "varas",
   "to": "pargua",
   "km": 71.9,
   "min": 55
  },
  {
   "from": "pargua",
   "to": "ancud",
   "km": 40.2,
   "min": 65
  },
  {
   "from": "ancud",
   "to": "castro",
   "km": 82.1,
   "min": 87
  }
 ],
 [
  {
   "from": "castro",
   "to": "dal",
   "km": 19,
   "min": 26
  },
  {
   "from": "dal",
   "to": "castro",
   "km": 18.8,
   "min": 25
  }
 ],
 [
  {
   "from": "castro",
   "to": "pargua",
   "km": 115.8,
   "min": 141
  },
  {
   "from": "pargua",
   "to": "val",
   "km": 266.3,
   "min": 192
  }
 ],
 [
  {
   "from": "val",
   "to": "niebla",
   "km": 17.3,
   "min": 23
  },
  {
   "from": "niebla",
   "to": "val",
   "km": 17,
   "min": 22
  }
 ],
 [
  {
   "from": "val",
   "to": "pang",
   "km": 117.7,
   "min": 119
  },
  {
   "from": "pang",
   "to": "nelt",
   "km": 56.3,
   "min": 66
  },
  {
   "from": "nelt",
   "to": "fuy",
   "km": 6.4,
   "min": 9
  },
  {
   "from": "fuy",
   "to": "nelt",
   "km": 6.4,
   "min": 9
  }
 ],
 [
  {
   "from": "nelt",
   "to": "salto",
   "km": 4.2,
   "min": 16
  },
  {
   "from": "salto",
   "to": "nelt",
   "km": 4.2,
   "min": 16
  }
 ],
 [
  {
   "from": "nelt",
   "to": "pang",
   "km": 56.4,
   "min": 66
  },
  {
   "from": "pang",
   "to": "con",
   "km": 36.5,
   "min": 41
  },
  {
   "from": "con",
   "to": "termas",
   "km": 18.2,
   "min": 29
  },
  {
   "from": "termas",
   "to": "lican",
   "km": 37.6,
   "min": 52
  },
  {
   "from": "lican",
   "to": "pucon",
   "km": 49.9,
   "min": 52
  }
 ],
 [
  {
   "from": "pucon",
   "to": "ski",
   "km": 15.9,
   "min": 32
  },
  {
   "from": "ski",
   "to": "pucon",
   "km": 15.4,
   "min": 32
  }
 ],
 [
  {
   "from": "pucon",
   "to": "ojos",
   "km": 18.8,
   "min": 21
  },
  {
   "from": "ojos",
   "to": "cab",
   "km": 4.8,
   "min": 7
  },
  {
   "from": "cab",
   "to": "pucon",
   "km": 22.9,
   "min": 25
  }
 ],
 [
  {
   "from": "pucon",
   "to": "villar",
   "km": 25.2,
   "min": 28
  },
  {
   "from": "villar",
   "to": "airport",
   "km": 312.3,
   "min": 235
  }
 ]
];
const rentalBranches={
 "airport": [
  [
   "Europcar",
   "https://www.europcar.cl/sucursales"
  ],
  [
   "Chilean Rent-A-Car",
   "https://www.chileanrentacar.cl/pt/filial-puerto-montt/"
  ],
  [
   "Lucano Rent a Car",
   "https://www.lucanorent.cl/es/arriendo-auto-puerto-montt"
  ]
 ],
 "air_zco": [
  [
   "Europcar",
   "https://www.europcar.cl/sucursales"
  ],
  [
   "Chilean Rent-A-Car",
   "https://www.chileanrentacar.cl/sucursal-temuco/"
  ],
  [
   "Lucano Rent a Car",
   "https://www.lucanorent.cl/es/arriendo-auto-temuco"
  ]
 ],
 "air_mhc": [
  [
   "Salfa Rent",
   "https://www.salfarent.cl/sucursales/castro"
  ],
  [
   "SSUR Rent a Car",
   "https://ssurrentacar.cl/pt/filiais"
  ]
 ],
 "air_zos": [
  [
   "Salfa Rent",
   "https://www.salfarent.cl/sucursales/osorno"
  ]
 ],
 "air_zal": [
  [
   "Europcar",
   "https://www.europcar.cl/sucursales"
  ],
  [
   "Econorent",
   "https://www.econorent.cl/sucursales?provincia_id=43"
  ]
 ],
 "air_puq": [
  [
   "Europcar",
   "https://www.europcar.cl/sucursales?comuna_id=339"
  ]
 ]
};
const rentalMaps=(name,a)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+' Aeropuerto '+a.name+' '+a.city+', Chile');
const driveTime=m=>m===0?'menos de 1 min':m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0')+' min':'');
const driveKm=k=>(k<10?k.toLocaleString('pt-BR',{maximumFractionDigits:1}):Math.round(k).toLocaleString('pt-BR'))+' km';
const driveTotal=legs=>legs.reduce((a,l)=>({km:a.km+l.km,min:a.min+l.min}),{km:0,min:0});
const driveLabel=l=>'≈ '+driveTime(l.min)+' · '+driveKm(l.km);
const drivingStops=i=>[drivingLegs[i][0].from,...drivingLegs[i].map(l=>l.to)];
const ferryDay=i=>i===5||i===7;
const destinationDrive=key=>{for(let i=0;i<drivingLegs.length;i++){const j=drivingLegs[i].findIndex(l=>l.to===key);if(j>=0)return {day:i,leg:drivingLegs[i][j],start:drivingLegs[i][0].from,cumulative:driveTotal(drivingLegs[i].slice(0,j+1)),intermediate:j>0,ferry:ferryDay(i)}}return null};
