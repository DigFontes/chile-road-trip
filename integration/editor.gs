// Add these functions to the existing Code.gs, preserving SPREADSHEET_ID, SHEETS and responder.
const EDIT = {
 "Outros gastos": {key:2, cols:[1,2,3,4,5,6,7,8,9,10], dates:[1], nums:[5]},
 "Roteiro": {key:5, cols:[1,3,4,5,6,7,8,11,12,13,14,15,16,17], nums:[1,7,8], times:[4]},
 "Hospedagens": {key:2, cols:[1,2,3,4,6,7,9,11,12,13,14,15,16], dates:[3,4,14], nums:[6,7,9]},
 "Transportes": {key:1, cols:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], dates:[4], times:[5,6], nums:[9,10]},
 "Destinos": {key:1, cols:[1,2,3,4,5,6,7,8,9,10], nums:[7,8]}
};
const CONFIG_ROWS=[5,6,7,9,12,13,17,18,19,20,21,22,23,24];
function editorMeta(ss,name,row){
 const sh=ss.getSheetByName(name), cfg=EDIT[name];
 if(name==='Configurações'){
  const fields=[];
  CONFIG_ROWS.forEach(r=>{(r===12||r===13?[2,3]:[2]).forEach(c=>{
   const cell=sh.getRange(r,c);if(cell.getFormula())return;
   const type=r===6||r===7?'date':r===5?'text':'number';
   fields.push(fieldInfo(cell,r,c,sh.getRange(r,1).getDisplayValue()+(r===12||r===13?(c===2?' — adultos':' — crianças'):''),type));
  })});return {row:0,fields:fields};
 }
 if(!cfg||!Object.prototype.hasOwnProperty.call(EDIT,name))throw Error('Aba não editável');
 if(row===0){
  const vals=sh.getRange(2,1,SHEETS[name].rows-1,SHEETS[name].cols).getValues();
  const idx=vals.findIndex(v=>cfg.cols.every(c=>v[c-1]===''||v[c-1]===false));
  if(idx<0)throw Error('Não há linhas disponíveis');
  row=idx+2;
 }
 if(!Number.isInteger(row)||row<2||row>SHEETS[name].rows)throw Error('Linha inválida');
 const fields=cfg.cols.map(c=>{const cell=sh.getRange(row,c);if(cell.getFormula())return null;
 const type=(cfg.dates||[]).includes(c)?'date':(cfg.times||[]).includes(c)?'time':(cfg.nums||[]).includes(c)?'number':'text';
 return fieldInfo(cell,row,c,sh.getRange(1,c).getDisplayValue(),type);
 }).filter(Boolean);
 return {row,fields};
}
function fieldInfo(cell,row,col,label,type){
 const rule=cell.getDataValidation(),v=cell.getValue();
 let options=null;
 if(rule){const t=rule.getCriteriaType(),a=rule.getCriteriaValues(),D=SpreadsheetApp.DataValidationCriteria;
 if(t===D.VALUE_IN_LIST)options=a[0].map(String);
 else if(t===D.VALUE_IN_RANGE)options=a[0].getDisplayValues().flat().filter(Boolean);
 else if(t===D.CHECKBOX)type='checkbox';
 else if(![D.DATE_IS_VALID_DATE,D.NUMBER_GREATER_THAN_OR_EQUAL_TO,D.NUMBER_GREATER_THAN,D.NUMBER_BETWEEN].includes(t))return {row,col,label,type:'readonly',value:cell.getDisplayValue()};
 }
 let value=v instanceof Date?Utilities.formatDate(v,cell.getSheet().getParent().getSpreadsheetTimeZone(),type==='time'?'HH:mm':'yyyy-MM-dd'):v;
 if(type==='checkbox')value=cell.isChecked()===true;
 if(options)type='select';
 return {row,col,label,type,value,options};
}
function writeEditor(ss,req){
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
 const meta=editorMeta(ss,req.sheet,req.row);
 if(!Array.isArray(req.changes)||!req.changes.length||req.changes.length>40)throw Error('Alterações inválidas');
 const sh=ss.getSheetByName(req.sheet),seen=new Set(),writes=[];
 req.changes.forEach(ch=>{
 const f=meta.fields.find(x=>x.row===ch.row&&x.col===ch.col);
 const key=ch.row+':'+ch.col;
 if(!f||f.type==='readonly'||seen.has(key)||JSON.stringify(f.value)!==JSON.stringify(ch.expected))throw Error('Conflito ou campo inválido. Atualize a página.');
 seen.add(key);const cell=sh.getRange(f.row,f.col);if(cell.getFormula())throw Error('Fórmula protegida');
 let v=ch.value;
 if(f.type==='checkbox'){if(typeof v!=='boolean')throw Error('Checkbox inválido');}
 else if(v===''){v='';}
 else if(f.type==='select'){if(!f.options.includes(String(v)))throw Error('Opção inválida');v=String(v);}
 else if(f.type==='number'){if(typeof v!=='number'||!Number.isFinite(v)||v<0)throw Error('Número inválido');}
 else if(f.type==='date'){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))throw Error('Data inválida');const str=v;v=Utilities.parseDate(str,ss.getSpreadsheetTimeZone(),'yyyy-MM-dd');if(Utilities.formatDate(v,ss.getSpreadsheetTimeZone(),'yyyy-MM-dd')!==str)throw Error('Data inválida');}
 else if(f.type==='time'){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))throw Error('Horário inválido');const a=v.split(':').map(Number);v=(a[0]*60+a[1])/1440;}
 else {if(typeof v!=='string'||v.length>2000||/^[\s]*[=+@-]/.test(v))throw Error('Texto inválido ou fórmula');}
 const rule=cell.getDataValidation();
 if(rule&&v!==''&&f.type==='number'){const a=rule.getCriteriaValues(),t=rule.getCriteriaType(),D=SpreadsheetApp.DataValidationCriteria;if(t===D.NUMBER_GREATER_THAN_OR_EQUAL_TO&&v<a[0]||t===D.NUMBER_GREATER_THAN&&v<=a[0]||t===D.NUMBER_BETWEEN&&(v<a[0]||v>a[1]))throw Error('Número fora da validação');}
 writes.push({cell,v,type:f.type});
 });
 // All requested fields are validated before the first write. Never set whole rows.
 writes.forEach(w=>{if(w.type==='checkbox'){if(w.v)w.cell.check();else w.cell.uncheck();}else if(w.v==='')w.cell.clearContent();else w.cell.setValue(w.v);});
 SpreadsheetApp.flush();return {row:meta.row};
 }finally{lock.releaseLock();}
}
