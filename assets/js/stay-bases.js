// Public planning references, not booked properties. Coordinates use the existing itinerary base towns.
// Airbnb public pages and example capacity/amenities checked 24/12/2026; availability and exact addresses unverified.
const stayBases=[
 {
  "key": "varas",
  "name": "Puerto Varas",
  "region": "Los Lagos",
  "start": 1,
  "end": 6,
  "search": "https://www.airbnb.com.br/puerto-varas-chile/stays",
  "area": "Centro / orla do Llanquihue",
  "reason": "Base para Osorno, Petrohué, Frutillar e Cochamó.",
  "example": {
   "name": "Apartamento em frente ao Lago Llanquihue",
   "url": "https://www.airbnb.com.br/rooms/22661494",
   "detail": "5 hóspedes · 2 quartos · 2 banheiros · aquecimento central e estacionamento anunciados."
  }
 },
 {
  "key": "castro",
  "name": "Castro (Chiloé)",
  "region": "Chiloé",
  "start": 6,
  "end": 8,
  "search": "https://www.airbnb.com.br/castro-chile/stays",
  "area": "Castro / Nercón",
  "reason": "Base para Castro, Dalcahue e arredores de Chiloé.",
  "example": {
   "name": "Casa aconchegante com vista para o mar em Nercón",
   "url": "https://www.airbnb.com.br/rooms/34183536",
   "detail": "5 hóspedes · 2 quartos · estacionamento anunciado; confirme aquecimento."
  }
 },
 {
  "key": "val",
  "name": "Valdivia",
  "region": "Los Ríos",
  "start": 8,
  "end": 10,
  "search": "https://www.airbnb.com.br/valdivia-chile/stays",
  "area": "Centro / Costanera / Isla Teja",
  "reason": "Base para Valdivia e o litoral de Niebla.",
  "example": {
   "name": "Horizonte de rua para rua | Vista panorâmica + estacionamento",
   "url": "https://www.airbnb.com.br/rooms/1795032907927872388",
   "detail": "5 hóspedes · 2 quartos · estacionamento anunciado; confirme aquecimento."
  }
 },
 {
  "key": "nelt",
  "name": "Huilo Huilo / Neltume",
  "region": "Los Ríos",
  "start": 10,
  "end": 12,
  "search": "https://www.airbnb.com.br/neltume-chile/stays",
  "area": "Neltume / Puerto Fuy",
  "reason": "Base para a reserva, cachoeiras e lago Pirihueico.",
  "example": {
   "name": "Tiny Fuy — Puerto Fuy",
   "url": "https://www.airbnb.com/rooms/805512765198460041",
   "detail": "5 hóspedes · 1 quarto e 3 sofás-cama · aquecimento e estacionamento anunciados. Avalie privacidade entre famílias; detectores não informados."
  }
 },
 {
  "key": "pucon",
  "name": "Pucón",
  "region": "Araucanía",
  "start": 12,
  "end": 15,
  "search": "https://www.airbnb.com.br/pucon-chile/stays",
  "area": "Centro / Lago Villarrica",
  "reason": "Base para Villarrica, Caburgua e passeios na neve.",
  "example": {
   "name": "Confortável departamento do centro de Pucón",
   "url": "https://www.airbnb.com.br/rooms/4058114",
   "detail": "5 hóspedes · 2 quartos · 2 banheiros · estacionamento anunciado."
  }
 }
].map((b,i)=>({...b,index:i+1,nights:b.end-b.start}));
const stayDates=b=>new Date(2027,6,14+b.start).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' – '+new Date(2027,6,14+b.end).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
const stayNights=b=>b.nights+' '+(b.nights===1?'noite':'noites');
function stayDetails(b){
 return '<div class="stay-info"><strong>Base '+b.index+' · '+b.name+'</strong><p><b>'+stayNights(b)+'</b> · '+stayDates(b)+' (datas sugeridas)</p><p>'+b.reason+'<br><small>Região para buscar: '+b.area+'</small></p><a class="stay-airbnb-link" href="'+b.search+'" target="_blank" rel="noopener">Buscar hospedagens no Airbnb ↗</a><div class="stay-example"><small>Exemplo de anúncio público para avaliar</small><a href="'+b.example.url+'" target="_blank" rel="noopener">'+b.example.name+' ↗</a><p>'+b.example.detail+'</p></div><small>Sem reserva ou cotação. Confirme datas, capacidade, aquecimento, detectores, acessibilidade e endereço com o anfitrião.</small></div>';
}
