'use strict';
// From studio/ run node review.cjs film.mp4 review.html
// For ffmpeg metadata use node review.cjs --markers lyrics.srt chapters.txt
// Everything in the player comes from the muxed cut and the original timing sheets.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const [, , movie, output, chapterFile] = process.argv;
if (!movie || !output || path.resolve(movie) === path.resolve(output) ||
    (movie==='--markers' && (!chapterFile || path.resolve(chapterFile)===path.resolve(output))))
  throw Error('Usage: node review.cjs input.mp4 output.html | node review.cjs --markers lyrics.srt chapters.txt');
function table(name) {
  return fs.readFileSync(path.join(__dirname, './timings', name + '.tsv'), 'utf8')
    .trim().split(/\r?\n/).map(row => row.split('\t'));
}
const words = table('words');
const lyrics = table('lyrics').map(([number, start, line], i) => {
  const parts = line.match(/[\p{L}’']+[^\p{L}’']*/gu);
  const times = words.filter(w => w[0] === number);
  if (i+1 !== +number || +times[0][1] !== +start || times.length !== parts.length ||
    times.some((w,j) => !parts[j].toLowerCase().startsWith(w[2].toLowerCase())))
    throw Error('Check alignment on line ' + number);
  return [+start, line, parts.map((part, j) => [+times[j][1], part])];
});
if (lyrics.length !== 66) throw Error('Expected 66 lines');
const rests = {8:40.83,17:72.70,18:79.90,22:97.60,34:144.7,39:164.70,40:171.80,44:189.45,57:235.40,58:242.60};
function extract(start, ...options) {
  return execFileSync('ffmpeg', ['-nostdin','-loglevel','error','-threads','2','-ss',String(start),
    '-i',movie,'-threads','1',...options,'pipe:1'], {maxBuffer:12*1024*1024});
}
function still(at, width) {
  const bytes = extract(at, '-map','0:v:0','-frames:v','1','-vf','scale='+width+':-2:flags=lanczos',
    '-c:v','mjpeg','-q:v','3','-f','image2pipe');
  if (!bytes.length) throw Error('Missing still at ' + at);
  return 'data:image/jpeg;base64,' + bytes.toString('base64');
}
// Seek to each onset, but sample its thumbnail at the action.
const markers = [
  [0, 'First light', 3], [13.12,'The shoreline',15], [19.90,'Salt & rain',23],
  [34.28,'Roots',37], [42.88,'Rising water',48], [56.33,'First seas',63],
  [80,'Landfall',88], [105.84,'Moon river',109], [112.64,'Age of giants',119],
  [137.62,'Impact',143.6], [148.2,'New life',157], [176.38,'Ice age',182],
  [191.92,'The flood',197], [205.62,'Wood & flame',210], [218.88,'Human ages',228],
  [240.04,'The present',246], [261.55,'The meeting',273.9]
];
if (movie === '--markers') {
  const end = 8300/30; // 30 fps, matching the film's frame count.
  const ms = seconds => Math.round(seconds*1000);
  const stamp = t => new Date(ms(t)).toISOString().slice(11,-1).replace('.',',');
  const srt = lyrics.map(([start, line], i) => [
    i+1,
    stamp(start) + ' --> ' + stamp(rests[i+1] ?? lyrics[i+1]?.[0] ?? end),
    line+'\n'
  ].join('\n')).join('\n');
  const metadata = markers.map(([start,title], i) => [
    '[CHAPTER]', 'TIMEBASE=1/1000', 'START='+ms(start),
    'END='+ms(markers[i+1]?.[0] ?? end), 'title='+title+'\n'
  ].join('\n')).join('');
  fs.writeFileSync(output, srt);
  fs.writeFileSync(chapterFile, ';FFMETADATA1\ntitle=True Nature · The Living Shore\n'+metadata);
  process.exit(0);
}
const duration = +execFileSync('ffprobe', ['-v', 'error', '-show_entries','format=duration',
  '-of', 'default=nw=1:nk=1', movie], {encoding:'utf8'});
