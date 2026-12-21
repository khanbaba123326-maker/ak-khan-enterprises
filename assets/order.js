// Order page: lists the bag, takes a name and a place, and writes the whole order into one WhatsApp message.
// Nothing typed here is stored or sent anywhere; it goes only into the message the customer sends.
(function(){
  var box=document.getElementById('order');
  if(!box||!window.AKBag||!window.SEARCH_DATA)return;
  var DATA={};window.SEARCH_DATA.forEach(function(p){DATA[p.slug]=p;});
  var $=function(id){return document.getElementById(id);};
  var list=$('ordList'),full=$('ordFull'),empty=$('ordEmpty'),done=$('ordDone'),form=$('ordForm'),NUM='923067000682';
  var rs=function(n){return 'Rs '+n.toLocaleString('en-US');};
  var price=function(p){return parseInt(String(p.price).replace(/[^\d]/g,''),10)||0;};
  function items(){return AKBag.read().filter(function(x){return DATA[x.s];}).map(function(x){return {p:DATA[x.s],q:x.q,s:x.s};});}
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;}
  function setQ(s,q){
    var a=AKBag.read();
    if(q<1)a=a.filter(function(x){return x.s!==s;});else a.forEach(function(x){if(x.s===s)x.q=Math.min(99,q);});
    AKBag.write(a);draw();
  }
  function draw(){
    var a=items(),n=0,sum=0,ask=false;
    list.textContent='';
    a.forEach(function(x){
      var pr=price(x.p);n+=x.q;sum+=pr*x.q;if(!pr)ask=true;
      var li=el('li','ord-item'),href='products/'+x.s+'.html';
      var pic=el('a','ord-pic');pic.href=href;pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');var im=el('img');im.src=x.p.thumb;im.alt='';im.width=600;im.height=600;pic.appendChild(im);li.appendChild(pic);
      var mid=el('div','ord-mid'),nm=el('a','ord-name',x.p.name);nm.href=href;mid.appendChild(nm);mid.appendChild(el('p','ord-each',pr?rs(pr)+' each':'Price on WhatsApp'));
      var st=el('div','ord-step');st.setAttribute('role','group');st.setAttribute('aria-label','Quantity of '+x.p.name);
      var m=el('button','','−');m.type='button';m.setAttribute('aria-label',x.q===1?'Remove '+x.p.name:'One less');m.onclick=function(){setQ(x.s,x.q-1);};
      var v=el('span','',x.q);v.setAttribute('aria-live','polite');
      var pl=el('button','','+');pl.type='button';pl.setAttribute('aria-label','One more');pl.onclick=function(){setQ(x.s,x.q+1);};
      st.appendChild(m);st.appendChild(v);st.appendChild(pl);mid.appendChild(st);li.appendChild(mid);
      var end=el('div','ord-end');end.appendChild(el('strong','',pr?rs(pr*x.q):'—'));var rm=el('button','ord-rm','Remove');rm.type='button';rm.setAttribute('aria-label','Remove '+x.p.name);rm.onclick=function(){setQ(x.s,0);};end.appendChild(rm);li.appendChild(end);
      list.appendChild(li);
    });
    var on=a.length>0;full.hidden=!on||!done.hidden;empty.hidden=on||!done.hidden;
    $('ordCount').textContent=n+(n===1?' product':' products');
    ['ordSum','ordTotal','ordBarTotal'].forEach(function(i){$(i).textContent=rs(sum)+(ask?' +':'');});
    document.body.classList.toggle('ord-on',on&&done.hidden);
    preview();
  }
  var val=function(k){var f=form.elements[k];return f?String(f.value||'').replace(/\s+/g,' ').trim():'';};
  function message(){
    var a=items(),sum=0,t='Assalam-o-Alaikum, I would like to order:\n\n';
    a.forEach(function(x,i){var pr=price(x.p);sum+=pr*x.q;t+=(i+1)+'. '+x.p.name+'\n    '+x.q+' × '+(pr?rs(pr)+(x.q>1?' = '+rs(pr*x.q):''):'price?')+'\n';});
    t+='\nTotal: '+rs(sum)+'\n';
    var way=val('way');
    if(val('name'))t+='\nName: '+val('name');
    t+='\n'+(way==='shop'?'I will collect it from the shop.':'Please deliver it to me.');
    if(way!=='shop'){if(val('city'))t+='\nCity: '+val('city');if(val('address'))t+='\nAddress: '+val('address');}
    if(val('note'))t+='\nNote: '+val('note');
    return t+'\n\nPlease confirm the price, stock'+(way==='shop'?'.':' and delivery.');
  }
  function preview(){$('ordMsg').textContent=message();}
  function ways(){var shop=val('way')==='shop';$('ordPlace').hidden=shop;preview();}
  form.addEventListener('input',function(e){if(e.target.name==='way')ways();else preview();var w=e.target.closest('.ord-field');if(w&&String(e.target.value).trim())w.classList.remove('bad');});
  function send(e){
    if(e)e.preventDefault();
    var need=val('way')==='shop'?['name']:['name','city','address'],first=null;
    need.forEach(function(k){var f=form.elements[k],bad=!val(k);f.closest('.ord-field').classList.toggle('bad',bad);f.setAttribute('aria-invalid',bad?'true':'false');if(bad&&!first)first=f;});
    if(first){first.focus({preventScroll:true});first.closest('.ord-field').scrollIntoView({block:'center',behavior:'smooth'});return;}
    var url='https://wa.me/'+NUM+'?text='+encodeURIComponent(message());
    $('ordAgain').href=url;window.open(url,'_blank','noopener');
    done.hidden=false;draw();window.scrollTo({top:0});$('ordDoneTitle').focus({preventScroll:true});
  }
  form.addEventListener('submit',send);
  $('ordBarSend').addEventListener('click',function(){send();});
  $('ordClear').addEventListener('click',function(){AKBag.write([]);done.hidden=true;form.reset();ways();draw();});
  $('ordBack').addEventListener('click',function(){done.hidden=true;draw();});
  window.addEventListener('storage',draw);window.addEventListener('pageshow',draw);
  ways();draw();
})();
