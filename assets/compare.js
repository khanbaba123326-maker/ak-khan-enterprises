// Compare page: up to three products side by side. The specifications are read from each product's own page, so both always agree.
(function(){
  var box=document.getElementById('cmp'),DATA=window.SEARCH_DATA;
  if(!box||!DATA)return;
  var KEY='akCompare',by={},cache={},picks=['','',''];
  DATA.forEach(function(p){by[p.slug]=p;});
  try{JSON.parse(localStorage.getItem(KEY)||'[]').filter(function(s){return by[s];}).slice(0,3).forEach(function(s,i){picks[i]=s;});}catch(e){}
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;}
  var row=el('div','cmp-picks'),out=el('div');box.appendChild(row);box.appendChild(out);
  var cats=[];DATA.forEach(function(p){if(cats.indexOf(p.cat)<0)cats.push(p.cat);});
  function options(sel,i){
    sel.appendChild(new Option('Choose product '+(i+1),''));
    cats.forEach(function(c){var g=document.createElement('optgroup');g.label=c;DATA.filter(function(p){return p.cat===c;}).sort(function(a,b){return a.name.localeCompare(b.name);}).forEach(function(p){g.appendChild(new Option(p.name,p.slug));});sel.appendChild(g);});
  }
  var cells=[0,1,2].map(function(i){
    var c=el('div','cmp-pick'),s=el('select');s.setAttribute('aria-label','Product '+(i+1));options(s,i);s.value=picks[i];
    s.addEventListener('change',function(){picks[i]=s.value;for(var k=0;k<3;k++)if(k!==i&&picks[k]&&picks[k]===s.value){picks[k]='';cells[k].s.value='';}save();draw();});
    var b=el('div');c.appendChild(s);c.appendChild(b);row.appendChild(c);return {s:s,b:b};
  });
  function save(){try{localStorage.setItem(KEY,JSON.stringify(picks.filter(Boolean)));}catch(e){}}
  function details(s){
    if(cache[s])return cache[s];
    return cache[s]=fetch('products/'+s+'.html').then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html'),o={facts:[],spec:[]};
      d.querySelectorAll('.pp-facts li').forEach(function(li){o.facts.push([li.querySelector('span').textContent.trim(),li.querySelector('b').textContent.trim()]);});
      d.querySelectorAll('.spec-table tr').forEach(function(tr){var h=tr.querySelector('th'),v=tr.querySelector('td');if(h&&v)o.spec.push([h.textContent.trim(),v.textContent.trim()]);});
      return o;
    }).catch(function(){delete cache[s];return {facts:[],spec:[]};});
  }
  function same(x){var k=x.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/s$/,'');return k==='playtimeupto'||k==='playtime'?'totalplaytime':k;}
  function draw(){
    picks.forEach(function(s,i){
      var b=cells[i].b,p=by[s];b.textContent='';
      if(!p){b.appendChild(el('span','cmp-pic none','Pick one above'));return;}
      var a=el('a','cmp-pic'),im=el('img');a.href='products/'+s+'.html';a.tabIndex=-1;a.setAttribute('aria-hidden','true');im.src='assets/photos/'+s+'.jpg';im.alt='';im.onerror=function(){im.onerror=null;im.src=p.thumb;};a.appendChild(im);b.appendChild(a);
      var h=el('h2'),l=el('a','',p.name);l.href='products/'+s+'.html';h.appendChild(l);b.appendChild(h);b.appendChild(el('p','cmp-price',p.price));
      var g=el('button','wa-order','Order');g.type='button';g.setAttribute('aria-label','Order '+p.name);g.onclick=function(){if(window.AKBag&&(AKBag.has(s)||AKBag.add(s)))location.href='order.html';else location.href='products/'+s+'.html';};b.appendChild(g);
    });
    var on=picks.filter(Boolean),stamp=on.join();
    if(!on.length){
      out.textContent='';var tr=el('div','cmp-try');tr.appendChild(el('p','','Or start with one of these'));var ch=el('div','in-chips');
      [['DJI drones',['dji-mini-5-pro','dji-air-3s','dji-mavic-3-pro']],['65 inch TVs',['samsung-65-inch-led','lg-65-inch-smart-led','sony-65-inch-bravia']],['Noise-cancelling earbuds',['trance-airbud-815','trance-airbud-850','airbud-735-ion']],['WiFi cameras',['imou-ranger-2-2k-3mp','ezviz-indoor-camera','ezviz-outdoor-camera']]].forEach(function(x){
        if(!x[1].every(function(s){return by[s];}))return;var b=el('button','',x[0]);b.type='button';b.onclick=function(){picks=x[1].slice();cells.forEach(function(c,i){c.s.value=picks[i];});save();draw();};ch.appendChild(b);});
      tr.appendChild(ch);out.appendChild(tr);return;}
    Promise.all(picks.map(function(s){return s?details(s):{facts:[],spec:[]};})).then(function(D){
      if(stamp!==picks.filter(Boolean).join())return;
      out.textContent='';
      var rows=[],seen={};
      function add(kind,big){D.forEach(function(d,i){d[kind].forEach(function(x){var k=(big?'f:':'s:')+same(x[0]);if(!seen[k]){seen[k]={h:x[0],v:['','',''],big:big};rows.push(seen[k]);}if(!seen[k].v[i])seen[k].v[i]=x[1];});});}
      add('facts',true);add('spec',false);
      // a big figure borrows its value from the specifications, and is not said twice
      rows.forEach(function(f){if(!f.big)return;rows.forEach(function(r){if(r.big||r.gone||(same(r.h)!==same(f.h)&&!(same(r.h)==='playtime'&&same(f.h)==='totalplaytime')))return;
        f.v=f.v.map(function(x,i){return x||(r.v[i]?r.v[i].split(/[,;(]/)[0].trim():'');});
        if(r.v.every(function(x,i){return !x||x===f.v[i];}))r.gone=true;});});
      rows=rows.filter(function(r){return !r.gone;});
      // figures the products share come first
      rows=rows.map(function(r,i){r.i=i;r.n=r.v.filter(Boolean).length;return r;}).sort(function(a,b){return (b.big-a.big)||(b.n-a.n)||(a.i-b.i);});
      if(!rows.length)return;
      var t=el('table','cmp-table'),tb=el('tbody');t.appendChild(tb);
      rows.forEach(function(r){var h=el('tr'),th=el('th','',r.h);th.colSpan=3;th.scope='colgroup';h.appendChild(th);tb.appendChild(h);var v=el('tr',r.big?'big':'');r.v.forEach(function(x,i){v.appendChild(el('td','',picks[i]?(x||'—'):''));});tb.appendChild(v);});
      out.appendChild(t);
      var c=el('button','cmp-clear','Clear and start again');c.type='button';c.onclick=function(){picks=['','',''];cells.forEach(function(x){x.s.value='';});save();draw();window.scrollTo({top:0,behavior:'smooth'});};out.appendChild(c);
    });
  }
  draw();
})();
