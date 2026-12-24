try{document.body.classList.toggle('dark',localStorage.getItem('chile-theme')==='dark')}catch(e){}document.getElementById('theme').onclick=()=>{const dark=document.body.classList.toggle('dark');try{localStorage.setItem('chile-theme',dark?'dark':'light')}catch(e){}};


// Collapsible navigation shared by every page; links remain visible if JavaScript fails.
(()=>{
 const nav=document.querySelector('.topnav'),links=nav?.querySelector('.navlinks');
 if(!nav||!links)return;
 const menu=document.createElement('button');menu.type='button';menu.className='nav-menu-toggle';
 links.id='siteNavigation';menu.setAttribute('aria-controls',links.id);menu.setAttribute('aria-expanded','false');
 const mq=window.matchMedia('(max-width: 860px)');
 function setOpen(value){nav.dataset.menuOpen=String(value);menu.setAttribute('aria-expanded',String(value));menu.textContent=value?'✕ Fechar':'☰ Menu';}
 setOpen(false);nav.append(menu);nav.classList.add('nav-enhanced');
 menu.onclick=()=>setOpen(menu.getAttribute('aria-expanded')!=='true');
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setOpen(false);menu.focus();}});
 links.addEventListener('click',()=>setOpen(false));
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))setOpen(false);});
 const options=document.querySelector('.map-options'),airports=document.querySelector('.airport-panel');
 function adapt(){setOpen(false);if(options)options.open=!mq.matches;if(airports)airports.open=!mq.matches;}
 adapt();mq.addEventListener?.('change',adapt);
})();
