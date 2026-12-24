const dayHash=location.hash?.match(/^#dia-(\d+)$/);let selected=dayHash&&+dayHash[1]>=1&&+dayHash[1]<=15?+dayHash[1]-1:-1,filter='Todos',done={};try{done=JSON.parse(localStorage.getItem('chile-days')||'{}')}catch(e){};let map,layer,showAirports=true,showRentals=true,showStays=true,showTimes=true,airportOverview=selected<0;const airportMarkers=new Map(),rentalMarkers=new Map(),stayMarkers=new Map();const lat=k=>[p[k][1],p[k][2]];const directions=keys=>{let pts=keys.map(k=>p[k][1]+','+p[k][2]);return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+pts[0]+'&destination='+pts.at(-1)+(pts.length>2?'&waypoints='+encodeURIComponent(pts.slice(1,-1).join('|')):'')};
function dayDrive(i){
 const legs=drivingLegs[i], total=driveTotal(legs);
 return '<div class="drive-breakdown"><h4>Deslocamentos do dia</h4><ol class="drive-legs">'+legs.map(l=>'<li><span>'+p[l.from][0]+' → '+p[l.to][0]+'</span><strong>'+driveLabel(l)+'</strong></li>').join('')+'</ol><div class="drive-total"><span>Total estimado (sem visitas)</span><strong>'+driveLabel(total)+'</strong></div>'+(ferryDay(i)?'<p class="muted">Inclui trecho de balsa no Canal de Chacao; fila, embarque e atrasos não estão previstos.</p>':'')+'</div>';
}
function render(){if(dayPicker)dayPicker.value=String(selected);document.getElementById('filters').innerHTML=['Todos',...Object.keys(regions)].map(r=>`<button class="${filter===r?'active':''}" data-filter="${r}">${r}</button>`).join('');document.getElementById('days').innerHTML=days.map((d,i)=>filter!=='Todos'&&d[0]!==filter?'':`<article class="day ${selected===i?'selected':''}" data-day="${i}" tabindex="0" role="button" aria-expanded="${selected===i}"><div class="dayhead"><span class="num" style="background:${regions[d[0]]}">${String(i+1).padStart(2,'0')}</span><div><h3>${d[1]}</h3><div class="muted">${d[2]} · ${new Date(2027,6,15+i).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</div><div class="day-drive">🚙 ${driveLabel(driveTotal(drivingLegs[i]))}${ferryDay(i)?' · balsa':''}</div></div></div>${selected===i?`<div class="detail"><a class="btn mobile-route-jump" href="#routeMap">Ver este dia no mapa ↑</a><ul>${d[4].map(x=>`<li>${x}</li>`).join('')}</ul><a href="${directions(drivingStops(i))}" target="_blank" rel="noopener">Abrir trajeto no Google Maps ↗</a>${dayDrive(i)}<div>${[...new Set(drivingStops(i))].map(k=>`<a style="display:block;font-size:12px" href="${url(k)}" target="_blank" rel="noopener">${p[k][0]} ↗</a>`).join('')}</div><label class="check"><input type="checkbox" data-check="${i}" ${done[i]?'checked':''}> Dia concluído</label></div>`:''}</article>`).join('');document.getElementById('progress').textContent=Object.values(done).filter(Boolean).length+'/15';document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;selected=-1;airportOverview=false;render();draw()});document.querySelectorAll('[data-day]').forEach(b=>{const go=()=>{selected=Number(b.dataset.day);airportOverview=false;render();draw()};b.onclick=e=>{if(!e.target.closest('a,input,label'))go()};b.onkeydown=e=>{if(e.target===b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go()}}});document.querySelectorAll('[data-check]').forEach(b=>b.onchange=()=>{done[b.dataset.check]=b.checked;try{localStorage.setItem('chile-days',JSON.stringify(done))}catch(e){}document.getElementById('progress').textContent=Object.values(done).filter(Boolean).length+'/15'})}

