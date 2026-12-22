// Smoke-test real MP3 playback and real-time drawing in Chrome without installing packages.
// Serve the homepage on loopback only. Nothing is added to the deployed page.
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {readFileSync,mkdtempSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {tmpdir} from 'node:os';
import {join,extname} from 'node:path';
import {once} from 'node:events';

async function exercise(full,settle,slow) {
  if (document.readyState==='loading')
    await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  const el=s=>document.querySelector(s);
  const audio=el('#site-song'), play=el('.nature-play'), slider=el('.nature-track input');
  const frame=el('.coast-frame'), picture=el('.coast-print'), toggle=el('.nature-video-toggle');
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const until=async (fn,label)=>{
    for(let i=0;i<300;i++){if(fn())return; await wait(50);}
    throw Error([label,audio?.currentTime,audio?.readyState,el('.nature-error')?.textContent].join(' '));
  };
  if (!audio || !play || !slider || !picture || !toggle || !frame) throw Error('Incomplete feature');
  if (toggle.getAttribute('aria-pressed')!=='true') throw Error('Unexpected video preference');
  const hosted=url=>new URL(url,location.href).pathname.startsWith('/music-video/');
  if (![picture.src,audio.dataset.stream,audio.dataset.src].every(hosted)) throw Error('Wrong asset path');
  const rect=frame.getBoundingClientRect(), container=el('#homepage-feature').getBoundingClientRect();
  if (Math.abs(rect.left-container.left)>.2 || Math.abs(rect.right-container.right)>.2 ||
      Math.abs(rect.height-rect.width*1080/2904)>.2) throw Error('Unexpected crop or aspect ratio');
  function click(){
    const box=play.getBoundingClientRect(), hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    if (!hit || !play.contains(hit)) throw Error('Playback target covered');
    hit.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  }
  function jump(t) {
    slider.value=t;
    for(const type of ['input','change'])slider.dispatchEvent(new Event(type,{bubbles:true}));
  }
  function noFilm() {
    const old=performance.getEntriesByType('resource').filter(row=>hosted(row.name)&&
      /\/(?:film|frames|stills)\/|\.(?:m3u8|m4s|mp4)(?:\?|$)/.test(row.name));
    if (el('video') || old.length || el('.coast-veil')) throw Error('Retired video path active');
  }
  const original=CanvasRenderingContext2D.prototype.clearRect;
  const counts={}; let firstAudio, firstMotion, previous, maxGap=0, lastTime=-1, waits=0;
  CanvasRenderingContext2D.prototype.clearRect=function(...args){
    const name=this.canvas.className;
    counts[name]=(counts[name]||0)+1;
    if (name==='coast-sea' && audio.currentTime>0) {
      const now=performance.now();
      firstMotion??=now-start;
      if (previous!=null) maxGap=Math.max(maxGap,now-previous);
      previous=now;
      lastTime=audio.currentTime;
    }
    return original.apply(this,args);
  };
  play.scrollIntoView({block:'center'});
  if (settle) await wait(settle);
  const start=performance.now();
  audio.addEventListener('playing',()=>{firstAudio??=performance.now()-start});
  audio.addEventListener('waiting',()=>{if(firstAudio!=null && !audio.seeking) waits++});
  click();
  await until(()=>audio.currentTime>0 && firstMotion!=null,'Start audio and water');
  await until(()=>picture.parentElement.classList.contains('printed'),'Full print');
  const printAt=Math.round(performance.now()-start);
  if (picture.naturalWidth!==2904 || picture.naturalHeight!==1080) throw Error('Low resolution');
  if (full) {
    while(!audio.ended && performance.now()-start<300000) await wait(200);
    if (!audio.ended || audio.currentTime<276.5) throw Error('Early end');
  } else {
    await until(()=>audio.currentTime>2.5 && counts['coast-sky']>10 && counts['coast-falls']>10,'Moving layers');
    if (slow) {
      while (audio.currentTime<24 && performance.now()-start<40000) await wait(100);
      if (audio.currentTime<24) throw Error('Stalled before 24s');
    }
  }
  noFilm();
  if (waits || Math.abs(firstMotion-firstAudio)>500 || Math.abs(audio.currentTime-lastTime)>.35)
    throw Error('Interruption '+JSON.stringify({firstAudio,firstMotion,lastTime,waits,maxGap}));
  const result={width:innerWidth,firstAudio:Math.round(firstAudio),firstMotion:Math.round(firstMotion),
    printAt,seconds:audio.currentTime,paints:{...counts},maxGap:Math.round(maxGap),waits};
  if (slow) return result;
  const before=audio.currentTime;
  toggle.click();
  await until(()=>audio.currentTime>before+.3 && !el('.coast-motion'),'Release layers');
  if (toggle.getAttribute('aria-pressed')!=='false' || !picture.parentElement.classList.contains('printed'))
    throw Error('Lost picture when disabled');
  toggle.click();
  const sync=()=>!audio.seeking && Math.abs(lastTime-audio.currentTime)<.15 &&
    frame.querySelectorAll('canvas').length===3;
  await until(sync,'Resume at current song position');
  click();
  await until(()=>audio.paused && sync(),'Pause');
  const paused=counts['coast-sea'];
  await wait(250);
  if (counts['coast-sea']>paused+1) throw Error('Drawing while paused');
  el('.nature-cc').click();
  for (const [time,text] of [[21,'Salt on the wooden rail'],[26,'Rain in the cane'],[117.8,'Watching shadows pass']]) {
    jump(time);
    await until(()=>Math.abs(audio.currentTime-time)<.1 && sync() &&
      el('.nature-lyric').textContent===text,'Caption and water at '+time);
  }
  el('.nature-cc').click();
  click();
  jump(26);await wait(30);jump(269);
  await until(()=>audio.currentTime>269.6 && sync() && !audio.paused,'Seek to final phrase');
  click();
  await until(()=>audio.paused,'Second pause');
  for (const link of document.querySelectorAll('a[data-level]')) {
    link.click();
    await until(()=>!el('#view-practice').hidden&&el('#view-practice [data-pick-shape]'),'Open '+link.dataset.level);
    location.hash='stage-path';
    await until(()=>!el('#view-journey').hidden,'Return to levels');
  }
  if (audio!==el('#site-song') || document.querySelectorAll('audio#site-song').length!==1) throw Error('Player replaced');
  noFilm();
  return result;
}

const slow=process.argv.includes('--slow');
const full=slow && process.argv.includes('--full');
const settle=slow && process.argv.includes('--delayed')?3000:0;

// Hold headers for one round trip, then share about 62,500 bytes/s across
// all current sockets. Never count cancelled image requests as active.
function metered(){
  const active=new Set();
  let previous=performance.now();
  const tick=setInterval(()=>{
    const now=performance.now();
    const budget=(now-previous)*62.5;
    previous=now;
    if(!active.size)return;
    const share=Math.floor(budget/active.size);
    for(const job of active){
      if(job.res.destroyed){active.delete(job);continue;}
      const end=Math.min(job.at+share,job.bytes.length);
      job.res.write(job.bytes.subarray(job.at,end));
      job.at=end;
      if(end===job.bytes.length){job.res.end();active.delete(job);}
    }
  },40);
  return {
    send(res,bytes){
      const job={res,bytes,at:0};
      const delay=setTimeout(()=>{if(!res.destroyed)active.add(job);},350);
      res.once('close',()=>{clearTimeout(delay);active.delete(job);});
    },
    stop(){clearInterval(tick);}
  };
}

const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.avif':'image/avif',
  '.svg':'image/svg+xml','.mp3':'audio/mpeg','.m4a':'audio/mp4','.webmanifest':'application/manifest+json'};
