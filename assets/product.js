// Product page: slim bar with the name, price and order button once the main button has scrolled away, and a short specification table that opens in full.
(function(){
  var page=document.querySelector('.ak-detail'),order=page&&page.querySelector('.d-info-col .wa-btn'),name=page&&page.querySelector('h1');
  if(!order||!name)return;
  var price=page.querySelector('.price-now');
  // specification table
  var table=page.querySelector('.spec-table');
  if(table&&table.rows.length>12){
    var all=document.createElement('button');all.type='button';all.className='pp-more';
    all.textContent='Show all '+table.rows.length+' specifications';all.setAttribute('aria-expanded','false');
    table.classList.add('short');table.insertAdjacentElement('afterend',all);
    all.addEventListener('click',function(){table.classList.remove('short');all.remove();});
  }
  // bar
  var bar=document.createElement('div');bar.className='pp-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Order this product');
  var inner=document.createElement('div');inner.className='pp-bar-in';bar.appendChild(inner);
  var n=document.createElement('strong');n.textContent=name.textContent;inner.appendChild(n);
  var links=document.createElement('nav');links.setAttribute('aria-label','On this page');inner.appendChild(links);
  [['Overview',page.querySelector('.d-top')],['Features',page.querySelector('.pp-show')],['Specifications',table&&table.closest('.d-sec')],['Similar',page.querySelector('.ak-related')]].forEach(function(x){
    if(!x[1])return;var a=document.createElement('button');a.type='button';a.textContent=x[0];
    a.addEventListener('click',function(){window.scrollTo({top:x[1].getBoundingClientRect().top+window.pageYOffset-(window.innerWidth>900?136:80),behavior:'smooth'});});links.appendChild(a);
  });
  if(price){var p=document.createElement('span');p.className='pp-bar-price';p.textContent=price.textContent;inner.appendChild(p);}
  var go=document.createElement('a');go.className='pp-bar-go';go.href=order.href;go.target='_blank';go.rel='noopener';go.textContent='Order';go.setAttribute('aria-label','Order '+name.textContent+' on WhatsApp');inner.appendChild(go);
  document.body.appendChild(bar);
  function place(){var on=order.getBoundingClientRect().bottom<72;bar.classList.toggle('on',on);document.body.classList.toggle('pp-bar-on',on);bar.inert=!on;}
  window.addEventListener('scroll',place,{passive:true});window.addEventListener('resize',place);place();
})();
