// Planning page: all public base references and examples.
const stayCards=document.getElementById('stayCards');
stayCards.innerHTML=stayBases.map(b=>'<article class="stay-card">'+stayDetails(b)+'<a href="roteiro.html?v=stay1#base-'+b.index+'">Ver base no mapa ↗</a></article>').join('');
