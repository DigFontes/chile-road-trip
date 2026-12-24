
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=['index.html','roteiro.html','destinos.html','planejamento.html','gestao.html'];
for(const file of pages){
 const h=read(file);assert.equal((h.match(/aria-current="page"/g)||[]).length,1,file);
 for(const dest of pages)assert(h.includes('href="'+dest+'"'),file+' navigation '+dest);
 for(const m of h.matchAll(/(?:href|src)="(assets\/[^"]+)"/g))assert(fs.existsSync(path.join(root,m[1].split('?')[0])),m[1]);
 assert.equal(h.includes('assets/js/management.js'),file==='gestao.html');
 assert.equal(h.includes('leaflet.js'),file==='roteiro.html');
 for(const m of h.matchAll(/<script src="(assets\/[^"]+)"/g))new vm.Script(read(m[1].split('?')[0]),{filename:m[1]});
}
const data=new Map();const localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
function setup(){
 const nodes={};function get(id){return nodes[id]??=( {id,innerHTML:'',textContent:'',value:'',style:{},querySelectorAll:()=>[],addEventListener(){},classList:{toggle(){}}})}
 return {nodes,document:{getElementById:get,querySelectorAll:()=>[],querySelector:()=>null,body:{classList:{toggle(){return false}}}},localStorage,setTimeout:()=>1,clearTimeout:()=>{},window:{},location:{protocol:'file:',hash:''},console,URL,URLSearchParams,fetch:async()=>{throw Error('mock offline')}}
}
function run(ctx,...files){vm.createContext(ctx);for(const f of files)vm.runInContext(read('assets/js/'+f+'.js'),ctx,{filename:f+'.js'})}
let c=setup();run(c,'travel-data','driving-estimates','route');assert.equal((c.nodes.days.innerHTML.match(/data-day="/g)||[]).length,15);assert(c.nodes.map.innerHTML.includes('<svg'));assert(c.nodes.mapstatus.textContent.includes('esquema'));assert.equal(c.nodes.mapLoading.hidden,true);for(const code of ['PMC','MHC','ZOS','ZAL','ZCO','ZPC']){assert(c.nodes.map.innerHTML.includes(code),code);assert(c.nodes.airportList.innerHTML.includes(code),code)}assert.equal(vm.runInContext('airportInfo.length',c),7);assert(c.nodes.airportList.innerHTML.includes('PUQ'));assert(c.nodes.map.innerHTML.includes('PUQ · Punta Arenas'));c.nodes.airportOverview.onclick();assert(c.nodes.map.innerHTML.includes('PUQ'));c.nodes.reset.onclick();assert(!c.nodes.map.innerHTML.includes('PUQ'));vm.runInContext('showAirports=false;draw()',c);assert(c.nodes.map.innerHTML.includes('PMC'));assert(!c.nodes.map.innerHTML.includes('ZCO'));vm.runInContext('showAirports=true;filter="Chiloé";draw()',c);assert(c.nodes.map.innerHTML.includes('MHC'));assert(!c.nodes.map.innerHTML.includes('ZCO'));

// Leaflet mock verifies the overlay markers without relying on network tiles.
c=setup();c.location.protocol='https:';let markers=[],bounds=[],tileEvents={};
const fakeMap={fitBounds(v){bounds=v},setView(){},remove(){}};
const group={addTo(){return this},clearLayers(){markers=[]}};
c.L=c.window.L={map:()=>fakeMap,tileLayer:()=>({on(event,fn){tileEvents[event]=fn;return this},addTo(){return this}}),layerGroup:()=>group,polyline:()=>({addTo(){return this}}),divIcon:o=>o,marker:(pos,opt)=>({addTo(){markers.push({pos,opt});return this},bindPopup(){return this},openPopup(){return this}})};
run(c,'travel-data','driving-estimates','route');
assert.equal(c.nodes.mapLoading.hidden,false);tileEvents.load();assert.equal(c.nodes.mapLoading.hidden,true);tileEvents.loading();assert.equal(c.nodes.mapLoading.hidden,false);tileEvents.load();assert.equal(c.nodes.mapLoading.hidden,true);assert.equal(markers.filter(m=>m.opt.icon.className==='airport-icon').length,7);assert(markers.some(m=>m.opt.title?.includes('PUQ')));assert(bounds.some(p=>p[0]<-53),'Punta Arenas included in default map bounds');c.nodes.airportOverview.onclick();assert(bounds.some(p=>p[0]<-53),'Punta Arenas included in expanded airport overview');c.nodes.reset.onclick();assert(!bounds.some(p=>p[0]<-50));assert(!markers.some(m=>m.opt.title?.includes('PUQ')));c.nodes.focusPuq.onclick();assert(markers.some(m=>m.opt.title?.includes('PUQ')));c.nodes.reset.onclick();
assert(bounds.some(p=>Math.abs(p[0]+38.925833)<0.00001),'Temuco included in whole-route bounds');
vm.runInContext('selected=0;draw()',c);
assert(markers.some(m=>m.opt.title?.includes('PMC')),'route endpoint uses airport icon');
vm.runInContext('selected=-1;filter="Todos";showAirports=false;draw()',c);
assert.equal(markers.filter(m=>m.opt.icon.className==='airport-icon').length,1);

c=setup();run(c,'travel-data','driving-estimates','photos','guide');assert.equal((c.nodes.attractions.innerHTML.match(/class="attraction"/g)||[]).length,20);assert.equal((c.nodes.attractions.innerHTML.match(/class="photo-loading"/g)||[]).length,20);assert.equal((c.nodes.attractions.innerHTML.match(/class="attraction-drive"/g)||[]).length,20);c.nodes.searchPlace.value='Pucón';vm.runInContext('renderGuide()',c);assert(c.nodes.attractions.innerHTML.includes('Pucón'));
assert.equal((c.nodes.attractions.innerHTML.match(/class="attraction-drive"/g)||[]).length,1);
c=setup();run(c,'travel-data','driving-estimates','rentals');assert.equal((c.nodes.rentalCards.innerHTML.match(/class="rental-card"/g)||[]).length,7);assert(c.nodes.rentalCards.innerHTML.includes('Chilean Rent-A-Car'));
c=setup();c.location.hash='#dia-6';run(c,'travel-data','driving-estimates','route');assert(c.nodes.days.innerHTML.includes('Deslocamentos do dia'));assert(c.nodes.days.innerHTML.includes('fila, embarque'));assert(vm.runInContext('drivingStops(9).at(-1)==="nelt"',c));assert(vm.runInContext('drivingLegs.every((legs,i)=>legs.length===drivingStops(i).length-1&&legs.every(l=>l.km>=0&&l.min>=0))',c));assert(vm.runInContext('days.every((d,i)=>d[3].every((k,j)=>drivingStops(i)[j]===k))',c));
c=setup();run(c,'budget');assert(c.nodes.budget.innerHTML.includes('Hospedagem'));
for(const [hash,page] of [['#roteiro','roteiro.html'],['#lugares','destinos.html'],['#planejamento','planejamento.html'],['#gestao','gestao.html']]){let target;vm.runInNewContext(read('assets/js/legacy.js'),{URL,location:{hash,href:'https://example.test/chile-road-trip/'+hash,search:'',replace:v=>target=v},window:{addEventListener(){}}});assert.equal(target,'https://example.test/chile-road-trip/'+page)}
console.log('PASS: independent pages, internal links, page-specific script loading, 15 route days, 20 attractions, budget, legacy redirects.');
