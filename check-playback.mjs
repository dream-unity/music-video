// Smoke-test real MP3 and H.264 decoding in Chrome without installing packages.
// Serve the homepage on loopback only. Nothing is added to the deployed page.
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {readFileSync,mkdtempSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {tmpdir} from 'node:os';
import {join,extname} from 'node:path';
import {once} from 'node:events';

async function exercise() {
  if (document.readyState === 'loading') {
    await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
  }
  const el=s=>document.querySelector(s);
  const audio=el('#site-song'), play=el('.nature-play'), slider=el('.nature-track input');
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const until=async (fn,label)=>{
    for(let i=0;i<220;i++){ if(fn())return; await wait(50); }
    const v=el('video');
    throw Error([label,audio?.currentTime,audio?.readyState,v?.currentTime,v?.readyState,
      v?.error?.message,el('.nature-error')?.textContent].join(' '));
  };
  const click=()=>{
    const r=play.getBoundingClientRect();
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    if (!hit || !play.contains(hit)) throw Error('Playback target covered');
    hit.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  };
  play.scrollIntoView({block:'center'});
  if (!audio || !play || !slider || !el('.coast-print')) throw Error('Incomplete homepage feature');
  const hosted = url => new URL(url,location.href).pathname.startsWith('/music-video/');
  if (![el('.coast-print').src,audio.dataset.stream,audio.dataset.src].every(hosted)) throw Error('Wrong asset path');
  const picture=el('.coast-print');
  await until(()=>picture.complete && picture.parentElement.classList.contains('printed'),'Decode print');
  if(picture.naturalWidth!==2904 || picture.naturalHeight!==1080) throw Error('Low-resolution print');
  const frame=el('.coast-frame');
  const rect=frame.getBoundingClientRect();
  const available=el('#homepage-feature').getBoundingClientRect();
  if(Math.abs(rect.left-available.left)>.1 || Math.abs(rect.right-available.right)>.1 ||
    Math.abs(rect.height-rect.width*1080/2904)>.1) throw Error('Unexpected edge or aspect on the coast');
  const toggle=el('.nature-video-toggle');
  if (!toggle || toggle.getAttribute('aria-pressed')!=='true' || el('.nature-detail'))
    throw Error('Automatic video or camera control unavailable');
  // Let a preloaded first group settle before clicking. A B-frame lead
  // must never start a loop of repeated opener requests.
  await wait(400);
  const start=performance.now();
  let overlay=false;
  const watchOpening=()=>{
    if(audio.currentTime>1)return;
    overlay ||= frame.classList.contains('rippling') ||
      getComputedStyle(frame,'::before').content!=='none' ||
      getComputedStyle(el('.coast-paper'),'::after').content!=='none' ||
      getComputedStyle(el('.coast-veil')).display!=='none';
    requestAnimationFrame(watchOpening);
  };
  click();
  watchOpening();
  await until(()=>audio.currentTime>0,'Start audio');
  const firstAudio=Math.round(performance.now()-start);
  const sync=()=>v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-audio.currentTime)<.5;
  await until(()=>el('video')?.currentTime>0,'First moving frame');
  const v=el('video'),firstMotion=Math.round(performance.now()-start);
  await until(()=>audio.currentTime>3&&sync()&&!v.paused,'First boundary');
  if(overlay) throw Error('Extra light or birds on the opening print');
  const checkFrame=()=>{
    if (v.videoHeight!==1080 || v.videoWidth<1920) throw Error('Unexpected video resolution');
    if (Math.abs(v.getBoundingClientRect().width-rect.width)>.1 ||
        !frame.classList.contains('filming')) throw Error('Missing film or changed framing');
  };
  checkFrame();
  const openers=performance.getEntriesByType('resource').filter(e=>/\/00\.m4s(?:\?|$)/.test(e.name));
  if (openers.length!==1) throw Error('Expected one opening transfer, saw '+openers.length);
  const cursor=audio.currentTime;
  toggle.click();
  await until(()=>audio.currentTime>cursor+.3 && v.paused && !v.getAttribute('src'),'Release decoder');
  if (frame.classList.contains('filming') || el('.coast-cue') || el('.coast-water') ||
      toggle.getAttribute('aria-pressed')!=='false' || !picture.parentElement.classList.contains('printed'))
    throw Error('Video off must leave the full cover visible');
  toggle.click();
  await until(()=>!v.paused && sync() && frame.classList.contains('filming'),'Resume at song time');
  if (audio.paused || audio.currentTime<=cursor || toggle.getAttribute('aria-pressed')!=='true')
    throw Error('Video switch reset audio');
  checkFrame();
  const jump=t=>{
    slider.value=t;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
    slider.dispatchEvent(new Event('change',{bubbles:true}));
  };
  jump(22.8);
  await until(()=>audio.currentTime>24.5&&sync()&&!v.paused,'Old handoff point');
  click();
  await until(()=>audio.paused&&v.paused,'Pause');
  el('.nature-cc').click();
  for (const [time,text] of [[21,'Salt on the wooden rail'],[26,'Rain in the cane']]) {
    jump(time);
    await until(()=>Math.abs(audio.currentTime-time)<.1 && sync() &&
      el('.nature-lyric').textContent===text && frame.classList.contains('filming'),'Caption and video at '+time);
    checkFrame();
  }
  el('.nature-cc').click();
  jump(276.6);
  await until(()=>audio.currentTime>276.5 && v.currentTime>276.4 && sync(),'Final paused frame');
  jump(114);
  await until(()=>Math.abs(audio.currentTime-114)<.1&&sync(),'Paused seek');
  click();
  await until(()=>audio.currentTime>114.6&&sync()&&!v.paused,'Resume');
  jump(26);
  await wait(30);
  jump(269);
  await until(()=>audio.currentTime>269.6&&sync()&&!v.paused,'Scrub through film');
  if(el('video')!==v||document.querySelectorAll('video').length!==1)throw Error('Decoder replaced');
  if (!performance.getEntriesByType('resource').some(e=>hosted(e.name) && /\.m4s$/.test(e.name))) throw Error('Missing video segments');
  const quality=v.getVideoPlaybackQuality();
  click();
  await until(()=>audio.paused&&v.paused,'Second pause');
  for (const link of document.querySelectorAll('a[data-level]')) {
    link.click();
    await until(()=>!el('#view-practice').hidden&&el('#view-practice [data-pick-shape]'),'Open '+link.dataset.level);
    location.hash='stage-path';
    await until(()=>!el('#view-journey').hidden,'Return to levels');
  }
  if (audio!==el('#site-song') || document.querySelectorAll('audio#site-song').length!==1) throw Error('Player replaced');
  return {width:innerWidth,firstAudio,firstMotion,frames:quality.totalVideoFrames,dropped:quality.droppedVideoFrames};
}

