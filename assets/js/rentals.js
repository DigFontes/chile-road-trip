// Official branch links verified 24/12/2026. No availability or price guarantee.
const rentalRoot=document.getElementById('rentalCards');
const rentalOrder=['airport','air_zco','air_mhc','air_zos','air_zal','air_puq','air_zpc'];
rentalRoot.innerHTML=rentalOrder.map(key=>{
 const a=airportByKey[key], branches=rentalBranches[key]||[];
 return '<article class="rental-card"><div class="rental-head"><span class="airport-code">✈ '+a.code+'</span><h3>'+a.city+'</h3></div><div class="muted">'+a.name+(key==='airport'?' · chegada/retorno':key==='air_zco'?' · alternativa de devolução':a.outsideRoute?' · fora do roteiro':'')+'</div>'+(branches.length?'<ul>'+branches.map(([name,site])=>'<li><strong>'+name+'</strong><div><a href="'+site+'" target="_blank" rel="noopener">Site oficial ↗</a> · <a href="'+rentalMaps(name,a)+'" target="_blank" rel="noopener">Maps ↗</a></div></li>').join('')+'</ul>':'<p class="muted">Não foi confirmada locadora no aeródromo. Consulte as opções da cidade e os voos antes de planejar a retirada.</p>')+'</article>';
}).join('');
