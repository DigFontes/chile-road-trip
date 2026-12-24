const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_SITE||'http://127.0.0.1:8765/';
const sizes=[[320,740],[375,812],[390,844],[430,932],[768,1024],[820,1180],[1024,768],[1440,900],[844,390]];
const pages=['index.html','roteiro.html','destinos.html','planejamento.html','gestao.html'];
const headers=['Tipo','De','Para','Data','Saída','Chegada','Empresa / nº do voo','Código da reserva','Passageiros','Valor total (R$)','Status','Pago por','Dividir entre','Link','Observações'];
const row=['Voo','Florianópolis','Puerto Montt','15/07/2027','08:00','12:00','Companhia Teste','ABC123','5','R$ 2.500,00','Pago','Família A','Ambas','https://example.org/'+ 'x'.repeat(100),'Observações de teste'];
const dash=[['Viajantes','5'],['Data de ida','15/07/2027'],['Data de volta','29/07/2027'],['Orçamento total (R$)','R$ 25.000,00','CLP 4.500.000'],['Gastos lançados, pagos e previstos (R$)','R$ 2.500,00'],['Já pago','R$ 2.500,00'],['Falta pagar','R$ 0,00'],['Categoria','Orçado','Gasto'],['Passagens aéreas','R$ 5.000,00','R$ 2.500,00'],['Total','R$ 5.000,00','R$ 2.500,00'],['Família','Pagou','Parte','Saldo'],['Família A','R$ 2.500,00','R$ 1.250,00','R$ 1.250,00'],['Contas acertadas']];
const fields=headers.map((label,i)=>({row:2,col:i+1,label,type:[0,10,11,12].includes(i)?'select':i===3?'date':[4,5].includes(i)?'time':[8,9].includes(i)?'number':'text',value:'',options:({0:['Voo','Carro alugado'],10:['Pesquisando','Reservado','Pago'],11:['Família A','Família B'],12:['Ambas','Família A','Família B']})[i]||null}));
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox']});
 for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<=860, isMobile:width<=600});
  await context.route('**/*',async r=>{
   const url=r.request().url();
   if(url.includes('script.google.com/macros/s/')){
    const req=r.request().postDataJSON();let data;
    if(req.action==='dashboard')data={valores:dash};
    if(req.action==='read')data={valores:[headers,row]};
    if(req.action==='editorMeta')data={row:2,fields};
    return r.fulfill({json:{status:'success',data},headers:{'access-control-allow-origin':'*'}});
   }
   if(url.startsWith(base))return r.continue();
   return r.abort();
  });
  const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
  async function fit(label){
   const r=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(el=>{const b=el.getBoundingClientRect();return b.right>innerWidth+2&&b.width>0&&!el.closest('.tablewrap,.leaflet-container,svg')}).slice(0,8).map(e=>e.tagName+'.'+e.className)}));
   assert(r.s<=r.w+2,width+' '+label+' horizontal overflow '+JSON.stringify(r));
  }
  for(const file of pages){
   await page.goto(base+file);await page.waitForLoadState('domcontentloaded');await fit(file);
   if(width<=860){const menu=page.locator('.nav-menu-toggle');await menu.click();assert(await page.locator('.navlinks').isVisible());await fit(file+' menu open');await menu.click();}
   if(file==='roteiro.html'){
    if(width<=860){await page.locator('#mapDaySelect').selectOption('2');assert((await page.locator('#maptitle').textContent()).includes('Dia 3'));await page.locator('.map-options summary').click();assert(await page.locator('#showStays').isVisible());}
    else await page.locator('[data-day="2"]').click();
    await fit(file+' selected day');
   }
   if(file==='destinos.html'){assert(await page.locator('.attraction').count()>0);await page.locator('#searchPlace').fill('Osorno');await fit(file+' filtered');}
   if(file==='planejamento.html'){await page.locator('.budget input').first().fill('100000');await fit(file+' budget');}
   if(file==='gestao.html'){
    await page.locator('#tripPassword').fill('mock');await page.locator('#tripPasswordToggle').click();assert.equal(await page.locator('#tripPassword').getAttribute('type'),'text');await page.locator('#tripLoginSubmit').click();await page.locator('.trip-quick button').first().waitFor();await fit(file+' dashboard');
    await page.getByRole('button',{name:'Transportes',exact:true}).click();await page.locator('.trip-record-table').waitFor();await fit(file+' records');
    await page.getByRole('button',{name:'Editar / excluir'}).click();await page.locator('.editform').waitFor();await fit(file+' editor');
    await page.locator('#tripLogout').click();await fit(file+' logout');
   }
   await page.locator('#theme').click();await fit(file+' dark');await page.locator('#theme').click();
  }
  assert.deepEqual(errors,[],width+' browser errors');console.log('PASS '+width+'×'+height+' — all five pages, interactions, dark mode, no horizontal overflow');await context.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
