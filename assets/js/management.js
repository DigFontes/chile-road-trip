(()=>{'use strict';
const API='https://script.google.com/macros/s/AKfycbwsK-Co_VxdRlAETynx3HFPcgMUSeCfif8mBT3EZEwU5DQadlaNf_YpoxXkG0NqP_0naA/exec';
const tabs=['Painel','Gastos','Outros gastos','Roteiro','Hospedagens','Transportes','Destinos','Checklist','Configurações'];
const $=id=>document.getElementById(id);
let password='',active='Painel',generation=0,busy=false,loginPending=false,loadingToken=0;
const statusTarget=()=>$(password?'tripSessionStatus':'tripStatus');
const status=(message,tone='info')=>{const target=statusTarget();target.textContent=message;target.hidden=!message;target.setAttribute('data-tone',tone);};
function maskPassword(){const input=$('tripPassword'),toggle=$('tripPasswordToggle');input.type='password';toggle.textContent='Mostrar';toggle.setAttribute('aria-label','Mostrar senha');toggle.setAttribute('aria-pressed','false');}
$('tripPasswordToggle').onclick=()=>{const input=$('tripPassword'),toggle=$('tripPasswordToggle');if(input.disabled)return;const show=input.type==='password';input.type=show?'text':'password';toggle.textContent=show?'Ocultar':'Mostrar';toggle.setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha');toggle.setAttribute('aria-pressed',String(show));};
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}

function beginLoading(label){
 const token=++loadingToken;
 $('tripLoadingText').textContent=label||'Aguarde um momento…';
 $('tripLoading').hidden=false;
 $('tripContent').setAttribute('aria-busy','true');
 $('tripContent').inert=true;
 return token;
}
function endLoading(token){
 if(token!==loadingToken)return;
 $('tripLoading').hidden=true;
 $('tripContent').setAttribute('aria-busy','false');
 $('tripContent').inert=false;
}
function resetLoading(){endLoading(++loadingToken)}
function buttonPending(button,pending,label){if(!button)return;button.setAttribute('data-loading',String(pending));button.textContent=label;}
function loadingSkeleton(){
 const skeleton=node('div',undefined,'trip-skeleton');skeleton.setAttribute('aria-hidden','true');
 for(let i=0;i<4;i++){const block=node('div',undefined,'skeleton-card');block.append(node('div',undefined,'skeleton-line short'),node('div',undefined,'skeleton-line'));skeleton.append(block)}
 const block=node('div',undefined,'skeleton-card skeleton-wide');for(let i=0;i<4;i++)block.append(node('div',undefined,'skeleton-line'));skeleton.append(block);return skeleton;
}

async function call(action,params={},secret=password){const token=beginLoading(statusTarget().textContent);const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),25000);try{const res=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,password:secret,...params}),credentials:'omit',cache:'no-store',signal:controller.signal});if(!res.ok)throw Error('HTTP '+res.status);const out=await res.json();if(out.status!=='success')throw Error(out.message||'Operação recusada');return out.data;}finally{clearTimeout(timeout);endLoading(token)}}
function errorText(e){return e.name==='AbortError'?'Tempo limite excedido. Tente novamente.':e instanceof TypeError?'Não foi possível acessar a API. Confira a implantação e a conexão.':e.message}
function buttons(){const el=$('tripTabs');el.replaceChildren();tabs.forEach(t=>{const b=node('button',t,t===active?'active':'');b.type='button';b.disabled=busy;b.setAttribute('aria-pressed',String(t===active));b.onclick=()=>load(t);el.append(b)});$('tripRefresh').disabled=busy}
function table(rows,hasHeader=true){const wrap=node('div',undefined,'tablewrap');wrap.setAttribute('tabindex','0');wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Tabela de dados; deslize para ver todas as colunas');const table=node('table');wrap.append(table);const body=node('tbody');table.append(body);rows.forEach((row,i)=>{const tr=node('tr');row.forEach(value=>tr.append(node(i===0&&hasHeader?'th':'td',String(value??''))));body.append(tr)});return wrap}
function meaningful(row){return row.some(v=>String(v??'').trim()!==''&&String(v).toUpperCase()!=='FALSE')}

const editableTabs=['Outros gastos','Roteiro','Hospedagens','Transportes','Destinos','Configurações'];
const keyColumns={'Outros gastos':2,Roteiro:5,Hospedagens:2,Transportes:1,Destinos:1};
const sourceColumns={'Outros gastos':[1,2,3,4,5,6,7,8,9,10],Roteiro:[1,3,4,5,6,7,8,11,12,13,14,15,16,17],Hospedagens:[1,2,3,4,6,7,9,11,12,13,14,15,16],Transportes:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],Destinos:[1,2,3,4,5,6,7,8,9,10]};
const profiles=[
 {title:'Passagens aéreas',icon:'✈️',hint:'Voos e reservas',sheet:'Transportes',defaults:{1:'Voo',11:'Pesquisando',13:'Ambas'},required:[1,2,3,10,11,13],labels:{2:'Aeroporto de origem',3:'Aeroporto de destino',7:'Companhia / número do voo'}},
 {title:'Aluguel de carro',icon:'🚙',hint:'Locadora e reserva',sheet:'Transportes',defaults:{1:'Carro alugado',11:'Pesquisando',13:'Ambas'},required:[1,2,3,10,11,13],labels:{2:'Local de retirada',3:'Local de devolução',4:'Data de retirada',5:'Hora de retirada',6:'Hora de devolução',7:'Locadora / modelo',9:'Ocupantes',15:'Observações (data de devolução, seguro, franquia)'}},
 {title:'Hospedagens',icon:'🏡',hint:'Diárias e pagamentos',sheet:'Hospedagens',defaults:{11:'Pesquisando',13:'Ambas'},required:[1,2,7,11,13]},
 {title:'Viajantes',icon:'👥',hint:'Adultos e crianças por família',sheet:'Configurações',config:'family'},
 {title:'Combustível',icon:'⛽',hint:'Abastecimento e deslocamento',sheet:'Outros gastos',defaults:{2:'Combustível',3:'Transporte local',6:'R$',8:'Ambas',9:'Previsto'},required:[2,3,5,6,8,9]},
 {title:'Alimentação',icon:'🍴',hint:'Restaurantes e mercado',sheet:'Outros gastos',defaults:{3:'Alimentação',6:'R$',8:'Ambas',9:'Previsto'},required:[2,3,5,6,8,9]},
 {title:'Passeios e ingressos',icon:'🏔️',hint:'Atividade e custo por pessoa',sheet:'Roteiro',defaults:{6:'Passeio',13:'Ambas',14:'Previsto'},required:[5,6,7,8,13,14]},
 {title:'Outros gastos',icon:'🧾',hint:'Seguro, compras e extras',sheet:'Outros gastos',defaults:{6:'R$',8:'Ambas',9:'Previsto'},required:[2,3,5,6,8,9]},
 {title:'Orçamento e datas',icon:'📅',hint:'Metas, viagem e cotação',sheet:'Configurações',config:'budget'}
];
const paymentCols={'Transportes':[10,11,12,13],'Hospedagens':[7,9,11,12,13],'Roteiro':[7,8,12,13,14],'Outros gastos':[5,6,7,8,9]};
const extrasCols={'Transportes':[14,15],'Hospedagens':[14,15,16],'Roteiro':[15,16,17],'Outros gastos':[10]};
function editorButton(name,row,label,profile=null){const b=node('button',label,'primary');b.type='button';b.onclick=()=>openEditor(name,row,profile);return b}
function quickActions(content,list=profiles){const grid=node('div',undefined,'trip-quick');list.forEach(p=>{const b=node('button');b.type='button';const icon=node('span',p.icon,'trip-icon');icon.setAttribute('aria-hidden','true');const copy=node('span');copy.append(node('strong',p.title),node('small',p.hint));const plus=node('span',p.config?'›':'+','trip-add');plus.setAttribute('aria-hidden','true');b.append(icon,copy,plus);b.onclick=()=>openEditor(p.sheet,0,p);grid.append(b)});content.append(grid)}
function profileFor(name,rows,row){const r=rows[row-1]||[];if(name==='Transportes')return profiles.find(p=>p.sheet===name&&p.defaults?.[1]===r[0])||null;if(name==='Hospedagens')return profiles[2];if(name==='Outros gastos')return r[2]==='Alimentação'?profiles[5]:r[2]==='Transporte local'&&/^combustível/i.test(r[1]||'')?profiles[4]:profiles[7];if(name==='Roteiro'&&r[5]==='Passeio')return profiles[6];return null}
function actualRow(name,r){return (sourceColumns[name]||[]).some(c=>meaningful([r[c-1]]))}
function formValue(f,input){return f.type==='checkbox'?input.checked:input.value===''?'':f.type==='number'?Number(input.value):input.value}
async function openEditor(name,row,profile=null){
 if(busy||!password)return;const back=active,g=++generation;busy=true;buttons();status('Carregando formulário…');
 try{
  const meta=await call('editorMeta',{sheet:name,row});if(g!==generation)return;
  if(!meta||!Number.isInteger(meta.row)||!Array.isArray(meta.fields)||!meta.fields.length)throw Error('Campos de edição indisponíveis');
  const content=$('tripContent');
  $('tripHeading').textContent=profile?.title||name;
  const form=node('form',undefined,'editform');const head=node('div',undefined,'trip-formhead');
  const creating=row===0&&name!=='Configurações';
  if(creating&&meta.fields.some(f=>f.value!==''&&f.value!==false&&f.value!==null&&f.value!==undefined))throw Error('A linha sugerida não está vazia. Atualize a página.');
  head.append(node('h3',creating?'Novo lançamento':name==='Configurações'?'Editar configurações':'Editar lançamento'),node('p',name==='Configurações'?(profile?.config==='family'?'Informe a quantidade de adultos e crianças de cada família.':'Defina datas, cotação e orçamento.'):('Aba '+name+' • valores sincronizados com a planilha.'),'muted'));form.append(head);
  const fields=[],all=meta.fields.filter(f=>name!=='Configurações'||!profile?.config||(profile.config==='family'?[12,13].includes(f.row):![12,13].includes(f.row)));
  const group=f=>name==='Configurações'?(f.row>=17?1:0):(paymentCols[name]||[]).includes(f.col)?1:(extrasCols[name]||[]).includes(f.col)?2:0;
  const ordered=all.slice().sort((a,b)=>group(a)-group(b));let last=-1;
  ordered.forEach(f=>{
    const section=group(f);if(section!==last){form.append(node('h4',name==='Configurações'?(section?'Orçamento por categoria':profile?.config==='family'?'Composição do grupo':'Dados da viagem'):['Dados do lançamento','Valores e divisão','Informações adicionais'][section],'trip-formsection'));last=section}
    const label=node('label');const long=/observaç/i.test(f.label);if(long)label.className='trip-full';
    const required=creating&&(profile?.required||[keyColumns[name]]).includes(f.col)&&f.type!=='readonly';
    label.append(node('span',(profile?.labels?.[f.col]||f.label)+(required?' *':'')));
    let input=node(f.type==='select'?'select':long&&f.type==='text'?'textarea':'input');
    let value=f.value??'';if(creating&&profile?.defaults&&Object.prototype.hasOwnProperty.call(profile.defaults,f.col)){const pref=profile.defaults[f.col];if(f.type!=='select'||f.options.includes(pref))value=pref}
    if(f.type==='select'){
      ['',...new Set(f.options.map(String))].forEach(v=>{const opt=node('option',v||'Selecione');opt.value=v;input.append(opt)});
      if(value!==''&&!f.options.map(String).includes(String(value))){const opt=node('option',String(value)+' (valor atual)');opt.value=String(value);input.append(opt)}
      input.value=String(value);
    }else{
      if(input.tagName==='INPUT')input.type=f.type==='readonly'?'text':f.type;
      if(f.type==='checkbox')input.checked=!!value;else input.value=value;
      if(f.type==='number'){input.min='0';input.step=(name==='Configurações'&&[12,13].includes(f.row)||name==='Roteiro'&&[1,8].includes(f.col)||name==='Transportes'&&f.col===9||name==='Hospedagens'&&f.col===6)?'1':'any'}
      if(f.type==='readonly')input.disabled=true;
    }
    if(required)input.required=true;
    label.append(input);form.append(label);fields.push({f,input});
  });
  const hint=node('p',name==='Configurações'?'As células calculadas permanecem protegidas.':'Selecione quem pagou e entre quais famílias dividir. “Ambas” segue a divisão igualitária da planilha. Não duplique a mesma despesa em outra aba.','muted trip-full');form.append(hint);
  const inlineError=node('p',undefined,'trip-formerror');inlineError.setAttribute('role','alert');form.append(inlineError);
  const actions=node('div',undefined,'editactions');const save=node('button','Salvar na planilha','primary');save.type='submit';
  const cancel=node('button','Cancelar');cancel.type='button';cancel.onclick=()=>load(back);actions.append(save,cancel);
  let remove;
  async function submit(changes,deleted=false){
    if(busy||g!==generation)return;
    if(!changes.length){inlineError.textContent='Nenhuma alteração.';return}
    busy=true;buttons();save.disabled=true;cancel.disabled=true;if(remove)remove.disabled=true;buttonPending(deleted?remove:save,true,deleted?'Excluindo…':'Salvando…');fields.forEach(({input})=>input.disabled=true);
    inlineError.textContent='';status(deleted?'Excluindo valores do lançamento…':'Salvando na planilha…');
    try{await call('writeEditor',{sheet:name,row:meta.row,changes});if(g!==generation)return;busy=false;await load(back,deleted?'Lançamento excluído. Fórmulas e estrutura mantidas.':'Alterações gravadas na planilha.');}
    catch(err){if(g!==generation)return;busy=false;buttons();cancel.disabled=false;buttonPending(save,false,'Salvar na planilha');if(remove)buttonPending(remove,false,'Excluir lançamento');inlineError.textContent='Gravação não confirmada. Atualize a tela antes de tentar novamente.';status(errorText(err));}
  }
  // Clear only the editable cells, with the original value of every field as a conflict guard.
  // The existing API locks the operation, validates the entire payload and never removes a row.
  if(!creating&&name!=='Configurações'&&meta.fields.every(f=>f.type!=='readonly')){
    remove=node('button','Excluir lançamento','trip-danger');remove.type='button';actions.append(remove);
    remove.onclick=()=>{
      if(busy||g!==generation)return;
      const key=meta.fields.find(f=>f.col===keyColumns[name]);const title=String(key?.value||name);
      if(!confirm('Excluir o lançamento “'+title+'” da aba '+name+' (linha '+meta.row+')? Os valores serão apagados da planilha; as fórmulas e a linha serão preservadas.'))return;
      const changes=meta.fields.map(f=>({row:f.row,col:f.col,expected:f.value,value:f.type==='checkbox'?false:''}));
      submit(changes,true);
    };
  }
  form.append(actions);content.replaceChildren(form);
  form.onsubmit=e=>{
    e.preventDefault();if(busy||g!==generation)return;
    const values=c=>{const it=fields.find(({f})=>f.col===c);return it?formValue(it.f,it.input):''};
    const has=v=>v!==''&&v!==null&&v!==undefined;
    let err='';
    if(name==='Outros gastos'&&values(9)==='Pago'&&!has(values(7)))err='Informe quem pagou.';
    if(name==='Transportes'&&values(11)==='Pago'&&!has(values(12)))err='Informe quem pagou.';
    if(name==='Roteiro'&&values(14)==='Pago'&&Number(values(7))>0&&!has(values(12)))err='Informe quem pagou.';
    if(name==='Hospedagens'){
      const total=values(7),paid=values(9);if(has(total)&&has(paid)&&Number(paid)>Number(total))err='O valor pago não pode superar o valor total.';
      if(values(11)==='Pago'&&(!has(total)||!has(paid)||Number(paid)!==Number(total)))err='Para status Pago, preencha o valor já pago com o valor total.';
      if(Number(paid)>0&&!has(values(12)))err='Informe quem pagou.';
      if(has(values(3))&&has(values(4))&&values(4)<=values(3))err='O check-out deve ser posterior ao check-in.';
    }
    if(name==='Configurações'){const get=r=>fields.find(({f})=>f.row===r&&f.col===2)?.input.value;const start=get(6),end=get(7);if(start&&end&&end<start)err='A data de volta deve ser igual ou posterior à ida.';}
    if(!err&&creating&&name!=='Configurações'&&!has(values(keyColumns[name])))err='Preencha o campo principal do lançamento.';
    if(err){inlineError.textContent=err;status(err);return}
    let changes=fields.filter(({f})=>f.type!=='readonly').map(({f,input})=>({row:f.row,col:f.col,expected:f.value,value:formValue(f,input)}));
    if(!changes.some(c=>JSON.stringify(c.expected)!==JSON.stringify(c.value))){inlineError.textContent='Nenhuma alteração.';return}
    // New entries send all original fields so two simultaneous users cannot silently merge into one row.
    if(!creating)changes=changes.filter(c=>JSON.stringify(c.expected)!==JSON.stringify(c.value));
    submit(changes);
  };
  status('Preencha os campos e salve. Nenhuma fórmula será editada.');
  content.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){if(g===generation)status(errorText(e)+' — confira a versão da API.');}
 finally{if(g===generation){busy=false;buttons()}}
}
function editableTable(name,rows){
 const content=$('tripContent');
 if(name==='Configurações'){quickActions(content,profiles.filter(p=>p.sheet===name));content.append(table(rows.filter(meaningful),false));return}
 const related=profiles.filter(p=>p.sheet===name);
 if(related.length){quickActions(content,related);}
 const bar=node('div',undefined,'trip-toolbar');const add=editorButton(name,0,'+ Novo lançamento'),search=node('input');search.type='search';search.placeholder='Buscar lançamentos…';search.setAttribute('aria-label','Buscar lançamentos');bar.append(add,search);content.append(node('h3','Lançamentos cadastrados','trip-section'),bar);
 const list=node('div');content.append(list);
 const entries=rows.slice(1).map((r,i)=>({r,row:i+2})).filter(x=>actualRow(name,x.r));
 function drawList(){
  list.replaceChildren();const q=search.value.trim().toLocaleLowerCase('pt-BR');
  const filtered=entries.filter(({r})=>r.join(' ').toLocaleLowerCase('pt-BR').includes(q));
  if(!filtered.length){list.append(node('p',entries.length?'Nenhum resultado para esta busca.':'Nenhum lançamento cadastrado. Use os botões acima para começar.','trip-empty'));return}
  list.append(node('p',filtered.length+' lançamento(s)','muted'));
  const wrap=node('div',undefined,'tablewrap trip-record-table'),t=node('table'),body=node('tbody'),header=node('thead'),tr=node('tr');t.setAttribute('role','table');header.setAttribute('role','rowgroup');body.setAttribute('role','rowgroup');tr.setAttribute('role','row');
  const headings=['Ações',...(rows[0]||[])];headings.forEach(v=>{const th=node('th',String(v??''));th.setAttribute('role','columnheader');th.setAttribute('scope','col');tr.append(th)});header.append(tr);t.append(header,body);wrap.append(t);
  filtered.forEach(({r,row})=>{const tr=node('tr'),cell=node('td');tr.setAttribute('role','row');cell.setAttribute('role','cell');cell.append(editorButton(name,row,'Editar / excluir',profileFor(name,rows,row)));tr.append(cell);r.forEach((v,i)=>{const td=node('td',String(v??''));td.setAttribute('role','cell');td.setAttribute('data-label',String(headings[i+1]||'Campo '+(i+1)));tr.append(td)});body.append(tr)});list.append(wrap);
 }search.oninput=drawList;drawList();
}
function money(v){const s=String(v??'').replace(/[^0-9,.-]/g,'');if(!s||!/[0-9]/.test(s))return 0;return Number(s.replace(/\./g,'').replace(',','.'))||0}
function dashboard(rows,content){
 const keys=[['Viajantes','Viajantes'],['Orçamento total','Orçamento total'],['Gastos lançados','Gastos previstos + pagos'],['Já pago','Já pago'],['Falta pagar','Falta pagar'],['Saldo do orçamento','Saldo do orçamento'],['Custo médio por pessoa','Por pessoa'],['Checklist concluído','Checklist']];
 const metrics=node('div',undefined,'metrics');keys.forEach(([key,label])=>{const r=rows.find(r=>String(r[0]||'').startsWith(key));if(r){const m=node('div',undefined,'metric');m.append(node('span',label,'muted'),node('strong',r[1]||'—'));if(r[2])m.append(node('span',r[2],'muted'));metrics.append(m)}});
 content.append(node('h3','Adicionar à viagem','trip-section'));quickActions(content);
 content.append(node('h3','Resumo financeiro','trip-section'),metrics);
 const grid=node('div',undefined,'trip-dashgrid');const chart=node('section',undefined,'trip-box');chart.append(node('h3','Orçamento × gastos por categoria'));
 const catIdx=rows.findIndex(r=>r[0]==='Categoria');const end=rows.findIndex((r,i)=>i>catIdx&&r[0]==='Total');const cats=catIdx>=0&&end>catIdx?rows.slice(catIdx+1,end).filter(r=>r[0]):[];
 if(cats.length){const max=Math.max(1,...cats.flatMap(r=>[money(r[1]),money(r[2])]));const legend=node('div',undefined,'trip-chartkey');for(const [label,cls] of [['Orçado','budgeted'],['Lançado','']]){const el=node('span');el.append(node('i',undefined,cls),document.createTextNode(label));legend.append(el)}chart.append(legend);
 cats.forEach(r=>{const div=node('div',undefined,'trip-chartrow'),label=node('div',undefined,'trip-chartlabel');label.append(node('strong',r[0]),node('span',r[1]+' / '+r[2],'muted'));div.append(label);[1,2].forEach(i=>{const track=node('div',undefined,'trip-track'+(i===1?' budgeted':'')),fill=node('div');fill.style.width=Math.max(0,Math.min(100,money(r[i])/max*100))+'%';track.setAttribute('role','img');track.setAttribute('aria-label',(i===1?'Orçado: ':'Lançado: ')+r[i]);track.append(fill);div.append(track)});chart.append(div)});
 if(cats.every(r=>money(r[1])===0&&money(r[2])===0))chart.append(node('p','Defina o orçamento e adicione despesas para visualizar o comparativo.','muted'));
 }else chart.append(node('p','Dados por categoria indisponíveis.','muted'));
 const family=node('section',undefined,'trip-box');family.append(node('h3','Acerto entre famílias'),node('p','Somente gastos com status Pago, conforme a planilha.','muted'));
 const idx=rows.findIndex(r=>r[0]==='Família');
 if(idx>=0){let i=idx+1;for(;i<rows.length&&rows[i][0]&&rows[i][1]!==''&&rows[i][1]!==undefined;i++){const r=rows[i];const x=node('div',undefined,'trip-family');x.append(node('strong',r[0]));[['Pagou',r[1]],['Parte da família',r[2]],['Saldo',r[3]]].forEach(([label,value])=>{const y=node('div');y.append(node('span',label,'muted'),node('span',value||'—'));x.append(y)});family.append(x)}if(rows[i]?.[0])family.append(node('div',rows[i][0],'trip-settle'));}
 else family.append(node('p','Dados de divisão indisponíveis.','muted'));
 const dates=rows.filter(r=>['Data de ida','Data de volta','Dias até a viagem','Duração (dias)','Orçamento usado'].includes(r[0]));
 if(dates.length){family.append(node('h3','Dados da viagem','trip-section'));dates.forEach(r=>{const x=node('div',undefined,'trip-chartlabel');x.append(node('span',r[0],'muted'),node('strong',r[1]||'A definir'));family.append(x)})}
 grid.append(chart,family);content.append(grid);
 const details=node('details');details.append(node('summary','Ver dados completos da planilha'));details.append(table(rows.filter(meaningful),false));content.append(details);
}
function render(name,rows){const content=$('tripContent');content.replaceChildren();if(name==='Painel'){dashboard(rows,content);return}
if(name==='Checklist'){const items=rows.slice(1).map((r,i)=>({r,row:i+2})).filter(x=>String(x.r[0]||'').trim());const checked=v=>['TRUE','VERDADEIRO','SIM','1'].includes(String(v).toUpperCase());const count=items.filter(x=>checked(x.r[4])).length;content.append(node('strong',count+' de '+items.length+' itens concluídos'));const bar=node('div',undefined,'progressbar'),fill=node('div');fill.style.width=(items.length?count/items.length*100:0)+'%';bar.append(fill);content.append(bar);items.forEach(({r,row})=>{const label=node('label',undefined,'task'),cb=node('input');cb.type='checkbox';cb.checked=checked(r[4]);const detail=node('div');detail.append(node('strong',r[0]),node('p',[r[1],r[2]&&'Responsável: '+r[2],r[3]&&'Prazo: '+r[3]].filter(Boolean).join(' · '),'muted'));if(r[5])detail.append(node('p',r[5],'muted'));label.append(cb,detail);content.append(label);cb.onchange=async()=>{if(busy||!password){cb.checked=!cb.checked;return}const expected=cb.checked,g=++generation;busy=true;buttons();content.querySelectorAll('input').forEach(i=>i.disabled=true);status('Salvando na planilha…');try{await call('updateChecklist',{row,item:r[0],done:expected});if(g!==generation)return;busy=false;await load('Checklist','Checklist atualizado na planilha.');}catch(e){if(g!==generation)return;cb.checked=!expected;busy=false;buttons();content.querySelectorAll('input').forEach(i=>i.disabled=false);status('Não foi possível confirmar a gravação: '+errorText(e)+' Atualize para conferir.')}}});return}
if(editableTabs.includes(name)){editableTable(name,rows);return}const filtered=rows.filter((r,i)=>i===0||meaningful(r));content.append(table(filtered,name!=='Configurações'));if(filtered.length<=1)content.append(node('p','Nenhum lançamento cadastrado.','muted'))}
async function load(name,success){if(!password||busy)return;const g=++generation;active=name;busy=true;buttons();$('tripHeading').textContent=name;$('tripContent').replaceChildren(loadingSkeleton());buttonPending($('tripRefresh'),true,'Atualizando…');status('Consultando Google Sheets…');try{const data=await call(name==='Painel'?'dashboard':'read',{sheet:name});if(g!==generation)return;if(!data||!Array.isArray(data.valores))throw Error('Resposta inesperada da API');render(name,data.valores);status(success||'Sincronizado às '+new Date().toLocaleTimeString('pt-BR'));}catch(e){if(g===generation){$('tripContent').replaceChildren(node('p','Não foi possível carregar os dados. Clique em Atualizar para tentar novamente.','trip-empty'));status(errorText(e));}}finally{if(g===generation){busy=false;buttonPending($('tripRefresh'),false,'Atualizar');buttons()}}}
$('tripLogin').addEventListener('submit',async e=>{
 e.preventDefault();if(loginPending||password)return;loginPending=true;
 const form=$('tripLogin'),input=$('tripPassword'),secret=input.value,button=$('tripLoginSubmit'),toggle=$('tripPasswordToggle');
 button.disabled=true;input.disabled=true;toggle.disabled=true;maskPassword();form.setAttribute('aria-busy','true');buttonPending(button,true,'Entrando…');status('Validando acesso…');
 try{await call('login',{},secret);password=secret;input.value='';form.hidden=true;$('loginScreen').hidden=true;$('tripPrivate').hidden=false;$('tripStatus').hidden=true;$('tripStatus').textContent='';await load('Painel');}
 catch(err){status(errorText(err),'error');}
 finally{loginPending=false;input.disabled=false;toggle.disabled=false;button.disabled=false;buttonPending(button,false,'Entrar na gestão');form.setAttribute('aria-busy','false');if(!password)input.focus?.();}
});
$('tripRefresh').onclick=()=>load(active);$('tripLogout').onclick=()=>{generation++;password='';busy=false;resetLoading();buttonPending($('tripRefresh'),false,'Atualizar');$('tripContent').replaceChildren();$('tripTabs').replaceChildren();$('tripPrivate').hidden=true;$('tripSessionStatus').textContent='';$('loginScreen').hidden=false;$('tripLogin').hidden=false;$('tripPassword').value='';maskPassword();status('Sessão encerrada.');$('tripPassword').focus?.();};
})();
