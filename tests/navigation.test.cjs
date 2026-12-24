
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=['index.html','roteiro.html','destinos.html','planejamento.html','gestao.html'];
for(const file of pages){
 const h=read(file);assert.equal((h.match(/aria-current="page"/g)||[]).length,1,file);
 for(const dest of pages)assert(h.includes('href="'+dest+'"'),file+' navigation '+dest);
 for(const m of h.matchAll(/(?:href|src)="(assets\/[^"]+)"/g))assert(fs.existsSync(path.join(root,m[1])),m[1]);
 assert.equal(h.includes('assets/js/management.js'),file==='gestao.html');
 assert.equal(h.includes('leaflet.js'),file==='roteiro.html');
 for(const m of h.matchAll(/<script src="(assets\/[^"]+)"/g))new vm.Script(read(m[1]),{filename:m[1]});
}
const data=new Map();const localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
function setup(){
 const nodes={};function get(id){return nodes[id]??=( {id,innerHTML:'',textContent:'',value:'',style:{},querySelectorAll:()=>[],addEventListener(){},classList:{toggle(){}}})}
 return {nodes,document:{getElementById:get,querySelectorAll:()=>[],querySelector:()=>null,body:{classList:{toggle(){return false}}}},localStorage,window:{},location:{protocol:'file:'},console,URL,URLSearchParams,fetch:async()=>{throw Error('mock offline')}}
}
function run(ctx,...files){vm.createContext(ctx);for(const f of files)vm.runInContext(read('assets/js/'+f+'.js'),ctx,{filename:f+'.js'})}
let c=setup();run(c,'travel-data','route');assert.equal((c.nodes.days.innerHTML.match(/data-day="/g)||[]).length,15);assert(c.nodes.map.innerHTML.includes('<svg'));assert(c.nodes.mapstatus.textContent.includes('esquema'));
c=setup();run(c,'travel-data','photos','guide');assert.equal((c.nodes.attractions.innerHTML.match(/class="attraction"/g)||[]).length,20);c.nodes.searchPlace.value='Pucón';vm.runInContext('renderGuide()',c);assert(c.nodes.attractions.innerHTML.includes('Pucón'));
c=setup();run(c,'budget');assert(c.nodes.budget.innerHTML.includes('Hospedagem'));
for(const [hash,page] of [['#roteiro','roteiro.html'],['#lugares','destinos.html'],['#planejamento','planejamento.html'],['#gestao','gestao.html']]){let target;vm.runInNewContext(read('assets/js/legacy.js'),{URL,location:{hash,href:'https://example.test/chile-road-trip/'+hash,search:'',replace:v=>target=v},window:{addEventListener(){}}});assert.equal(target,'https://example.test/chile-road-trip/'+page)}
console.log('PASS: independent pages, internal links, page-specific script loading, 15 route days, 20 attractions, budget, legacy redirects.');