// Optional cold-start regression for the 0:23 tablet failure. One shared
// downstream budget for the complete document, artwork, audio and movie.
// Use the real decoder, without a browser extension or requests off the host.
const slow=process.argv.includes('--slow');
const full=slow && process.argv.includes('--full');
const settle=slow && process.argv.includes('--delayed') ? 3000 : 0;
async function weakConnection(full,settle){
  if(document.readyState==='loading') await new Promise(resolve=>
    document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  const q=selector=>document.querySelector(selector);
  const audio=q('#site-song'), button=q('.nature-play'), frame=q('.coast-frame');
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  if(settle) await wait(settle);
  const began=performance.now();
  let firstAudio,firstMotion,stalls=0,drift=[],decoded=0;
  let lastClock=-1,stillSince=0,longestFreeze=0;
  audio.addEventListener('playing',()=>{firstAudio??=performance.now()-began;});
  const waits=[];
  audio.addEventListener('waiting',()=>{
    if(firstAudio==null)return;
    stalls++;
    const ranges=audio.buffered;
    waits.push({at:audio.currentTime,through:ranges.length?ranges.end(ranges.length-1):0,
      seeking:audio.seeking,state:audio.readyState});
  });
  button.dispatchEvent(new Event('pointerdown',{bubbles:true}));
  button.click();
  while(full ? !audio.ended : audio.currentTime<24){
    await wait(100);
    const now=performance.now()-began;
    const video=q('video');
    if(audio.currentTime<=1 && (frame.classList.contains('rippling') || frame.dataset.phase ||
        getComputedStyle(q('.coast-veil')).display!=='none'))
      throw Error('Unexpected recovery effect during the opening');
    const visible=frame.classList.contains('filming') && video?.readyState>=2;
    if(visible && !video.paused) firstMotion??=now;
    if(now>6000 && (!firstAudio || !firstMotion)) throw Error('Cold start: '+[firstAudio,firstMotion]);
    if(now>(full?290000:35000) || audio.error || video?.error) throw Error('Playback interrupted at '+audio.currentTime);
    if(audio.ended)break;
    if(audio.currentTime>1) {
      if(visible && (video.videoHeight!==1080 || video.videoWidth<1920)) throw Error('HD lost at '+audio.currentTime);
      const moving=visible && !video.paused && video.currentTime>lastClock;
      if(moving) stillSince=0;
      else if(!stillSince) stillSince=now;
      else longestFreeze=Math.max(longestFreeze,now-stillSince);
      lastClock=video?.currentTime??-1;
      drift.push(visible ? Math.abs(video.currentTime-audio.currentTime) : Infinity);
    }
    if(audio.currentTime>=23 && !decoded) {
      if(!visible || video.paused || video.videoHeight!==1080 || video.videoWidth<1920) throw Error('No HD motion at 0:23 '+JSON.stringify({
        firstAudio,firstMotion,waits,audio:audio.currentTime,video:video?.currentTime,
        ready:video?.readyState,paused:video?.paused,stream:frame.dataset.stream,
        ranges:Array.from({length:video?.buffered.length||0},(_,i)=>[video.buffered.start(i),video.buffered.end(i)])
      }));
      decoded=video.getVideoPlaybackQuality().totalVideoFrames;
    }
  }
  if(full){
    if(!audio.ended || audio.currentTime<276.5)throw Error('Early end at '+audio.currentTime);
  }else button.click();
  const p95=drift.sort((a,b)=>a-b)[Math.floor(.95*drift.length)];
  const report={kbps:500,latencyMs:350,audioMs:Math.round(firstAudio),videoMs:Math.round(firstMotion),
    settle,seconds:audio.currentTime,freezeMs:Math.round(longestFreeze),decodedAt23:decoded,stalls,waits,p95DriftMs:Math.round(1000*p95)};
  if(stalls || longestFreeze>350 || decoded<280 || p95>.15 || Math.abs(firstMotion-firstAudio)>500)
    throw Error(JSON.stringify(report));
  return report;
}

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
  '.svg':'image/svg+xml','.mp3':'audio/mpeg','.m3u8':'application/vnd.apple.mpegurl','.m4s':'video/iso.segment','.mp4':'video/mp4','.webmanifest':'application/manifest+json'};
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
      (${(slow?weakConnection:exercise).toString()})(${full},${settle}).then(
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
