/* «Salva i miei progressi»: link personale (torri.html?codice=0007A) che riporta torri finite e punti su un altro telefono o browser.
   Nelle torri aggiunge il pulsante; nell'elenco delle torri legge il link e chiede conferma. */
(function(){
const $ = id => document.getElementById(id), RE = /^\d{4}[A-Z](?:-[2-9A-HJKMNP-Z]{6})?$/;
const ls = { get(k){ try{ return localStorage.getItem(k) }catch(e){ return null } }, set(k,v){ try{ localStorage.setItem(k,v) }catch(e){} } };
const leggi = k => { try{ return JSON.parse(ls.get(k)||'{}')||{} }catch(e){ return {} } };
const plur = (n,a,b) => n+' '+(n===1?a:b);
const st = document.createElement('style'); st.textContent = `
.salvaP{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;margin:10px 0 4px;min-height:50px;padding:0 12px;background:#fff;color:#2B2B2B;border:2px solid #E8B730;border-radius:14px;font:900 17px Nunito,system-ui,sans-serif;cursor:pointer}
.salvaP svg{width:22px;height:22px;flex:none}.salvaN{font-size:13px;margin:0 0 8px;opacity:.75;text-align:center;white-space:nowrap}
#ripr{position:fixed;inset:0;z-index:40;display:grid;place-items:center;padding:18px;background:rgb(10 12 20 / .55)}
#ripr .box{width:100%;max-width:400px;background:#fffdf7;color:#2b2620;border-radius:20px;padding:26px 20px 20px;text-align:center;font:700 18px/1.4 Nunito,system-ui,sans-serif}
#ripr h2{font-size:25px;font-weight:900;line-height:1.15;margin:0 0 14px}#ripr .num{font-size:22px;font-weight:900;background:#F3EBDA;border-radius:14px;padding:14px;margin:0 0 16px}
#ripr p{margin:0 0 16px}#ripr button{display:block;width:100%;min-height:56px;border-radius:14px;font:900 20px Nunito,system-ui,sans-serif;border:2px solid #B5A88F;background:#fff;color:#2b2620;margin-top:10px;cursor:pointer}#ripr button.si{background:#E8B730;border-color:#E8B730}`;
document.head.appendChild(st);

// ---- nelle torri: il pulsante
if (window.REG && $('over')) {
  const ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const crea = (id,cl) => { const b = document.createElement('button'); b.type='button'; b.id=id; b.className=cl; b.innerHTML = (cl==='salvaP'?ICO:'')+'Salva i miei progressi'; b.onclick = salva; return b };
  const nota = document.createElement('p'); nota.className='salvaN'; nota.textContent='Mandati il link: ritrovi i progressi anche se cambi telefono.';
  const bP = crea('salvaP','salvaP'), bM = crea('salvaM','g');
  const riga = $('over').querySelector('.card .row'); riga.before(bP, nota); $('suono').after(bM);
  async function salva(){
    const url = new URL('torri.html?codice='+REG.codice(), location.href).href, testo = 'I miei progressi in Torre di Babele. Link personale, da non condividere:';
    let ok = false;
    if (navigator.share) { try{ await navigator.share({ text: testo, url }); ok = true }catch(e){ if(e && e.name==='AbortError') return } }
    if (!ok) { try{ await navigator.clipboard.writeText(testo+' '+url); ok = true; nota.textContent='Link copiato: incollalo in un messaggio a te stesso.' }catch(e){ nota.textContent=url } }
    nota.style.whiteSpace = /^http/.test(nota.textContent) ? 'normal' : ''; if (ok) ls.set('torre-progressi-salvati', REG.codice());
    aggiorna() }
  // in evidenza a fine torre finché non è stato salvato, poi solo nel menu; senza codice (minorenni) non compare
  function aggiorna(){ const c = REG.codice(); bM.hidden = !c; bP.hidden = !c || ls.get('torre-progressi-salvati')===c; bP.style.display = bP.hidden?'none':''; nota.hidden = !c || (bP.hidden && !/copiato|http/.test(nota.textContent)); unaRiga() }
  // la scritta sta sempre su una riga: sugli schermi stretti si rimpicciolisce
  function unaRiga(){ if (nota.hidden || !nota.clientWidth) return; let f = 13; nota.style.fontSize = ''; while (nota.scrollWidth > nota.clientWidth && f > 10) { f -= .25; nota.style.fontSize = f+'px' } }
  addEventListener('resize', unaRiga); document.fonts && document.fonts.ready.then(unaRiga);
  aggiorna(); new MutationObserver(aggiorna).observe($('over'),{attributes:true,attributeFilter:['class']});
  $('menuB').addEventListener('click', aggiorna);
  return }

// ---- nell'elenco: il link personale
const m = location.search.match(/[?&]codice=(\d{4}[A-Za-z](?:-?[2-9A-Za-z]{6})?)(?:&|$)/); if (!m) return;
const cod = (c => /^\d{4}[A-Z][2-9A-Z]{6}$/.test(c) ? c.slice(0,5)+'-'+c.slice(5) : c)(m[1].toUpperCase().replace(/-/g,'')), pulisci = () => history.replaceState(null,'',location.pathname);
// stesso codice già su questo telefono: nessuna domanda; se nel foglio ci sono torri finite altrove, si aggiungono da sole
if ((ls.get('torre-studio-fase')||'')===(window.TORRE_STUDIO||'') && ls.get('torre-studio-codice')===cod) {
  pulisci();
  fetch(window.TORRE_ENDPOINT+'?codice='+cod).then(r=>r.json()).then(j=>{ if(!j||!j.ok||!j.punti) return; const pt=leggi('torre-studio-punti'), n=Object.keys(j.punti).filter(k=>pt[k]==null);
    if(n.length){ n.forEach(k=>pt[k]=j.punti[k]); ls.set('torre-studio-punti',JSON.stringify(pt)); location.reload() } }).catch(()=>{});
  return }
const ov = document.createElement('div'); ov.id='ripr'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); document.body.appendChild(ov);
const box = h => { ov.innerHTML = '<div class="box">'+h+'</div>' }, chiudi = () => { pulisci(); ov.remove() };
const errore = () => { box('<h2>Non riesco a ritrovare i progressi</h2><p>Controlla la connessione e riprova.</p><button class="si" type="button">Riprova</button><button class="no" type="button">Chiudi</button>'); ov.querySelector('.si').onclick = cerca; ov.querySelector('.no').onclick = chiudi };
async function cerca(){
  box('<h2>Cerco i tuoi progressi…</h2>');
  let j = null; try{ j = await (await fetch(window.TORRE_ENDPOINT+'?codice='+cod)).json() }catch(e){}
  if (!j || !j.ok) { errore(); return }
  const fase = window.TORRE_STUDIO||'', stessaFase = (ls.get('torre-studio-fase')||'')===fase;
  const mio = stessaFase ? (ls.get('torre-studio-codice')||'') : '', qui = stessaFase ? leggi('torre-studio-punti') : {};
  const pt = Object.assign({}, j.punti||{}, mio===cod ? qui : {}), k = Object.keys(pt).length, tot = Object.values(pt).reduce((a,b)=>a+(+b||0),0);
  const altri = mio && mio!==cod ? Object.keys(qui).length : 0;
  box('<h2>Vuoi riprendere i tuoi progressi?</h2><div class="num">'+plur(k,'torre finita','torri finite')+' · '+plur(tot,'punto','punti')+'</div>'
    + (altri ? '<p>Su questo telefono ci sono altri progressi ('+plur(altri,'torre','torri')+'): verranno sostituiti.</p>' : '')
    + '<button class="si" type="button">Sì, riprendi</button><button class="no" type="button">No</button>');
  ov.querySelector('.no').onclick = chiudi;
  ov.querySelector('.si').onclick = () => {
    ls.set('torre-studio-fase', fase); ls.set('torre-studio-codice', cod); ls.set('torre-studio-punti', JSON.stringify(pt));
    if (mio!==cod) { ls.set('torre-studio-giocate','{}'); ls.set('torre-sito-progresso','{}'); ls.set('torre-studio-profilo', j.profilo ? JSON.stringify(j.profilo) : '');
      try{ Object.keys(localStorage).filter(x=>/^torre-(v\d|n\d)/.test(x)).forEach(x=>localStorage.removeItem(x)) }catch(e){} }
    ls.set('torre-progressi-salvati', cod); pulisci(); location.reload() } }
cerca();
})();
