// The owner's own control page: control.html. Not linked from the shop and hidden from Google. Anybody may look at it, only the owner's key can change something.
import fs from 'node:fs'; import { V } from './parts.mjs';
const LOGO = fs.readFileSync(new URL('./data/logo.svg', import.meta.url), 'utf8').trim();
export const control = () => `<!DOCTYPE html>
<html lang="ur-Latn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Control | AK Khan Enterprises</title>
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#050607">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="assets/control.css?v=${V}"><script type="module" src="assets/js/control.js?v=${V}"></script>
</head>
<body>
<header><a class="mark" href="./" aria-label="AK Khan Enterprises">${LOGO}</a><a class="see" href="./" target="_blank" rel="noopener">Website dekhein</a></header>
<main>
<h1>Website ka control</h1>
<p class="lead">Yahan se aap khud rate badal sakte hain, product chhupa ya laga sakte hain, naya product daal sakte hain. Kuch bhi website par tab tak nahi jata jab tak aap neeche wala button na dabayein.</p>
<div class="lock"><form id="lp" hidden><label for="lpin">Apna PIN likhein</label><div><input id="lpin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8"><button class="go" type="submit">Kholein</button></div><p class="msg" id="lmsg" role="status"></p></form><div id="lno" hidden><b>Yahan chabi nahi lagi hui</b><p>Jis phone ya computer par aap ne chabi lagayi thi, yeh safha usi par aur usi browser mein kholein. Ya yahan bhi chabi laga lein.</p><button class="line" id="lgo" type="button">Chabi lagayein</button></div><p id="lok" role="status" hidden>Khula hai. Ab aap website badal sakte hain.</p></div>
<nav role="tablist" aria-label="Hisse"><button role="tab" data-t="list" aria-selected="true">Products aur rate</button><button role="tab" data-t="add" aria-selected="false">Naya product</button><button role="tab" data-t="say" aria-selected="false">Elan</button><button role="tab" data-t="all" aria-selected="false">Ek nazar mein</button><button role="tab" data-t="key" aria-selected="false">Chabi</button></nav>
<section id="t-list"><label class="find"><span>Product dhoondein</span><input id="q" type="search" placeholder="Naam likhein, jaise: Mini 5 Pro" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="chips" id="chips"><button data-f="" aria-pressed="true">Sab</button><button data-f="ask" aria-pressed="false">Rate nahi laga</button><button data-f="mine" aria-pressed="false">Mere badle hue</button><button data-f="out" aria-pressed="false">Stock khatam</button><button data-f="hid" aria-pressed="false">Chhupe hue</button><button data-f="new" aria-pressed="false">Mere naye</button></div><p class="count" id="count" aria-live="polite"></p><ul class="rows" id="rows"></ul><button class="more" id="more" hidden>Aur dikhayein</button></section>
<section id="t-add" hidden><form id="fa" novalidate>
<label>Naam <b>*</b><input name="n" maxlength="90" required placeholder="Jaise: Audionic Airbud 900"></label>
<div class="two"><label>Company <b>*</b><select name="b" required></select></label><label>Qism <b>*</b><select name="g" required></select></label></div>
<div class="two"><label>Rate (Rs)<input name="r" inputmode="numeric" placeholder="Khali chhorein to “Price on WhatsApp”"></label><label>Ek line mein kya hai (English)<input name="t" maxlength="60" placeholder="Wireless earbuds"></label></div>
<label>Kya kaam karta hai (English, 1 ya 2 jumle)<textarea name="x" rows="3" maxlength="500"></textarea></label>
<label>Khoobiyan, har line mein ek (jaise: Battery: 40 hours)<textarea name="f" rows="4" maxlength="900" placeholder="Battery: 40 hours&#10;Bluetooth: 5.4"></textarea></label>
<label class="pics">Tasveerein (1 se 6, company ki saaf tasveer sab se achi lagti hai)<input name="i" type="file" accept="image/*" multiple><span class="pick">Tasveerein chunein</span></label><div class="prev" id="prev"></div>
<button class="go" type="submit">List mein daalein</button></form></section>
<section id="t-say" hidden><label>Yeh line website ke har safhe par sab se upar nazar aati hai. Khali chhorein to kuch nahi dikhega.<textarea id="say" rows="3" maxlength="160" placeholder="Eid ke 3 din dukaan band rahegi."></textarea></label></section>
<section id="t-all" hidden><div class="nums" id="nums"></div><h2>Kis qism ke kitne products</h2><ul class="bars" id="cats"></ul><h2>Kis company ke kitne</h2><ul class="bars" id="brs"></ul><h2>Kaun kaun aaya</h2><p>Kitne log website par aaye aur kya dekha, woh aap ke doosre khufia safhe par hai.</p><p><a class="line" href="visitors.html">Visitors wala safha kholein</a></p></section>
<section id="t-key" hidden><div id="kset"><h2>Pehli dafa sirf ek kaam</h2><p>Website ek mehfooz jagah (GitHub) par rakhi hai. Wahan se aap ko ek “chabi” milti hai. Chabi ke baghair koi bhi website badal nahi sakta. Yeh kaam sirf ek dafa karna hai.</p><ol><li><a class="line" id="klink" target="_blank" rel="noopener noreferrer" href="https://github.com/settings/tokens/new?scopes=public_repo&amp;description=AK%20Khan%20Control">Yahan dabayein</a> aur apne GitHub mein login karein.</li><li>“Expiration” mein jitna waqt chahiye chunein, phir sab se neeche hara button “Generate token” dabayein.</li><li>Jo lamba lafz nazar aaye (ghp_ se shuru hota hai) use copy karein aur yahan daalein.</li></ol><form id="fk"><label>Chabi<input name="k" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_…"></label><label>Apna PIN banayein (4 se 8 number)<input name="p" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8"></label><button class="go" type="submit">Chabi mehfooz karein</button><p class="msg" id="kmsg" role="status"></p></form></div><div id="kok" hidden><h2>Chabi lagi hui hai</h2><p>Chabi sirf isi phone ya computer mein hai, aur aap ke PIN se band hai. Yeh kisi ko na dein.</p><button class="line" id="kout" type="button">Is phone se chabi hatayein</button></div></section>
</main>
<div class="bar" id="bar" hidden><div><b id="bn"></b><span id="bs">Abhi website par nahi lagin</span></div><button class="undo" id="undo" type="button">Wapas</button><button class="go" id="send" type="button">Website par lagayein</button></div>
<dialog id="ask"><form method="dialog"><h2>Apna PIN likhein</h2><input id="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8" aria-label="PIN"><p class="msg" id="pmsg"></p><div><button value="no" class="undo">Rehne dein</button><button value="ok" class="go">Theek hai</button></div></form></dialog>
<dialog id="done"><h2 id="dh"></h2><p id="dp"></p><button class="go" type="button" id="dx">Theek hai</button></dialog>
</body>
</html>
`;