function activeDays(){return days.map((d,i)=>({d,i})).filter(({d,i})=>selected>=0?i===selected:filter==='Todos'||d[0]===filter)}
function visibleAirports(){
 const region=selected>=0?days[selected][0]:filter;
 const routeKeys=new Set(activeDays().flatMap(({d})=>d[3]));
 return airportInfo.filter(a=>routeKeys.has(a.key)||(showAirports&&(region==='Todos'||a.region===region)&&(!a.outsideRoute||airportOverview)));
}
// Each rental cluster uses the airport reference coordinate. The offset is visual only.
function visibleRentals(){
 if(!showRentals)return [];
 const region=selected>=0?days[selected][0]:filter, routeKeys=new Set(activeDays().flatMap(({i})=>drivingStops(i)));
 return airportInfo.filter(a=>rentalBranches[a.key]&&(routeKeys.has(a.key)||((region==='Todos'||a.region===region)&&(!a.outsideRoute||airportOverview))));
}
function visibleStays(){
 if(!showStays)return [];
 if(selected>=0)return stayBases.filter(b=>selected+1>=b.start&&selected+1<=b.end);
 return stayBases.filter(b=>filter==='Todos'||b.region===filter);
}
function arrivalsAt(key,active=activeDays()){
 return active.flatMap(({i})=>drivingLegs[i].flatMap((leg,j)=>leg.to===key?[{i,leg,start:drivingLegs[i][0].from,cumulative:driveTotal(drivingLegs[i].slice(0,j+1)),returning:leg.to===drivingLegs[i][0].from}]:[]));
}
function markerTime(key,active=activeDays()){
 const a=arrivalsAt(key,active)[0];
 if(a)return (a.returning?'Volta ':'')+'≈ '+driveTime(a.leg.min);
 return active.some(({i})=>drivingStops(i)[0]===key)?'Partida':'';
}
function timePopup(key,active=activeDays()){
 const entries=arrivalsAt(key,active);
 const starts=active.filter(({i})=>drivingStops(i)[0]===key).map(({i})=>i+1);
 return (starts.length?'<p class="map-departure">Partida: dia'+(starts.length>1?'s ':' ')+starts.join(', ')+'</p>':'')+
 (entries.length?'<div class="map-arrivals"><strong>🚙 Tempo estimado de carro</strong>'+entries.map(a=>'<div class="map-arrival"><span>Dia '+(a.i+1)+(a.returning?' · retorno':'')+' · desde '+p[a.leg.from][0]+'</span><b>'+driveLabel(a.leg)+'</b>'+(a.leg.from!==a.start?'<small>Desde '+p[a.start][0]+' (via paradas): '+driveLabel(a.cumulative)+'</small>':'')+(ferryDay(a.i)?'<small>Dia com balsa; espera não incluída.</small>':'')+'</div>').join('')+'</div>':'')+
 (entries.length?'<small class="map-estimate-note">Estimativa rodoviária, sem trânsito atual ou condições de inverno.</small>':'');
}
function rentalPopup(a){
 const branches=rentalBranches[a.key];
 return '<div class="map-rental-popup"><strong>🚗 Locadoras · '+a.code+'</strong><p>'+a.city+' · '+a.name+'</p><small>Localização de referência no aeroporto. Confirme o balcão e a retirada.</small><ul>'+branches.map(([name,site])=>'<li><b>'+name+'</b><div><a href="'+site+'" target="_blank" rel="noopener">Site oficial ↗</a> · <a href="'+rentalMaps(name,a)+'" target="_blank" rel="noopener">Localização no Maps ↗</a></div></li>').join('')+'</ul><a href="planejamento.html#locadoras">Comparar locadoras ↗</a></div>';
}
function updateMapTimeClass(){
 const el=document.getElementById('map');
 const readable=selected>=0||(map?(!map.getZoom||map.getZoom()>=8):activeDays().length<=2);
 el.classList?.toggle('show-drive-times',showTimes&&readable);
 document.getElementById('mapTimeHint').textContent=showTimes?(readable?'Os tempos junto aos pontos são desde a parada anterior. Clique para ver distâncias e detalhes.':(map?'Aproxime o mapa ou selecione um dia para visualizar os tempos nos pontos. Clique em um marcador para ver o tempo e a distância.':'Selecione um dia para visualizar os tempos no esquema geográfico.')):'Tempos ocultos no mapa. Clique em qualquer ponto para consultar as estimativas.';
}
function airportPopup(a){
 return '<strong>'+a.name+' ('+a.code+')</strong><br>'+a.city+' · '+(a.local?'Aeródromo regional':a.outsideRoute?'Aeroporto internacional · Patagônia austral':'Aeroporto regional')+'<p>'+a.note+'</p>'+timePopup(a.key)+'<a href="'+url(a.key)+'" target="_blank" rel="noopener">Localização no Google Maps ↗</a><br><a href="'+a.source+'" target="_blank" rel="noopener">Ficha oficial DGAC ↗</a>'+(rentalBranches[a.key]?'<p class="airport-rentals"><b>Locadoras:</b> '+rentalBranches[a.key].map(([name,site])=>'<a href="'+site+'" target="_blank" rel="noopener">'+name+'</a>').join(' · ')+'<br><a href="planejamento.html#locadoras">Comparar locadoras ↗</a></p>':'');
}
function draw(){
 if(dayPicker)dayPicker.value=String(selected);
 document.getElementById('maptitle').textContent=selected>=0?'Dia '+(selected+1)+' · '+days[selected][1]:airportOverview?'Sul do Chile e Patagônia austral':filter==='Todos'?'Mapa da viagem':filter;
 const overviewButton=document.getElementById('airportOverview');overviewButton.setAttribute?.('aria-pressed',String(airportOverview));
 airportMarkers.clear();rentalMarkers.clear();stayMarkers.clear();
 document.getElementById('stayMapCount').textContent=visibleStays().length+' bases · '+visibleStays().reduce((sum,b)=>sum+b.nights,0)+' noites';
 document.getElementById('rentalMapCount').textContent=visibleRentals().length+' aeroportos · '+visibleRentals().reduce((sum,a)=>sum+rentalBranches[a.key].length,0)+' unidades';
 if(!map){updateMapTimeClass();schematic();return}
 layer.clearLayers();const active=activeDays(),seen=new Set(),bounds=[];
 active.forEach(({d,i})=>{
  const coords=drivingStops(i).map(lat);
  L.polyline(coords,{color:regions[d[0]],weight:selected>=0?4:2,opacity:.7,dashArray:'6 7'}).addTo(layer);
  d[3].forEach((k,j)=>{
   if(seen.has(k))return;seen.add(k);bounds.push(lat(k));
   if(airportByKey[k])return; // airport endpoints are drawn with their own symbols
   const time=markerTime(k,active);
   const icon=L.divIcon({className:'route-point-icon',html:'<div class="marker" style="background:'+regions[d[0]]+';width:28px;height:28px">'+(selected>=0?j+1:i+1)+'</div>'+(time?'<span class="map-drive-chip">'+time+'</span>':''),iconSize:[28,28],iconAnchor:[14,14]});
   L.marker(lat(k),{icon,title:p[k][0]+(time?' · '+time:'')}).addTo(layer).bindPopup('<b>'+p[k][0]+'</b>'+timePopup(k,active)+'<br><a href="'+url(k)+'" target="_blank" rel="noopener">Abrir no Google Maps ↗</a>',{maxWidth:260,maxHeight:280});
  });
 });
 visibleAirports().forEach(a=>{
  const time=markerTime(a.key,active);
  const icon=L.divIcon({className:'airport-icon',html:'<div class="airport-marker'+(a.local?' local':'')+'"><span aria-hidden="true">✈</span><strong>'+a.code+(a.outsideRoute?' · Punta Arenas':'')+'</strong></div>'+(time?'<span class="map-drive-chip airport-drive-chip">'+time+'</span>':''),iconSize:[a.outsideRoute?136:58,30],iconAnchor:[a.outsideRoute?68:29,15]});
  const marker=L.marker(lat(a.key),{icon,title:a.city+' – '+a.name+' ('+a.code+')',zIndexOffset:700}).addTo(layer).bindPopup(airportPopup(a),{maxWidth:260,maxHeight:280});
  airportMarkers.set(a.key,marker);
  if(selected<0&&!seen.has(a.key)&&(!a.outsideRoute||airportOverview))bounds.push(lat(a.key));
 });
 visibleRentals().forEach(a=>{
  const branches=rentalBranches[a.key], label='🚗 '+a.code+' · '+branches.length;
  const icon=L.divIcon({className:'rental-map-icon',html:'<div class="rental-map-marker">'+label+'</div>',iconSize:[84,26],iconAnchor:[42,showAirports||seen.has(a.key)?-19:13]});
  const marker=L.marker(lat(a.key),{icon,title:'Locadoras de veículos · '+a.city+' ('+a.code+')',zIndexOffset:850}).addTo(layer).bindPopup(rentalPopup(a),{maxWidth:260,maxHeight:280});
  rentalMarkers.set(a.key,marker);
  if(selected<0&&!seen.has(a.key))bounds.push(lat(a.key));
 });
 visibleStays().forEach(b=>{
  const icon=L.divIcon({className:'stay-map-icon',html:'<div class="stay-map-marker">🏠 B'+b.index+' · '+b.nights+'n</div>',iconSize:[78,25],iconAnchor:[88,34]});
  const marker=L.marker(lat(b.key),{icon,title:'Hospedagem · '+b.name+' · '+stayNights(b),zIndexOffset:800}).addTo(layer).bindPopup(stayDetails(b),{maxWidth:260,maxHeight:280});
  stayMarkers.set(b.key,marker);
  if(!seen.has(b.key))bounds.push(lat(b.key));
 });
 if(bounds.length)map.fitBounds(bounds,{padding:airportOverview?[73,55]:[52,52],maxZoom:selected>=0?13:11});
 updateMapTimeClass();
}
document.getElementById('legend').innerHTML=Object.entries(regions).map(([r,c])=>'<span><i class="dot" style="background:'+c+'"></i>'+r+'</span>').join('')+'<span><i class="airport-mini" aria-hidden="true">✈</i> Aeroportos</span><span><i class="rental-mini" aria-hidden="true">🚗</i> Locadoras (número de unidades)</span><span><i class="stay-mini" aria-hidden="true">🏠</i> Base de hospedagem</span><span><i class="time-mini" aria-hidden="true">≈ 20 min</i> Tempo desde a parada anterior</span>';
document.getElementById('reset').onclick=()=>{selected=-1;filter='Todos';airportOverview=false;render();draw()};
const airportToggle=document.getElementById('showAirports');
airportToggle.onchange=()=>{showAirports=airportToggle.checked;draw()};
document.getElementById('airportOverview').onclick=()=>{selected=-1;filter='Todos';airportOverview=true;showAirports=true;airportToggle.checked=true;render();draw()};
const rentalToggle=document.getElementById('showRentals'),stayToggle=document.getElementById('showStays'), timeToggle=document.getElementById('showTimes');
rentalToggle.onchange=()=>{showRentals=rentalToggle.checked;draw()};
stayToggle.onchange=()=>{showStays=stayToggle.checked;draw()};
const stayList=document.getElementById('stayMapList');
stayList.innerHTML=stayBases.map(b=>'<article id="stay-'+b.index+'" class="stay-map-entry"><button type="button" data-stay="'+b.key+'">🏠 B'+b.index+' · '+b.name+' · '+stayNights(b)+'</button><div><a href="'+b.search+'" target="_blank" rel="noopener">Buscar no Airbnb ↗</a> · <a href="'+b.example.url+'" target="_blank" rel="noopener">Ver anúncio de exemplo ↗</a></div></article>').join('');
function focusStay(key){
 const b=stayBases.find(x=>x.key===key);if(!b)return;
 selected=-1;filter='Todos';airportOverview=false;showStays=true;stayToggle.checked=true;render();draw();
 if(map){map.setView(lat(key),12);stayMarkers.get(key)?.openPopup();document.getElementById('maptitle').textContent='Base '+b.index+' · '+b.name}
 else{document.getElementById('stayMapPanel').open=true;document.getElementById('stay-'+b.index).scrollIntoView?.({behavior:'smooth',block:'center'})}
}
stayList.querySelectorAll('[data-stay]').forEach(b=>b.onclick=()=>focusStay(b.dataset.stay));
document.getElementById('stayOverview').onclick=()=>{selected=-1;filter='Todos';airportOverview=false;showStays=true;stayToggle.checked=true;render();draw();document.getElementById('stayMapPanel').open=true;if(map)map.fitBounds(stayBases.map(b=>lat(b.key)),{padding:[95,55],maxZoom:10});document.getElementById('maptitle').textContent='5 bases de hospedagem · 14 noites';};
timeToggle.onchange=()=>{showTimes=timeToggle.checked;if(map)updateMapTimeClass();else{updateMapTimeClass();schematic()}};
const rentalList=document.getElementById('rentalMapList');
rentalList.innerHTML=airportInfo.filter(a=>rentalBranches[a.key]).map(a=>'<article id="rental-'+a.code+'" class="rental-map-entry"><button type="button" data-rental="'+a.key+'">🚗 '+a.code+' · '+a.city+' ('+rentalBranches[a.key].length+')</button><div>'+rentalBranches[a.key].map(([name,site])=>'<a href="'+rentalMaps(name,a)+'" target="_blank" rel="noopener">'+name+' ↗</a>').join(' · ')+'</div></article>').join('');
function focusRental(key){
 selected=-1;filter='Todos';airportOverview=!!airportByKey[key]?.outsideRoute;showRentals=true;rentalToggle.checked=true;render();draw();
 if(map){map.setView(lat(key),12);rentalMarkers.get(key)?.openPopup();document.getElementById('maptitle').textContent='Locadoras · '+airportByKey[key].city+' ('+airportByKey[key].code+')'}
 else{document.getElementById('map').scrollIntoView?.({behavior:'smooth',block:'center'})}
}
rentalList.querySelectorAll('[data-rental]').forEach(b=>b.onclick=()=>focusRental(b.dataset.rental));
document.getElementById('rentalOverview').onclick=()=>{selected=-1;filter='Todos';airportOverview=true;showRentals=true;rentalToggle.checked=true;render();draw();document.getElementById('rentalMapPanel').open=true};
const airportList=document.getElementById('airportList');
airportList.innerHTML=airportInfo.map(a=>'<button type="button" data-airport="'+a.key+'" title="'+a.name+'"><span class="airport-code">✈ '+a.code+'</span><span>'+a.city+(a.local?' · aeródromo':a.outsideRoute?' · Patagônia':'')+'</span></button>').join('');
function focusAirport(key){selected=-1;filter='Todos';airportOverview=!!airportByKey[key]?.outsideRoute;showAirports=true;airportToggle.checked=true;render();draw();
 if(map){map.setView(lat(key),11);airportMarkers.get(key)?.openPopup();document.getElementById('maptitle').textContent=airportByKey[key].city+' ('+airportByKey[key].code+')'}
 else{document.getElementById('map').scrollIntoView?.({behavior:'smooth',block:'center'});}
}
airportList.querySelectorAll('[data-airport]').forEach(b=>{b.onclick=()=>focusAirport(b.dataset.airport)});
document.getElementById('focusPuq').onclick=()=>focusAirport('air_puq');
function schematic(){
 const el=document.getElementById('map'),active=activeDays(),aps=visibleAirports().filter(a=>!a.outsideRoute||airportOverview),rentals=visibleRentals(),stays=visibleStays(),keys=[...new Set([...active.flatMap(({d})=>d[3]),...aps.map(a=>a.key),...rentals.map(a=>a.key),...stays.map(b=>b.key)])];
 const xs=keys.map(k=>p[k][2]),ys=keys.map(k=>p[k][1]);const minX=Math.min(...xs)-.15,maxX=Math.max(...xs)+.15,minY=Math.min(...ys)-.15,maxY=Math.max(...ys)+.15;
 const xy=k=>[70+(p[k][2]-minX)/(maxX-minX)*460,35+(maxY-p[k][1])/(maxY-minY)*530];
 const routes=active.map(({d,i})=>'<polyline points="'+drivingStops(i).map(k=>xy(k).join(',')).join(' ')+'" fill="none" stroke="'+regions[d[0]]+'" stroke-width="2" stroke-dasharray="5 4"/>').join('');
 const pins=keys.filter(k=>!airportByKey[k]).map(k=>{const [x,y]=xy(k),time=markerTime(k,active),label=showTimes&&time&&(selected>=0||keys.length<12);return '<a href="'+url(k)+'" target="_blank" rel="noopener"><circle cx="'+x+'" cy="'+y+'" r="6" fill="#146c5b" stroke="white" stroke-width="2"/><title>'+p[k][0]+(time?' · '+time:'')+'</title>'+(keys.length<10?'<text x="'+(x+8)+'" y="'+(y-7)+'" font-size="11" fill="#17332e">'+p[k][0]+'</text>':'')+(label?'<text class="schematic-drive-time" x="'+(x+8)+'" y="'+(y+12)+'" font-size="11" font-weight="700" fill="#17332e" stroke="#fff" stroke-width="3" paint-order="stroke">'+time+'</text>':'')+'</a>'}).join('');
 const airportPins=aps.map(a=>{const [x,y]=xy(a.key),w=a.outsideRoute?124:50,time=markerTime(a.key,active),label=showTimes&&time&&(selected>=0||keys.length<12);return '<a href="'+url(a.key)+'" target="_blank" rel="noopener"><title>'+a.name+' ('+a.code+')'+(time?' · '+time:'')+'</title><rect x="'+(x-w/2)+'" y="'+(y-10)+'" width="'+w+'" height="20" rx="5" fill="'+(a.local?'#475569':'#2659a6')+'" stroke="white" stroke-width="1.5"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="white">✈ '+a.code+(a.outsideRoute?' · Punta Arenas':'')+'</text>'+(label?'<text class="schematic-drive-time" x="'+x+'" y="'+(y-15)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#17332e" stroke="#fff" stroke-width="3" paint-order="stroke">'+time+'</text>':'')+'</a>'}).join('');
 const rentalPins=rentals.map(a=>{const [x,y]=xy(a.key),dy=aps.some(b=>b.key===a.key)?15:0;return '<a class="schematic-rental" href="#rental-'+a.code+'"><title>Locadoras · '+a.city+' · '+rentalBranches[a.key].map(b=>b[0]).join(', ')+'</title><rect x="'+(x-35)+'" y="'+(y+dy)+'" width="70" height="19" rx="5" fill="#7c3aed" stroke="white" stroke-width="1.5"/><text x="'+x+'" y="'+(y+dy+13)+'" text-anchor="middle" font-size="10" font-weight="700" fill="white">🚗 '+a.code+' · '+rentalBranches[a.key].length+'</text></a>'}).join('');
 const stayPins=stays.map(b=>{const [x,y]=xy(b.key),sx=x-76;return '<a class="schematic-stay" href="#stay-'+b.index+'"><title>Base '+b.index+' · '+b.name+' · '+stayNights(b)+'</title><rect x="'+sx+'" y="'+(y-29)+'" width="68" height="20" rx="5" fill="#b45309" stroke="white" stroke-width="1.5"/><text x="'+(sx+34)+'" y="'+(y-15)+'" text-anchor="middle" font-size="10" font-weight="700" fill="white">🏠 B'+b.index+' · '+b.nights+'n</text></a>'}).join('');
 el.innerHTML='<svg viewBox="0 0 600 600" style="width:100%;height:100%" aria-label="Esquema geográfico sem mapa base"><rect width="600" height="600" fill="#e9f1ed"/>'+routes+pins+airportPins+rentalPins+stayPins+'</svg>';
 el.querySelectorAll?.('.schematic-rental')?.forEach(link=>link.addEventListener('click',()=>{document.getElementById('rentalMapPanel').open=true;}));
 el.querySelectorAll?.('.schematic-stay')?.forEach(link=>link.addEventListener('click',()=>{document.getElementById('stayMapPanel').open=true;}));
}
const status=document.getElementById('mapstatus');let mapLoadingTimer=null;
function setMapLoading(pending){clearTimeout(mapLoadingTimer);mapLoadingTimer=null;document.getElementById('mapLoading').hidden=!pending;document.getElementById('map').setAttribute?.('aria-busy',String(pending));if(pending)mapLoadingTimer=setTimeout(()=>{if(map)fallback()},18000);}
function fallback(){setMapLoading(false);if(map){const oldMap=map;map=null;oldMap.remove();}status.textContent='Mapa base indisponível ou modo local. Exibindo esquema geográfico aproximado, sem rodovias. Os links do Google Maps continuam disponíveis.';draw();}
document.getElementById('share').onclick=async()=>{const button=document.getElementById('share');if(button.disabled)return;if(location.protocol==='file:'){alert('Publique no GitHub Pages antes de compartilhar o link.');return;}button.disabled=true;button.setAttribute?.('data-loading','true');button.textContent='Compartilhando…';try{if(navigator.share){await navigator.share({title:document.title,url:location.href});}else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);alert('Link copiado!');}else{prompt('Copie o link:',location.href);}}catch(e){if(e.name!=='AbortError')prompt('Copie o link:',location.href);}finally{button.disabled=false;button.setAttribute?.('data-loading','false');button.textContent='Compartilhar'}};
const dayPicker=document.getElementById('mapDaySelect');
if(dayPicker){dayPicker.innerHTML='<option value="-1">Roteiro completo</option>'+days.map((d,i)=>'<option value="'+i+'">Dia '+(i+1)+' · '+d[1]+'</option>').join('');dayPicker.onchange=()=>{selected=Number(dayPicker.value);filter='Todos';airportOverview=false;render();draw();};}
document.getElementById('driveSummary').textContent=driveLabel(driveTotal(drivingLegs.flat()));
render();
if(window.L && location.protocol!=='file:'){
 try{
  map=L.map('map',{scrollWheelZoom:false});map.on?.('zoomend',updateMapTimeClass);let errors=0;setMapLoading(true);
  const base=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
  base.on('loading',()=>{if(map){errors=0;setMapLoading(true)}});
  base.on('load',()=>{if(map){setMapLoading(false);status.textContent=errors?'Mapa carregado com falhas em algumas áreas. Os links do Google Maps continuam disponíveis.':'Mapa online OpenStreetMap. Se indisponível, será exibido um esquema geográfico.'}});
  base.on('tileerror',()=>{if(map&&++errors>=6)fallback()});
  status.textContent='Carregando mapa OpenStreetMap…';base.addTo(map);layer=L.layerGroup().addTo(map);draw();
 }catch(e){fallback()}
}else{fallback();}

const baseHash=location.hash?.match(/^#base-([1-5])$/);if(baseHash){document.getElementById('stayMapPanel').open=true;focusStay(stayBases[Number(baseHash[1])-1].key);}

