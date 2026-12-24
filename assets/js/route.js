const dayHash=location.hash?.match(/^#dia-(\d+)$/);let selected=dayHash&&+dayHash[1]>=1&&+dayHash[1]<=15?+dayHash[1]-1:-1,filter='Todos',done={};try{done=JSON.parse(localStorage.getItem('chile-days')||'{}')}catch(e){};let map,layer,showAirports=true,airportOverview=selected<0;const airportMarkers=new Map();const lat=k=>[p[k][1],p[k][2]];const directions=keys=>{let pts=keys.map(k=>p[k][1]+','+p[k][2]);return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+pts[0]+'&destination='+pts.at(-1)+(pts.length>2?'&waypoints='+encodeURIComponent(pts.slice(1,-1).join('|')):'')};
function dayDrive(i){
 const legs=drivingLegs[i], total=driveTotal(legs);
 return '<div class="drive-breakdown"><h4>Deslocamentos do dia</h4><ol class="drive-legs">'+legs.map(l=>'<li><span>'+p[l.from][0]+' → '+p[l.to][0]+'</span><strong>'+driveLabel(l)+'</strong></li>').join('')+'</ol><div class="drive-total"><span>Total estimado (sem visitas)</span><strong>'+driveLabel(total)+'</strong></div>'+(ferryDay(i)?'<p class="muted">Inclui trecho de balsa no Canal de Chacao; fila, embarque e atrasos não estão previstos.</p>':'')+'</div>';
}
function render(){document.getElementById('filters').innerHTML=['Todos',...Object.keys(regions)].map(r=>`<button class="${filter===r?'active':''}" data-filter="${r}">${r}</button>`).join('');document.getElementById('days').innerHTML=days.map((d,i)=>filter!=='Todos'&&d[0]!==filter?'':`<article class="day ${selected===i?'selected':''}" data-day="${i}" tabindex="0" role="button" aria-expanded="${selected===i}"><div class="dayhead"><span class="num" style="background:${regions[d[0]]}">${String(i+1).padStart(2,'0')}</span><div><h3>${d[1]}</h3><div class="muted">${d[2]} · ${new Date(2027,6,15+i).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</div><div class="day-drive">🚙 ${driveLabel(driveTotal(drivingLegs[i]))}${ferryDay(i)?' · balsa':''}</div></div></div>${selected===i?`<div class="detail"><ul>${d[4].map(x=>`<li>${x}</li>`).join('')}</ul><a href="${directions(drivingStops(i))}" target="_blank" rel="noopener">Abrir trajeto no Google Maps ↗</a>${dayDrive(i)}<div>${[...new Set(drivingStops(i))].map(k=>`<a style="display:block;font-size:12px" href="${url(k)}" target="_blank" rel="noopener">${p[k][0]} ↗</a>`).join('')}</div><label class="check"><input type="checkbox" data-check="${i}" ${done[i]?'checked':''}> Dia concluído</label></div>`:''}</article>`).join('');document.getElementById('progress').textContent=Object.values(done).filter(Boolean).length+'/15';document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;selected=-1;airportOverview=false;render();draw()});document.querySelectorAll('[data-day]').forEach(b=>{const go=()=>{selected=Number(b.dataset.day);airportOverview=false;render();draw()};b.onclick=e=>{if(!e.target.closest('a,input,label'))go()};b.onkeydown=e=>{if(e.target===b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go()}}});document.querySelectorAll('[data-check]').forEach(b=>b.onchange=()=>{done[b.dataset.check]=b.checked;try{localStorage.setItem('chile-days',JSON.stringify(done))}catch(e){}document.getElementById('progress').textContent=Object.values(done).filter(Boolean).length+'/15'})}