if (!(duration > lyrics.at(-1)[0])) throw Error('Input ends before final line');
const chapters=markers.map(([at, title, sample]) => [at, title, still(Math.min(sample,duration-.25), 360)]);
const pcm = extract(0,'-map','0:a:0','-ac','1','-ar','8000','-f','s16le');
const wave = Array.from({length:440}, (_,i) => {
  const a=Math.floor(i*pcm.length/880), b=Math.floor((i+1)*pcm.length/880);
  let power = 0;
  for(let j=a;j<b;j++) power += pcm.readInt16LE(j*2)**2;
  return Math.sqrt(power/(b-a));
});
const peak = Math.max(...wave) || 1;
const mediaPrefix='data:video/mp4;base64,';
const score = {lyrics, rests, chapters, duration, prefixSize:mediaPrefix.length,
  wave: wave.map(v=>Math.round(100*Math.pow(v/peak,.76)))};
const paper = fs.readFileSync(path.join(__dirname,'../assets/parchment-texture.svg')).toString('base64');
const rocketbox=fs.readFileSync(path.join(__dirname,'LICENSE.md'),'utf8').trim();
const sheet = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f2e6ce">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src blob: data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>True Nature · The Living Shore · Release cut</title>
<!-- Microsoft Rocketbox
@rocketbox
-->
<style>
:root{--ink:#292820;--teal:#1f504c;--umber:#76512e;--muted:#705e47;--line:#ad9977;--thin:#cbbb9d;--paper:linear-gradient(#fff7e961,#f8efd95c),url(data:image/svg+xml;base64,@paper);color:var(--ink);font:16px Georgia,"Times New Roman",serif;background:#f4e8d0}
*{box-sizing:border-box}
body{margin:0;min-height:100svh;background:var(--paper)}
main{margin:auto;width:min(94%,1530px);padding:0 0 max(20px,env(safe-area-inset-bottom))}
header,.brand,.now,.transport,.labels,.row,.modes,nav,button{display:flex;align-items:center}
header,.row{justify-content:space-between}
header{height:clamp(78px,10vh,100px);padding:0 3px}
.brand{gap:16px}.seal{width:51px;height:51px;color:var(--teal)}
h1{font-size:clamp(29px,2.7vw,42px);font-weight:400;letter-spacing:-.04em;line-height:1;margin:0}
.edition,.eyebrow,.modes button{font:600 11px/1.25 Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.edition{margin-top:6px;letter-spacing:.27em;font-size:10px}
.now{gap:15px}.now:before{content:'';width:64px;border-top:1px solid var(--line)}#scene{font-size:22px;font-style:italic}
#deck{position:relative}
#frame{position:relative;border:1px solid #837359;outline:1px solid #998661;outline-offset:-5px;padding:6px;box-shadow:0 3px 12px #36220e15;background:#fbf3df77;display:grid;place-items:center}
video{width:100%;height:auto;max-height:calc(100svh - 268px);min-height:100px;display:block;object-fit:contain;cursor:pointer;aspect-ratio:2904/1080}
#status{position:absolute;color:white;background:#342a1fc7;padding:10px 14px;text-align:center}
#status:empty{display:none}
#caption{display:grid;place-items:center;text-align:center;font-style:italic;font-size:clamp(20px,2.1vw,32px);height:clamp(60px,8vh,82px);line-height:1.12}
#caption .quiet{width:135px;color:#8e7551}
#caption .word{color:#69563f}#caption .sung{color:var(--ink)}#caption .singing{color:var(--teal);text-decoration:underline;text-underline-offset:.22em;text-decoration-thickness:1px;text-decoration-color:#7b9990}
button{background:none;border:0;font:inherit;padding:0;color:inherit;justify-content:center;cursor:pointer;border-radius:3px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button svg{width:21px;height:21px}
button:hover{color:var(--teal);background:#62471e0d}
button:focus-visible,input:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
button:disabled{opacity:.32;cursor:default}
.transport{gap:15px;padding:0 0 15px}
nav,.labels{gap:2px;flex-shrink:0}
nav button,.labels button,#browse button{width:42px;height:44px}
#toggle{border-radius:50%;width:48px;height:48px;color:#fffbec;background:var(--teal);box-shadow:0 0 0 2px #f4e8d0,0 0 0 3px var(--teal);margin:3px 7px}
#toggle:hover{background:#143b37}#lyricsSwitch[aria-pressed=true]{color:var(--teal);box-shadow:inset 0 -2px var(--teal)}
.timeline{display:flex;gap:14px;align-items:center;flex:1;min-width:0}
.time,.stamp{font:500 12px/1 Arial,sans-serif;letter-spacing:.04em;font-variant-numeric:tabular-nums;color:var(--muted)}
#elapsed{color:var(--teal);font-weight:600}
#rail{height:40px;flex:1;position:relative;cursor:pointer;--p:0%}
#bars,#fill,#scrub{position:absolute;inset:0;width:100%;height:100%;margin:0}
#bars{color:#baa88b}#fill{clip-path:inset(0 calc(100% - var(--p)) 0 0);color:var(--teal)}
#scrub{opacity:0;cursor:pointer;touch-action:pan-y;appearance:none}
#scrub::-webkit-slider-thumb{appearance:none;width:1px;height:40px}
#scrub::-moz-range-thumb{border:none;width:1px;height:40px}
#rail:focus-within{outline:1px dashed var(--teal);outline-offset:3px}
#rail:before{content:'';position:absolute;top:0;bottom:0;left:var(--p);border-left:2px solid var(--teal);z-index:1;pointer-events:none}
#tip{position:absolute;bottom:100%;color:#fff7e9;background:var(--teal);padding:5px 8px;font:12px Arial,sans-serif;transform:translateX(-50%);border-radius:2px;pointer-events:none}
.row{border-top:1px solid var(--line);margin:3px 0 4px}
.modes{gap:24px}.modes button{height:49px;gap:8px;border-radius:0;border-top:2px solid transparent}
.modes .selected{border-color:var(--teal);color:var(--teal)}
.modes span{font-size:10px;letter-spacing:.06em;font-weight:400}
#chapters{--cols:6;display:grid;grid-auto-flow:column;gap:16px;grid-auto-columns:calc((100% + 16px)/var(--cols) - 16px);overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;padding:3px 0 6px}
#chapters::-webkit-scrollbar{display:none}
#chapters button{display:block;text-align:left;scroll-snap-align:start;min-width:0}
#chapters img{width:100%;display:block;aspect-ratio:2904/1080;object-fit:cover;border:1px solid #947c56c7;box-shadow:0 2px 5px #43301212}
#chapters button[aria-current=true] img{outline:2px solid var(--teal);outline-offset:-2px}
.meta{display:flex;justify-content:space-between;align-items:baseline;gap:3px;padding:8px 1px 4px}
.name{font-size:17px}.stamp{font-size:11px}
#chapters button[aria-current=true],#chapters button[aria-current=true] .stamp{color:var(--teal);font-weight:bold}
#lines{max-height:clamp(200px,29vh,480px);overflow:auto;scrollbar-color:var(--line) transparent}
#lines button{justify-content:flex-start;gap:22px;min-height:44px;width:100%;font-size:19px;line-height:1.25;border-bottom:1px solid var(--thin);text-align:left;padding:8px 10px}
#lines button[aria-current=true]{background:#22494412;color:var(--teal);font-style:italic}
[hidden]{display:none!important}
#deck.full{position:fixed;inset:0;background:var(--paper);display:flex;flex-direction:column;justify-content:center;z-index:10;padding:10px max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
.full #frame{flex:0 1 auto;aspect-ratio:2904/1080;min-height:0;display:flex;align-items:center;justify-content:center;border:0;outline:0;padding:0;background:none;box-shadow:none}
.full .transport,.full #caption{flex-shrink:0}
.full video{height:100%;max-height:none;min-height:0}
.full .transport{padding:0 8px 3px}
#deck.noText #caption{display:none}#deck.noText .transport{margin-top:16px}
@media(min-width:950px) and (min-height:680px){
main{width:min(94%,1530px,max(900px,calc(192svh - 412px)));padding-bottom:8px}
header{height:clamp(60px,8.9vh,100px)}#caption{height:clamp(52px,7.6vh,82px)}
.transport{padding-bottom:10px}.modes button{height:43px}
}
@media(min-width:950px) and (max-height:755px){#chapters .name{font-size:15px}h1{font-size:29px}.seal{width:42px}}
@media(max-width:1160px){#chapters{--cols:5}}
@media(max-width:930px){#chapters{--cols:4}.transport{gap:7px}.timeline{gap:8px}}
@media(max-width:750px){#chapters{--cols:3}.now:before{display:none}.now{flex-direction:column;align-items:flex-end;gap:3px}#scene{font-size:19px}.eyebrow{font-size:10px}.seal{width:40px}.brand{gap:9px}}
@media(max-width:610px){
main{width:94%}header{height:80px}#chapters{--cols:2}.edition{font-size:9px}.modes{gap:14px}.modes button{font-size:10.5px;gap:4px}
#frame{padding:3px;outline:0}.transport{display:grid;grid-template-columns:1fr 1fr;gap:9px 2px;padding-bottom:12px}
#caption{height:64px}.timeline{grid-column:span 2;grid-row:1}.labels{justify-content:flex-end}
.name{font-size:16px}.meta{flex-wrap:wrap}.stamp{font-size:10px}#lines button{gap:12px}
}
@media(max-width:365px){.seal,.modes span{display:none}nav button,.labels button{width:36px}.modes{gap:12px}}
@media(max-width:610px) and (min-height:590px){
#chapters{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));overflow-y:auto;overflow-x:hidden;scroll-snap-type:none;row-gap:12px}
#chapters,#lines{max-height:max(140px,calc(100svh - 35vw - 342px))}
#browse svg{transform:rotate(90deg)}
}
@media(max-height:510px) and (orientation:landscape){
body:not(.expanded) header{height:54px}.seal{height:36px}h1{font-size:23px}.edition{margin-top:1px;font-size:8px}
video{max-height:calc(100svh - 178px)}#caption{height:42px;font-size:20px}.transport{display:flex;padding:0;gap:4px}
#toggle{width:36px;height:36px}.labels button,nav button{width:33px}.time{font-size:10px}
#deck.noText .transport{margin-top:3px}
}
</style>
<main>
<header>
  <div class="brand"><svg class="seal" viewBox="0 0 64 64" fill="none" stroke="currentColor">
    <circle cx="32" cy="32" r="30" stroke-width="1.5"/><circle cx="32" cy="32" r="27.5"/>
    <g stroke-width="1.6"><path d="M0 32h64"/><circle cx="32" cy="32" r="11"/><circle cx="14" cy="32" r="7"/><circle cx="50" cy="32" r="7"/></g>
  </svg><div><h1>True Nature</h1><div class="edition">The Living Shore · III</div></div></div>
  <div class="now"><div id="chapterNo" class="eyebrow"></div><div id="scene"></div></div>
</header>
<section id="deck" aria-label="True Nature">
  <div id="frame"><video id="film" preload="auto" playsinline poster="@poster" aria-label="True Nature music video"></video><div id="status" role="status"></div></div>
  <div id="caption"><div id="phrase" aria-live="polite" aria-atomic="true"></div></div>
  <div class="transport">
    <nav aria-label="Playback"><button id="prev"></button><button id="toggle"></button><button id="next"></button></nav>
    <div class="timeline">
      <span class="time" id="elapsed">0:00</span>
      <div id="rail"><svg id="bars" preserveAspectRatio="none" viewBox="0 0 1320 116"></svg><svg id="fill" preserveAspectRatio="none" viewBox="0 0 1320 116"></svg>
        <input id="scrub" type="range" aria-label="Seek" aria-keyshortcuts="ArrowLeft ArrowRight , ." min="0" step="0.01" value="0">
        <span id="tip" hidden></span>
      </div>
      <span class="time" id="duration"></span>
    </div>
    <div class="labels"><button id="mute"></button><button id="lyricsSwitch" aria-pressed="true"></button><button id="full"></button></div>
  </div>
</section>
<section aria-label="Jump to a moment">
  <div class="row"><div class="modes">
    <button id="showScenes" class="selected" aria-pressed="true" aria-controls="chapters">Chapters <span></span></button>
    <button id="showLines" aria-pressed="false" aria-controls="lines">Lyrics <span></span></button>
  </div>
  <nav id="browse" aria-label="Browse chapters"><button id="left"></button><button id="right"></button></nav></div>
  <div id="chapters"></div><div id="lines" hidden></div>
</section>
<noscript>Open this review in a browser with JavaScript enabled.</noscript>
</main>
`.replace('@paper',paper).replace('@poster',still(0,2904)).replace('@rocketbox',rocketbox);

function review(score) {
  'use strict';
  const {lyrics, rests, chapters, duration, wave}=score;
  const $ = id => document.getElementById(id);
  const film = $('film'), rail = $('rail'), scrub = $('scrub'), deck = $('deck');
  const gallery = $('chapters'), transcript = $('lines'), phrase = $('phrase');
  const icons = {
    play:'M7 4L21 12L7 20Z', pause:'M7 4h3v16H7zM15 4h3v16h-3z',
    prev:'M5 5v14M19 5L8 12l11 7z', next:'M19 5v14M5 5l11 7-11 7z',
    replay:'M3 3v6h6M3.5 9a9 9 0 1 1 .4 8.2',
    mute:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 5q6 7 0 14',
    unmute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0l6-6',
    lyrics:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2zM6 10h4m3 0h5M6 14h7m3 0h2',
    full:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
    exit:'M8 3v5H3m18 0h-5V3m0 18v-5h5M3 16h5v5',
    left:'M20 12H4m7-7l-7 7 7 7',right:'M4 12h16m-7-7l7 7-7 7'
  };
  const quiet = '<svg class="quiet" viewBox="0 0 144 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 10h144"/><circle cx="72" cy="10" r="8"/><circle cx="59" cy="10" r="5"/><circle cx="85" cy="10" r="5"/></svg>';
  function icon(id, key, label) {
    const button = $(id);
    button.title = label;
    button.setAttribute('aria-label', label);
    const fill = ['play','pause'].includes(key) ? 'currentColor' : 'none';
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" fill="' + fill + '"><path d="'+icons[key]+'"/></svg>';
  }
  function clock(t) {
    return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  }
  function stamp(t) {
    return clock(t)+'.'+String(Math.round(t*100)%100).padStart(2,'0');
  }
  function indexAt(list, t) {
    let lo=0, hi=list.length;
    while(lo<hi) {
      const i=(lo+hi)>>1;
      if (list[i][0] <= t + .0001) lo=i+1;
      else hi=i;
    }
    return lo-1;
  }
  // Recalculate from the actual audio position even on backwards seeks.
  let line=-2, lastLine=-2, word=-2, scene=-1, elapsed=-1;
  function draw(t, follow=true) {
    const c = Math.max(0,indexAt(chapters,t));
    if (c !== scene) {
      if (scene>=0) gallery.children[scene].removeAttribute('aria-current');
      gallery.children[c].setAttribute('aria-current','true');
      $('chapterNo').textContent = String(c+1).padStart(2,'0') + ' / ' + chapters.length;
      $('scene').textContent = chapters[c][1];
      $('next').disabled = c+1 === chapters.length;
      scene = c;
      if (follow) revealChapter();
    }
    const n = indexAt(lyrics, t);
    if (n !== lastLine) {
      if (lastLine>=0) transcript.children[lastLine].removeAttribute('aria-current');
      if (n>=0) transcript.children[n].setAttribute('aria-current','true');
      lastLine = n;
      if (follow) revealLine();
    }
    const i = t >= (rests[n+1] ?? Infinity) ? -1 : n;
    if (i !== line) {
      if (i<0) {
        phrase.innerHTML = quiet;
      } else {
        const spans=lyrics[i][2].flatMap(([,v]) => {
          const span=document.createElement('span');
          span.textContent=v.trimEnd();
          return [span,v.substring(span.textContent.length)];
        });
        phrase.replaceChildren(...spans);
      }
      line=i;
      word=-2;
    }
    if (i>=0) {
      const k=indexAt(lyrics[i][2],t);
      if (k!==word) {
        for(let j=0;j<phrase.children.length;j++)
          phrase.children[j].className='word '+(j<k?'sung':j===k?'singing':'');
        word=k;
      }
    }
    if (elapsed!==Math.floor(t)) {
      $('elapsed').textContent=clock(t);
      scrub.setAttribute('aria-valuetext',clock(t)+' of '+clock(duration));
      elapsed=Math.floor(t);
    }
    rail.style.setProperty('--p',Math.min(100, t / duration * 100) + '%');
    if (!dragging) scrub.value=t;
  }
  function seek(to) {
    const t=Math.max(0,Math.min(duration,to));
    film.currentTime=t;
    draw(t);
  }
  function playback() {
    if (!film.paused && !film.ended) return film.pause();
    if (film.ended || film.currentTime>=duration-.03) seek(0);
    film.play().catch(err => {
      if (err.name!=='AbortError') $('status').textContent='Playback unavailable in this browser.';
    });
  }
  function buttonState() {
    if(film.ended) icon('toggle','replay','Replay');
    else if(film.paused) icon('toggle','play','Play');
    else icon('toggle','pause','Pause');
  }
  function tick() {
    if (film.paused || film.ended) return;
    if (!dragging) draw(film.currentTime);
    raf=requestAnimationFrame(tick);
  }
  function sound() {
    icon('mute', film.muted?'unmute':'mute', film.muted?'Unmute':'Mute');
  }
  function textSwitch() {
    const on=!deck.classList.contains('noText');
    icon('lyricsSwitch','lyrics',on?'Hide lyrics':'Show lyrics');
    $('lyricsSwitch').setAttribute('aria-pressed',String(on));
  }
  function expanded(enable) {
    deck.classList.toggle('full',enable);
    document.body.classList.toggle('expanded',enable);
    document.body.style.overflow=enable?'hidden':'';
    icon('full',enable?'exit':'full',enable?'Exit full screen':'Full screen');
  }
  async function fullscreen() {
    if(document.fullscreenElement) await document.exitFullscreen();
    else if(deck.classList.contains('full')) expanded(false);
    else {
      // If the browser disallows fullscreen the same deck can still fill the tab.
      try { await deck.requestFullscreen(); } catch { expanded(true); }
    }
  }
  document.addEventListener('fullscreenchange',()=>expanded(!!document.fullscreenElement));
  let dragging=false, raf=0;
  function track() {
    if (!dragging) draw(film.currentTime);
  }
  film.onplay=()=>{buttonState(); cancelAnimationFrame(raf); tick();};
  film.onplaying=()=>{$('status').textContent='';};
  film.onpause=film.onended=()=>{cancelAnimationFrame(raf);track();buttonState();};
  film.onseeked=film.onloadedmetadata=()=>{track();buttonState();};
  film.onseeking=film.ontimeupdate=track;
  film.onvolumechange=sound;
  film.onerror=()=>{$('status').textContent='This browser could not open the embedded film.';};
  $('prev').onclick=()=>seek(chapters[Math.max(0,scene-(film.currentTime-chapters[scene][0]<2?1:0))][0]);
  $('next').onclick=()=>seek(chapters[Math.min(chapters.length-1,scene+1)][0]);
  film.onclick=$('toggle').onclick=playback;
  $('lyricsSwitch').onclick=()=>{deck.classList.toggle('noText');textSwitch();};
  $('mute').onclick=()=>{film.muted=!film.muted;};
  $('full').onclick=fullscreen;
  icon('prev','prev','Restart or previous chapter');
  icon('next','next','Next chapter');
  icon('left','left','Earlier chapters');
  icon('right','right','Later chapters');
  expanded(false); textSwitch(); sound(); buttonState();
  const path = wave.map((v,i) => 'M'+(i*3+1)+' '+(58-v*.48-2)+'v'+(v*.96+4)).join('');
  $('bars').innerHTML=$('fill').innerHTML='<path d="'+path+'" stroke="currentColor" stroke-width="2"/>';
  $('duration').textContent=clock(Math.round(duration));
  scrub.max=duration;
  // Show the caption immediately as the thumb travels. Decode only the
  // newest requested frame once the previous seek is finished.
  let preview=0, pending=null, resume=false;
  function flushPreview(){
    preview=0;
    if (!dragging || pending===null) return;
    if (film.seeking) { preview=requestAnimationFrame(flushPreview); return; }
    film.currentTime=pending;
    pending=null;
  }
  scrub.onpointerdown=()=>{
    dragging=true;
    resume=!film.paused;
    if(resume) film.pause();
  };
  scrub.oninput=()=>{
    if(!dragging) return seek(+scrub.value);
    pending=+scrub.value;
    draw(pending,false);
    if(!preview) preview=requestAnimationFrame(flushPreview);
  };
  const endDrag=()=>{
    if(!dragging) return;
    cancelAnimationFrame(preview); preview=0;
    const target=+scrub.value;
    pending=null; dragging=false;
    if(Math.abs(film.currentTime-target)>.002) seek(target);
    track(); revealChapter(); revealLine(); $('tip').hidden=true;
    if(resume && target<duration-.03 && film.paused) playback();
    resume=false;
  };
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',endDrag);
  window.addEventListener('blur',endDrag);
  scrub.onpointermove=e=>{
    const b=rail.getBoundingClientRect();
    const u=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));
    $('tip').textContent=dragging ? stamp(+scrub.value) : clock(u*duration);
    $('tip').style.left=100*u+'%';
    $('tip').hidden=false;
  };
  scrub.onpointerleave=()=>{$('tip').hidden=true;};
  let keyboardFocus=false;
  document.addEventListener('pointerdown',()=>{keyboardFocus=false;});
  document.addEventListener('keydown', e => {
    if(e.ctrlKey || e.altKey || e.metaKey) return;
    const k=e.key.toLowerCase();
    if(k==='tab') keyboardFocus=true;
    if(k===' ' && e.target.tagName==='BUTTON' && keyboardFocus) return;
    if (k===' ' || k==='k') playback();
    else if(k==='arrowright' || k==='arrowleft') seek(film.currentTime+(k==='arrowright'?1:-1)*(e.shiftKey?1:5));
    else if(k===',' || k==='.'){
      film.pause();
      const i=Math.floor(film.currentTime*30+.00001)+(k==='.'?1:-1);
      seek((Math.max(0,Math.min(8299,i))+.5)/30);
    }
    else if(k==='home') seek(0);
    else if(k==='end') seek(duration);
    else if(k==='m') $('mute').click();
    else if(k==='c') $('lyricsSwitch').click();
    else if(k==='f') fullscreen();
    else if(k==='escape' && !document.fullscreenElement) expanded(false);
    else return;
    e.preventDefault();
  });

  function makeItem(parent, t, label, imageSrc) {
    const button=document.createElement('button');
    const time=document.createElement('span'), title=document.createElement('span');
    time.className='stamp';
    time.textContent=imageSrc ? clock(t) : stamp(t);
    title.textContent=label;
    if (imageSrc) {
      const img=new Image();
      img.alt='';
      img.src=imageSrc;
      const meta=document.createElement('span');
      meta.className='meta';
      title.className='name';
      meta.append(title,time);
      button.append(img,meta);
    } else button.append(time,title);
    button.onclick=()=>{
      seek(t);
      if(deck.getBoundingClientRect().top < 0) deck.scrollIntoView({block:'nearest'});
    };
    parent.append(button);
  }
  chapters.forEach(([t,name,img])=>makeItem(gallery,t,name,img));
  lyrics.forEach(([t,line])=>makeItem(transcript,t,line));
  $('showScenes').firstElementChild.textContent=chapters.length;
  $('showLines').firstElementChild.textContent=lyrics.length;
  const vertical=matchMedia('(max-width:610px) and (min-height:590px)');
  function revealChapter() {
    if(gallery.hidden || scene<0) return;
    const r=gallery.children[scene].getBoundingClientRect(), b=gallery.getBoundingClientRect();
    if(vertical.matches) {
      if(r.top<b.top-.5 || r.bottom>b.bottom+.5) gallery.scrollTop+=r.top-b.top-3;
    } else if(r.left<b.left-.5 || r.right>b.right+.5) gallery.scrollLeft+=r.left-b.left;
  }
  function revealLine() {
    if (transcript.hidden) return;
    const row=transcript.children[Math.max(0,lastLine)];
    const r=row.getBoundingClientRect(), b=transcript.getBoundingClientRect();
    if(r.top<b.top || r.bottom>b.bottom) transcript.scrollTop+=r.top-b.top-45;
  }
  function page(dir) {
    const movement=vertical.matches ? {top:dir*(gallery.clientHeight-50)} : {left:dir*(gallery.clientWidth+16)};
    gallery.scrollBy({...movement,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  function limits() {
    const offset=vertical.matches ? gallery.scrollTop : gallery.scrollLeft;
    const max=vertical.matches ? gallery.scrollHeight-gallery.clientHeight : gallery.scrollWidth-gallery.clientWidth;
    $('left').disabled=offset<2;
    $('right').disabled=offset>=max-2;
  }
  $('left').onclick=()=>page(-1);
  $('right').onclick=()=>page(1);
  gallery.onscroll=limits;
  window.addEventListener('resize',()=>{revealChapter();limits();});
  function mode(lines) {
    gallery.hidden=$('browse').hidden=lines;
    transcript.hidden=!lines;
    for(const [id,on] of [['showScenes',!lines],['showLines',lines]]){
      $(id).setAttribute('aria-pressed',String(on));
      $(id).classList.toggle('selected',on);
    }
    if(lines) revealLine();
    else {revealChapter();limits();}
  }
  $('showLines').onclick=()=>mode(true);
  $('showScenes').onclick=()=>mode(false);
  draw(0); limits();

  // Decode the single embedded movie a chunk at a time, without copying the
  // complete data URL into a media attribute or relying on browser URL limits.
  // Blob URLs support random seeks locally and no web server is required.
  const source=$('media'), chunks=[];
  let carry='', skip=score.prefixSize;
  try {
    while(source.firstChild) {
      const text=source.firstChild;
      for(let start=skip;start<text.length;start+=1048576) {
        const s=carry+text.substringData(start,1048576), n=s.length-s.length%4;
        const payload=s.substring(0,n);
        const part=Uint8Array.fromBase64 ? Uint8Array.fromBase64(payload) : legacyDecode(payload);
        chunks.push(new Blob([part]));
        carry=s.substring(n);
      }
      skip=Math.max(0,skip-text.length);
      text.remove();
    }
    if(carry.length) throw Error('Incomplete film');
    source.remove();
    film.src=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}));
    chunks.length=0;
  } catch(err) {
    $('status').textContent='The embedded film could not be loaded.';
    console.error(err);
  }
  function legacyDecode(data) {
    const raw=atob(data), result=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++) result[i]=raw.charCodeAt(i);
    return result;
  }
}

const fd = fs.openSync(output,'w');
const input = fs.openSync(movie,'r');
try {
  fs.writeFileSync(fd,sheet+'<script type="application/octet-stream" id="media">'+mediaPrefix);
  const buf = Buffer.alloc(3*256*1024);
  let n;
  while((n = fs.readSync(input,buf,0,buf.length,null)))
    fs.writeFileSync(fd,buf.subarray(0,n).toString('base64'));
  const data=JSON.stringify(score).replaceAll('<','\\u003c');
  fs.writeFileSync(fd,'</script>\n<script>('+review+')('+data+');</script></html>\n');
} finally {
  fs.closeSync(input);
  fs.closeSync(fd);
}
console.log('Built '+output+' ('+(fs.statSync(output).size/1048576).toFixed(1)+' MiB).');
