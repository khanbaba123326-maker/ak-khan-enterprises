// The owner's own page: visitors.html. Not linked from the shop, hidden from Google, and shut for everybody else:
// it needs the owner's private link once and then the owner's PIN every time.
import fs from 'node:fs'; import { SITE, V } from './parts.mjs';
const LOGO = fs.readFileSync(new URL('./data/logo.svg', import.meta.url), 'utf8').trim();
const PERIOD = [['today', 'Today'], ['yesterday', 'Yesterday'], ['d7', '7 days'], ['d30', '30 days']];
const LINKS = [['Instagram', 'instagram'], ['TikTok', 'tiktok'], ['Facebook', 'facebook'], ['WhatsApp', 'whatsapp'], ['YouTube', 'youtube']];
const card = (id, title, more = '', cls = '') => `<section class="card ${cls}" aria-labelledby="h-${id}"><h2 id="h-${id}">${title}</h2>${more}<ul class="bars" id="${id}"></ul></section>`;
export const visitors = () => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Visitors | AK Khan Enterprises</title>
<meta name="description" content="The owner’s own page of AK Khan Enterprises.">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#f5f5f7" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="#0b0b0b" media="(prefers-color-scheme:dark)">
<link rel="preload" href="assets/fonts/poppins-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="assets/visitors.css?v=${V}">
<script type="module" src="assets/js/visitors.js?v=${V}"></script>
</head>
<body>
<header><a class="mark" href="./" aria-label="AK Khan Enterprises">${LOGO}</a><p id="live" hidden><i></i><span></span></p></header>
<main>
<h1>Who came to the shop</h1>
<section id="gate" class="card" hidden>
<form id="f-pin" hidden><h2>Your PIN</h2><p>Only you can open this page.</p><div><input name="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8" aria-label="Your PIN" required><button type="submit">Open</button></div><p class="hint">Forgot it? Open your private link again.</p></form>
<form id="f-new" hidden><h2>Choose a PIN</h2><p>4 to 8 numbers that only you know. This page will ask for them every time.</p><div class="two"><label>PIN<input name="pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" required></label><label>The same PIN again<input name="same" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" required></label></div><button type="submit">Save and open</button></form>
<form id="f-link" hidden><h2>This page is closed</h2><p>Only the owner of the shop can open it.</p><details><summary>I am the owner</summary><p>Paste your private link. Then choose a PIN.</p><div><input name="link" type="password" autocomplete="off" aria-label="Your private link" required><button type="submit">Go on</button></div></details></form>
<p id="gateMsg" role="alert"></p></section>
<div id="board" class="first" hidden>
<fieldset class="when"><legend>Which days</legend>${PERIOD.map(([k, l], i) => `<label><input type="radio" name="k" value="${k}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset>
<p id="note" role="status" hidden>No answer from the internet. <button type="button" id="again">Try again</button></p>
<div class="grid">
<section class="card main" aria-labelledby="whoL"><div class="lead"><p id="who">–</p><h2 id="whoL">people today</h2></div><p id="delta"></p>
<div class="chart"><div id="plot" tabindex="0" role="img"></div><div id="tip" aria-live="polite" hidden></div></div>
<div class="under"><p id="small"></p><button type="button" id="asTable" aria-expanded="false" aria-controls="table">Show as a table</button></div>
<div id="table" hidden><table><thead><tr><th scope="col">When</th><th scope="col">People</th><th scope="col">Pages</th></tr></thead><tbody id="rows"></tbody></table></div></section>
${card('did', 'What they did')}
${card('goods', 'Most opened products', '<p class="sub" id="goodsN"></p>', 'tall')}
<section class="card tall" aria-labelledby="h-visits"><h2 id="h-visits">Every visit</h2><p class="sub">No names, no phone numbers. Newest first.</p><ul id="visits"></ul></section>
${card('from', 'Where they came from')}
${card('city', 'Which city', '<p class="sub">A guess from their internet company.</p>')}
${card('device', 'Phone or computer')}
${card('words', 'What they searched for')}
${card('none', 'Searched, not found', '<p class="sub">People are asking for these.</p>')}
<section class="card links" aria-labelledby="h-links"><h2 id="h-links">Links to share</h2><p class="sub">Put each link in its own place. Then you see exactly where people came from.</p><ul>${LINKS.map(([n, u]) => `<li><span>${n}</span><button type="button" data-copy="${SITE}?utm_source=${u}" aria-label="Copy the ${n} link">Copy</button></li>`).join('')}</ul></section>
<section class="card lock" aria-labelledby="h-lock"><h2 id="h-lock">Only you</h2><p class="sub">This page asks for your PIN. It locks itself when you leave it for 5 minutes.</p><p><button type="button" id="lock">Lock now</button><button type="button" id="newPin">Change the PIN</button></p></section>
<section class="card self" aria-labelledby="h-self"><h2 id="h-self">Do not count me</h2><button type="button" id="me" role="switch" aria-checked="false" aria-labelledby="h-self"><i></i></button><p class="sub" id="meL"></p></section>
</div>
<p class="foot"><a id="full" href="https://cloud.umami.is" target="_blank" rel="noopener">Open the full report on Umami</a></p>
</div>
<noscript><p>Turn on JavaScript to open this page.</p></noscript>
</main>
</body>
</html>
`;