function activeDays(){return days.map((d,i)=>({d,i})).filter(({d,i})=>selected>=0?i===selected:filter==='Todos'||d[0]===filter)}
function visibleAirports(){
 const region=selected>=0?days[selected][0]:filter;
 const routeKeys=new Set(activeDays().flatMap(({d})=>d[3]));
 return airportInfo.filter(a=>routeKeys.has(a.key)||(showAirports&&(region==='Todos'||a.region===region)&&(!a.outsideRoute||airportOverview)));
}
function airportPopup(a){
 return '<strong>'+a.name+' ('+a.code+')</strong><br>'+a.city+' · '+(a.local?'Aeródromo regional':a.outsideRoute?'Aeroporto internacional · Patagônia austral':'Aeroporto regional')+'<p>'+a.note+'</p><a href="'+url(a.key)+'" target="_blank" rel="noopener">Localização no Google Maps ↗</a><br><a href="'+a.source+'" target="_blank" rel="noopener">Ficha oficial DGAC ↗</a>'+(rentalBranches[a.key]?'<p class="airport-rentals"><b>Locadoras:</b> '+rentalBranches[a.key].map(([name,site])=>'<a href="'+site+'" target="_blank" rel="noopener">'+name+'</a>').join(' · ')+'<br><a href="planejamento.html#locadoras">Comparar locadoras ↗</a></p>':'');
}
function draw(){
 document.getElementById('maptitle').textContent=selected>=0?'Dia '+(selected+1)+' · '+days[selected][1]:airportOverview?'Sul do Chile e Patagônia austral':filter==='Todos'?'Mapa da viagem':filter;
 const overviewButton=document.getElementById('airportOverview');overviewButton.setAttribute?.('aria-pressed',String(airportOverview));
 airportMarkers.clear();
 if(!map){schematic();return}
 layer.clearLayers();const active=activeDays(),seen=new Set(),bounds=[];
 active.forEach(({d,i})=>{
  const coords=drivingStops(i).map(lat);
  L.polyline(coords,{color:regions[d[0]],weight:selected>=0?4:2,opacity:.7,dashArray:'6 7'}).addTo(layer);
  d[3].forEach((k,j)=>{
   if(seen.has(k))return;seen.add(k);bounds.push(lat(k));
   if(airportByKey[k])return; // airport endpoints are drawn with their own symbols
   const icon=L.divIcon({className:'',html:'<div class="marker" style="background:'+regions[d[0]]+';width:28px;height:28px">'+(selected>=0?j+1:i+1)+'</div>',iconSize:[28,28],iconAnchor:[14,14]});
   L.marker(lat(k),{icon}).addTo(layer).bindPopup('<b>'+p[k][0]+'</b><br><a href="'+url(k)+'" target="_blank" rel="noopener">Abrir no Google Maps ↗</a>');
  });
 });
 visibleAirports().forEach(a=>{
  const icon=L.divIcon({className:'airport-icon',html:'<div class="airport-marker'+(a.local?' local':'')+'"><span aria-hidden="true">✈</span><strong>'+a.code+(a.outsideRoute?' · Punta Arenas':'')+'</strong></div>',iconSize:[a.outsideRoute?136:58,30],iconAnchor:[a.outsideRoute?68:29,15]});
  const marker=L.marker(lat(a.key),{icon,title:a.city+' – '+a.name+' ('+a.code+')',zIndexOffset:700}).addTo(layer).bindPopup(airportPopup(a));
  airportMarkers.set(a.key,marker);
  if(selected<0&&!seen.has(a.key)&&(!a.outsideRoute||airportOverview))bounds.push(lat(a.key));
 });
 if(bounds.length)map.fitBounds(bounds,{padding:airportOverview?[73,32]:[32,32],maxZoom:11});
}
document.getElementById('legend').innerHTML=Object.entries(regions).map(([r,c])=>'<span><i class="dot" style="background:'+c+'"></i>'+r+'</span>').join('')+'<span><i class="airport-mini" aria-hidden="true">✈</i> Aeroportos</span>';
document.getElementById('reset').onclick=()=>{selected=-1;filter='Todos';airportOverview=false;render();draw()};
const airportToggle=document.getElementById('showAirports');
airportToggle.onchange=()=>{showAirports=airportToggle.checked;if(!showAirports)airportOverview=false;draw()};
document.getElementById('airportOverview').onclick=()=>{selected=-1;filter='Todos';airportOverview=true;showAirports=true;airportToggle.checked=true;render();draw()};
const airportList=document.getElementById('airportList');
airportList.innerHTML=airportInfo.map(a=>'<button type="button" data-airport="'+a.key+'" title="'+a.name+'"><span class="airport-code">✈ '+a.code+'</span><span>'+a.city+(a.local?' · aeródromo':a.outsideRoute?' · Patagônia':'')+'</span></button>').join('');
function focusAirport(key){selected=-1;filter='Todos';airportOverview=!!airportByKey[key]?.outsideRoute;showAirports=true;airportToggle.checked=true;render();draw();
 if(map){map.setView(lat(key),11);airportMarkers.get(key)?.openPopup();document.getElementById('maptitle').textContent=airportByKey[key].city+' ('+airportByKey[key].code+')'}
 else{document.getElementById('map').scrollIntoView?.({behavior:'smooth',block:'center'});}
}
airportList.querySelectorAll('[data-airport]').forEach(b=>{b.onclick=()=>focusAirport(b.dataset.airport)});
document.getElementById('focusPuq').onclick=()=>focusAirport('air_puq');
function schematic(){
 const el=document.getElementById('map'),active=activeDays(),aps=visibleAirports().filter(a=>!a.outsideRoute||airportOverview),keys=[...new Set([...active.flatMap(({d})=>d[3]),...aps.map(a=>a.key)])];
 const xs=keys.map(k=>p[k][2]),ys=keys.map(k=>p[k][1]);const minX=Math.min(...xs)-.15,maxX=Math.max(...xs)+.15,minY=Math.min(...ys)-.15,maxY=Math.max(...ys)+.15;
 const xy=k=>[70+(p[k][2]-minX)/(maxX-minX)*460,35+(maxY-p[k][1])/(maxY-minY)*530];
 const routes=active.map(({d,i})=>'<polyline points="'+drivingStops(i).map(k=>xy(k).join(',')).join(' ')+'" fill="none" stroke="'+regions[d[0]]+'" stroke-width="2" stroke-dasharray="5 4"/>').join('');
 const pins=keys.filter(k=>!airportByKey[k]).map(k=>{const [x,y]=xy(k);return '<a href="'+url(k)+'" target="_blank" rel="noopener"><circle cx="'+x+'" cy="'+y+'" r="6" fill="#146c5b" stroke="white" stroke-width="2"/><title>'+p[k][0]+'</title>'+(keys.length<10?'<text x="'+(x+8)+'" y="'+(y-7)+'" font-size="11" fill="#17332e">'+p[k][0]+'</text>':'')+'</a>'}).join('');
 const airportPins=aps.map(a=>{const [x,y]=xy(a.key),w=a.outsideRoute?124:50;return '<a href="'+url(a.key)+'" target="_blank" rel="noopener"><title>'+a.name+' ('+a.code+')</title><rect x="'+(x-w/2)+'" y="'+(y-10)+'" width="'+w+'" height="20" rx="5" fill="'+(a.local?'#475569':'#2659a6')+'" stroke="white" stroke-width="1.5"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="white">✈ '+a.code+(a.outsideRoute?' · Punta Arenas':'')+'</text></a>'}).join('');
 el.innerHTML='<svg viewBox="0 0 600 600" style="width:100%;height:100%" aria-label="Esquema geográfico sem mapa base"><rect width="600" height="600" fill="#e9f1ed"/>'+routes+pins+airportPins+'</svg>';
}
const status=document.getElementById('mapstatus');let mapLoadingTimer=null;
function setMapLoading(pending){clearTimeout(mapLoadingTimer);mapLoadingTimer=null;document.getElementById('mapLoading').hidden=!pending;document.getElementById('map').setAttribute?.('aria-busy',String(pending));if(pending)mapLoadingTimer=setTimeout(()=>{if(map)fallback()},18000);}
function fallback(){setMapLoading(false);if(map){const oldMap=map;map=null;oldMap.remove();}status.textContent='Mapa base indisponível ou modo local. Exibindo esquema geográfico aproximado, sem rodovias. Os links do Google Maps continuam disponíveis.';schematic();}
document.getElementById('share').onclick=async()=>{const button=document.getElementById('share');if(button.disabled)return;if(location.protocol==='file:'){alert('Publique no GitHub Pages antes de compartilhar o link.');return;}button.disabled=true;button.setAttribute?.('data-loading','true');button.textContent='Compartilhando…';try{if(navigator.share){await navigator.share({title:document.title,url:location.href});}else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);alert('Link copiado!');}else{prompt('Copie o link:',location.href);}}catch(e){if(e.name!=='AbortError')prompt('Copie o link:',location.href);}finally{button.disabled=false;button.setAttribute?.('data-loading','false');button.textContent='Compartilhar'}};
document.getElementById('driveSummary').textContent=driveLabel(driveTotal(drivingLegs.flat()));
render();
if(window.L && location.protocol!=='file:'){
 try{
  map=L.map('map',{scrollWheelZoom:true});let errors=0;setMapLoading(true);
  const base=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
  base.on('loading',()=>{if(map){errors=0;setMapLoading(true)}});
  base.on('load',()=>{if(map){setMapLoading(false);status.textContent=errors?'Mapa carregado com falhas em algumas áreas. Os links do Google Maps continuam disponíveis.':'Mapa online OpenStreetMap. Se indisponível, será exibido um esquema geográfico.'}});
  base.on('tileerror',()=>{if(map&&++errors>=6)fallback()});
  status.textContent='Carregando mapa OpenStreetMap…';base.addTo(map);layer=L.layerGroup().addTo(map);draw();
 }catch(e){fallback()}
}else{fallback();}