async function check(width){
  const profile=mkdtempSync(join(tmpdir(),'poi-chrome-'));
  let finish,fail,timer,chrome;
  const result=new Promise((resolve,reject)=>{finish=resolve;fail=reject});
  const pipe=slow?metered():null;
  const server=createServer((req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/report'){
      const data=new URL(req.url,'http://localhost').searchParams;
      res.end('OK');
      if(data.has('error')) fail(Error(data.get('error')));
      else finish(data.get('result'));
      return;
    }
    const file=path==='/'?'index.html':path.slice(1);
    if(!/^(?:music-video\/(?:player\.js$|stream\/|assets\/)|assets\/|src\/|index\.html$|styles\.css$|icon\.svg$|manifest\.webmanifest$)/.test(file) ||
       !/^[a-z0-9._/-]+$/i.test(file)||file.includes('..'))return res.writeHead(404).end();
    let bytes;
    try{bytes=readFileSync(new URL('../'+file,import.meta.url))}catch{return res.writeHead(404).end()}
    if(file==='index.html') bytes=Buffer.from(bytes.toString().replace('</body>',()=>`<script>
      (${exercise.toString()})(${full},${settle},${slow}).then(
        result=>fetch('/report?result='+encodeURIComponent(JSON.stringify(result))),
        error=>fetch('/report?error='+encodeURIComponent(error.message+' '+error.stack))
      );</script></body>`));
    res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if(range){
      const a=+range[1],b=Math.min(bytes.length-1,+range[2]||bytes.length-1);
      res.statusCode=206;
      res.setHeader('Content-Range','bytes '+a+'-'+b+'/'+bytes.length);
      bytes=bytes.subarray(a,b+1);
    }
    res.setHeader('Accept-Ranges','bytes');
    res.setHeader('Content-Length',bytes.length);
    if(pipe)pipe.send(res,bytes);
    else res.end(bytes);
  });
  try {
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const url='http://127.0.0.1:'+server.address().port+'/';
    chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless','--no-sandbox','--disable-dev-shm-usage',
      '--user-data-dir='+profile,'--no-first-run','--autoplay-policy=no-user-gesture-required',
      '--window-size='+width+','+(width===1280?606:900),url],{stdio:'ignore'});
    chrome.on('error',fail);
    chrome.on('exit',code=>fail(Error('Chrome exited '+code)));
    timer=setTimeout(()=>fail(Error('Playback timed out')),full?325000:60000);
    console.log('Chrome playback',await result);
  } finally {
    pipe?.stop();
    clearTimeout(timer);
    server.close();server.closeAllConnections();
    if(chrome?.pid && chrome.exitCode===null){const done=once(chrome,'exit');chrome.kill();await done}
    // Chrome helpers may finish writing the profile after the parent exits.
    // Re-list it on each attempt so newly written files are also removed.
    for (let attempt=1; ; attempt++) {
      await delay(attempt * 200);
      try { await rm(profile,{recursive:true,force:true});break; }
      catch (e) {
        if (!['ENOTEMPTY','EBUSY','EPERM'].includes(e.code) || attempt===8) throw e;
      }
    }
  }
}
for(const width of slow?[1280]:[390,1280])await check(width);
