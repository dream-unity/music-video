'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { source, mount } = require('./player-source.cjs');
const root = path.join(__dirname, '..');

function songPage({ hash, supportsObserver, referrer = '' }) {
  const html = source;
  const template = html.match(/<template id="site-song-source">([\s\S]*?)<\/template>/);
  assert.match(template[1], /<audio\b[^>]+data-src="music-video\/assets\/true-nature\.mp3"/);
  assert.doesNotMatch(html.replace(template[0], ''), /<audio\b[^>]+data-src="music-video\/assets\/true-nature\.mp3"/);

  assert.doesNotMatch(template[1], /<audio[^>]+\ssrc=/);
  assert.match(template[1], /<button [^>]*aria-label="Play True Nature"/);
  assert.match(template[1], /type="range" aria-label="Seek in True Nature"/);
  const panel = new EventTarget(), page = new EventTarget();
  panel.removeAttribute = () => {};
  panel.querySelector = () => null;
  assert.doesNotMatch(html, /suno\.com|<audio[^>]+autoplay/);
  const content = { querySelector: () => ({}) };
  let mounts = 0, onVisibility;
  const slot = {
    content, isConnected:true, parentElement:panel,
    replaceWith(fragment) { assert.equal(fragment, content); this.isConnected = false; mounts++; }
  };
  class Observer {
    constructor(callback) { onVisibility = callback; }
    observe(target) { assert.equal(target, panel); }
    disconnect() {}
  }
  if (supportsObserver) page.IntersectionObserver = Observer;
  const loader = mount('Song');
  require('node:vm').runInNewContext(loader, {
    document:{referrer,getElementById:() => slot}, window:page, location:{hash}, IntersectionObserver:page.IntersectionObserver
  });
  return {
    panel, page,
    get mounts() { return mounts; },
    visibility(isIntersecting, bottom) {
      assert.equal(typeof onVisibility, 'function', 'observe visibility before waiting for the page load event');
      onVisibility([{isIntersecting, boundingClientRect:{bottom}}]);
    }
  };
}

test('opening the homepage from an Android app still mounts the browser player', () => {
  const song = songPage({hash:'', supportsObserver:true, referrer:'android-app://com.example.reader/'});
  assert.equal(song.mounts,1);
});

test('a shape deep link loads the song on first visibility without a hash change', () => {
  const song = songPage({hash:'#practice/icosahedron/wave', supportsObserver:true});
  song.visibility(false, 1400);
  assert.equal(song.mounts, 0, 'an offscreen player may wait');
  song.visibility(true, 350);
  assert.equal(song.mounts, 1, 'a visible player needs no prior scroll or interaction');
  song.visibility(false, -150);
  song.visibility(true, 350);
  song.page.dispatchEvent(new Event('hashchange'));
  song.panel.dispatchEvent(new Event('focusin'));
  assert.equal(song.mounts, 1, 'the same player survives further viewport and navigation events');
});

test('the song is available on a shape deep link without IntersectionObserver', () => {
  const song = songPage({hash:'#practice/icosahedron/wave', supportsObserver:false});
  assert.equal(song.mounts, 1);
});

test('the homepage mounts the player before any tap or visibility event', () => {
  const song = songPage({hash:'', supportsObserver:true});
  assert.equal(song.mounts, 1);
  const html = source;
  assert.match(html, /data-stream="music-video\/assets\/true-nature-stream\.mp3" preload="metadata"/);
  assert.ok(fs.statSync(path.join(root, 'assets/true-nature-stream.mp3')).size <
            fs.statSync(path.join(root, 'assets/true-nature.mp3')).size);
});

test('both final posters resolve to 2904 by 1080 and stay within the transfer budget', () => {
  const html = source;
  const initial = html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, '');
  assert.doesNotMatch(initial, /<link rel="stylesheet"/);
  const print = initial.match(/\.coast-print\s*\{([^}]+)\}/)[1];
  assert.doesNotMatch(print, /background|url\(/);
  assert.match(print, /opacity:\s*0\s*;/);
  assert.match(initial, /\.coast-scene\s*\{[^}]*aspect-ratio:/);
  const thumb = fs.readFileSync(path.join(root, 'assets/coast-preview.webp'));
  assert.ok(thumb.length < 10000);
  for (const [width, limit] of [['2904-light', 330000], ['2904', 620000]]) {
    const asset = 'assets/coast-' + width + '.webp';
    const data = fs.readFileSync(path.join(root, asset));
    const url = 'music-video/' + asset + '?v=' + createHash('sha256').update(data).digest('hex').slice(0, 12);
    assert.ok(data.length < limit);
    const vp8=data.indexOf('VP8 ');
    assert.ok(vp8>0,'expected lossy WebP');
    assert.equal(data.readUInt16LE(vp8+14)&16383,2904);
    assert.equal(data.readUInt16LE(vp8+16)&16383,1080);
    assert.ok(html.includes('src="' + url + '"'));
  }
});

test('both AVIF covers keep every line at the reduced transfer budget', () => {
  for (const [name, limit] of [['hd', 310000], ['economy', 95000]]) {
    const asset = 'assets/coast-' + name + '.avif';
    const data = fs.readFileSync(path.join(root, asset));
    const digest = createHash('sha256').update(data).digest('hex').slice(0, 12);
    assert.ok(source.includes('src="music-video/' + asset + '?v=' + digest + '"'));
    assert.ok(data.length < limit);
    assert.equal(data.toString('ascii',4,12),'ftypavif');
    const size = data.indexOf('ispe');
    assert.ok(size > 0);
    assert.deepEqual([data.readUInt32BE(size+8), data.readUInt32BE(size+12)],[2904,1080]);
  }
});

function printPage({connection, hint, resources = [], practice = false, onLine = true, avif = true} = {}) {
  const markup = source.match(/<template id="coast-images">([\s\S]*?)<\/template>/)[1];
  const children = [...markup.matchAll(/ src="([^"]+)"/g)].map(([,src]) =>
    Object.assign(new EventTarget(), {src, style:{}, loading:'lazy',
      getAttribute(k){return this[k];},removeAttribute(k){delete this[k];},
      before(node){node.parentElement = this.parentElement;}
    }));
  let image, now=0, serial=0;
  const printed = new Set(), timers = new Map();
  const frame = Object.assign(new EventTarget(), {dataset:{},classList:{contains:()=>false}});
  const feature = Object.assign(new EventTarget(), {id:'site-song',paused:true});
  const format = {remove(){this.parentElement=null;}};
  const slot = {content:{children}, closest:s=>s==='.coast-frame'?frame:feature,
    replaceWith(source, img){
      image=img || source;
      image.parentElement={classList:printed};
      if (img) image.before(source);
      Object.defineProperty(image,'currentSrc',{get:()=>avif && format.parentElement ? format.srcset : image.src});
    }
  };
  const preloaded = hint && {getAttribute:()=>children.find(img=>img.src.includes(hint)).src};
  const document = {documentElement:{classList:{contains:()=>practice}},
    createElement:()=>format, getElementById:id=>({
      'coast-images':slot, 'hero-image':preloaded, 'site-song':feature
    })[id]};
  const performance = {now:()=>now,getEntriesByType:()=>resources};
  const window = Object.assign(new EventTarget(), {navigator:{connection,onLine},performance});
  const probes=[];
  class Image { constructor(){this.naturalHeight=1080;probes.push(this);} }
  require('node:vm').runInNewContext(mount('Print'),{document,window,performance,Image,
    setTimeout(fn,ms){timers.set(++serial,{fn,at:now+ms});return serial;},
    clearTimeout(id){timers.delete(id);}
  });
  return {image,format,feature,frame,window,timers,probes,printed:()=>printed.has('printed'),
    video(state) {
      frame.dataset.video=state;
      frame.dispatchEvent(new Event('naturevideochange'));
    },
    tick(ms) {
      const end=now+ms;
      for (const [id,{fn,at}] of timers) {
        if (at>end) continue;
        timers.delete(id);
        now=at;
        fn();
      }
      now=end;
    }
  };
}

test('the cover prioritizes its exact preload and falls back to WebP', () => {
  for (const hint of ['hd.avif','economy.avif']) {
    const {image,format} = printPage({hint,connection:{saveData:hint==='hd.avif'}});
    assert.equal(format.type, 'image/avif');
    assert.ok(format.srcset.includes(hint));
    assert.equal(image.loading,'eager');
    assert.equal(image.fetchPriority,'high');
    assert.equal(image.style.opacity,undefined);
    image.dispatchEvent(new Event('error'));
    assert.equal(format.parentElement,null);
    assert.match(image.currentSrc,hint==='hd.avif'?/2904\.webp/:/2904-light\.webp/);
    image.dispatchEvent(new Event('load'));
    assert.equal(image.style.opacity,'1');
  }
  assert.equal(printPage({practice:true}).image.loading,'lazy');
  const offline = printPage({onLine:false});
  assert.match(offline.image.currentSrc,/2904-light\.webp/);
  assert.equal(offline.format.parentElement,undefined,'no network probe before an installed print');
});

test('the compact print covers metered, slow, high-latency and measured slow links',()=>{
  const transfer={name:'https://example.org/music-video/player.js?v=test',
    transferSize:40000,responseStart:10,responseEnd:820};
  for (const connection of [{saveData:true},{effectiveType:'slow-2g'},{effectiveType:'3g'},
      {downlink:.5},{rtt:450}]) {
    assert.match(printPage({connection}).format.srcset,/economy\.avif/);
  }
  assert.match(printPage({resources:[transfer]}).format.srcset,/economy\.avif/);
  assert.match(printPage({resources:[{...transfer,transferSize:0}]}).format.srcset,/hd\.avif/);
});

test('the preview stays mounted until a supported image successfully decodes',async()=>{
  const {image,printed,window}=printPage({connection:{saveData:true}});
  image.decode=()=>Promise.reject(new Error('corrupt'));
  image.dispatchEvent(new Event('load'));
  await new Promise(setImmediate);
  assert.equal(printed(),false);
  assert.match(image.currentSrc,/2904-light\.webp/);
  image.dispatchEvent(new Event('error'));
  assert.match(image.src,/2904-light\.webp/,'a failed economy cover never downloads the larger one');
  window.dispatchEvent(new Event('online'));
  assert.match(image.currentSrc,/economy\.avif/);
  let finish;
  image.decode=()=>new Promise(resolve=>{finish=resolve;});
  image.dispatchEvent(new Event('load'));
  assert.equal(printed(),false);
  finish();
  await new Promise(setImmediate);
  assert.equal(printed(),true);
  assert.equal(image.style.opacity,'1');
});

test('an early Play never strands a blurry preview behind a late or stalled film',()=>{
  for (const connection of [undefined,{downlink:.5},{saveData:true}]) {
    const {image,feature,printed,video,timers}=printPage({connection});
    const src=image.currentSrc;
    image.naturalWidth=2904; // A header alone is not a printable frame.
    image.complete=false;
    feature.dispatchEvent(new Event('play'));
    assert.equal(image.currentSrc,src);
    assert.equal(printed(),false);
    assert.equal(image.fetchPriority,connection?'low':'high');
    video('off');
    assert.equal(image.fetchPriority,'high');
    assert.equal(image.currentSrc,src);
    image.complete=true;
    image.dispatchEvent(new Event('load'));
    assert.equal(printed(),true);
    assert.equal(timers.size,0);
    video('on');
    feature.dispatchEvent(new Event('play'));
    assert.equal(image.currentSrc,src);
  }
});

test('only a new weak-link transfer can briefly yield to cold audio, even with no film',()=>{
  for (const event of ['playing','pause','off','timeout']) {
    const {image,feature,video,tick,printed}=printPage({connection:{downlink:.5}});
    feature.dispatchEvent(new Event('play'));
    assert.equal(image.src,undefined);
    image.dispatchEvent(new Event('error'));
    image.dispatchEvent(new Event('load'));
    assert.equal(printed(),false);
    if(event==='off') video('off');
    else if(event==='timeout') tick(1800);
    else feature.dispatchEvent(new Event(event));
    assert.match(image.currentSrc,/economy\.avif/);
    feature.dispatchEvent(new Event('play'));
    assert.match(image.currentSrc,/economy\.avif/,'only yield once');
    image.dispatchEvent(new Event('load'));
    assert.equal(printed(),true);
  }
  for (const state of ['off','buffered','late']) {
    const {image,feature,video,tick}=printPage({connection:{downlink:.5}});
    if(state==='off') video('off');
    if(state==='buffered') feature.readyState=2;
    if(state==='late') tick(400);
    feature.dispatchEvent(new Event('play'));
    assert.match(image.currentSrc,/economy\.avif/);
  }
});

test('strong Wi-Fi refines an idle AVIF after a slow script, only once and after decode',async()=>{
  const transfer={name:'https://example.org/music-video/player.js',
    transferSize:40000,responseStart:10,responseEnd:820};
  const connection=Object.assign(new EventTarget(),{downlink:8});
  const {image,probes,tick}=printPage({connection,resources:[transfer]});
  image.dispatchEvent(new Event('load'));
  tick(1200);
  assert.equal(probes.length,1);
  const [detail]=probes;
  assert.match(detail.src,/hd\.avif/);
  assert.equal(detail.fetchPriority,'low');
  let finish;
  detail.decode=()=>new Promise(resolve=>{finish=resolve;});
  const ready=detail.onload();
  assert.match(image.currentSrc,/economy\.avif/);
  finish();
  await ready;
  assert.match(image.currentSrc,/hd\.avif/);
  connection.dispatchEvent(new Event('change'));
  tick(2000);
  assert.equal(probes.length,1);
});

test('a weak link, Data Saver or active playback keeps the compact print',async()=>{
  const connection=Object.assign(new EventTarget(),{downlink:.5});
  const {image,feature,probes,tick}=printPage({connection});
  image.dispatchEvent(new Event('load'));
  tick(5000);
  Object.assign(connection,{downlink:10,saveData:true});
  connection.dispatchEvent(new Event('change'));
  tick(2000);
  connection.saveData=false;
  connection.dispatchEvent(new Event('change'));
  feature.paused=false;
  tick(2000);
  assert.equal(probes.length,0);
  feature.paused=true;
  feature.dispatchEvent(new Event('pause'));
  tick(1200);
  assert.equal(probes.length,1);
  probes[0].decode=()=>Promise.reject(new Error('corrupt upgrade'));
  await probes[0].onload();
  assert.match(image.currentSrc,/economy\.avif/);
});

test('a stalled full request falls back to the compact print without disturbing lazy pages',()=>{
  for(const avif of [true,false]){
    const {image,tick}=printPage({avif});
    assert.match(image.currentSrc,avif?/hd\.avif/:/2904\.webp/);
    tick(6000);
    assert.match(image.currentSrc,avif?/economy\.avif/:/2904-light\.webp/);
  }
  const lazy=printPage({practice:true});
  assert.equal(lazy.image.fetchPriority,'low');
  assert.equal(lazy.timers.size,0);
  const progress=printPage();
  progress.image.naturalWidth=2904;
  progress.tick(6100);
  assert.match(progress.image.currentSrc,/hd\.avif/);
});

test('a missing decode callback cannot obscure a loaded cover indefinitely',async()=>{
  const {image,tick,printed,timers}=printPage();
  let fail;
  image.decode=()=>new Promise((_,reject)=>{fail=reject;});
  image.complete=true;
  image.naturalWidth=2904;
  image.dispatchEvent(new Event('load'));
  assert.equal(printed(),false);
  tick(900);
  assert.equal(printed(),true);
  fail(new Error('late decode failure'));
  await new Promise(setImmediate);
  assert.match(image.currentSrc,/hd\.avif/);
  assert.equal(timers.size,0);
});

test('a transient outage retries a compact print once, then waits for connectivity',()=>{
  const {image,tick,window,timers}=printPage({connection:{saveData:true}});
  const fail=()=>image.dispatchEvent(new Event('error'));
  fail();
  fail();
  tick(1200);
  assert.match(image.currentSrc,/economy\.avif/);
  fail();
  fail();
  assert.equal(timers.size,0,'do not loop on a persistent outage');
  window.dispatchEvent(new Event('online'));
  assert.match(image.currentSrc,/economy\.avif/);
  image.dispatchEvent(new Event('load'));
  assert.equal(timers.size,0);
});

// Run the actual online script with independent media clocks. Decode latency,
// visibility and asynchronous SourceBuffer updates can each race an audio seek.

const movieCode = mount('Film');
const duration=8300/30;
const filmPath='assets/film/6e3253c8bd87/';
const filmRoot='music-video/'+filmPath;
const leanPlaylist=filmRoot+'lean/index.m3u8?v=2';
const adaptivePlaylist=filmRoot+'adaptive.m3u8';
const headerFor=size=>fs.readFileSync(path.join(root,filmPath,size,'start.mp4'));
function segmentTimes(bytes) {
  // Each HTTP transfer includes up to three independently indexed
  // two-second groups. Never match the letters "sidx" inside frame data.
  let first,end;
  for(let offset=0;offset+8<=bytes.length;) {
    const span=bytes.readUInt32BE(offset);
    if(span<8)break;
    if(bytes.toString('ascii',offset+4,offset+8)==='sidx'&&offset+48<=bytes.length) {
      const scale=bytes.readUInt32BE(offset+16);
      const start=Number(bytes.readBigUInt64BE(offset+20))/scale;
      first??=start;
      if(end!=null)assert.ok(Math.abs(start-end)<1e-6);
      end=start+bytes.readUInt32BE(offset+44)/scale;
    }
    offset+=span;
  }
  assert.ok(first!=null&&end>first);
  return [first,end];
}
function ranges(parts) {
  const a=parts.slice();
  return {length:a.length,start:i=>a[i][0],end:i=>a[i][1]};
}
function camera({paused=true,t=0,reduced=false,width=1200,deviceScale=1,saveData=false,ready=4,resources=[],
    mse=false,hd=true,hls=true,mp4=false,hold,stream,mediaCapabilities,network={},fail,quota,serveRanges=false,manualTimers=false,poster,compositionLead=0}={}) {
  const event=(el,name)=>el.dispatchEvent(new Event(name));
  const element=(props={})=>Object.assign(new EventTarget(),{setAttribute(){},append(){}},props);
  const button=element(), home=element({hidden:false});
  const classes=new Set(), frame=element({dataset:{},classList:{add:c=>classes.add(c),contains:c=>classes.has(c),
    remove:(...cs)=>cs.forEach(c=>classes.delete(c))}});
  const media=element({matches:reduced}), doc=element(), win=element({matchMedia:()=>media,devicePixelRatio:deviceScale});
  const toggle=element({setAttribute(name,value){this[name]=value}});
  win.CSS={supports:()=>true};
  const audio=element({id:'site-song',paused,currentTime:t,readyState:ready,playbackRate:1,
    parentElement:{querySelector:s=>s==='.nature-play'?button:s==='.nature-video-toggle'?toggle:null}});
  const videos=[], requests=[], seeks=[], parts=[], trims=[], headers=[], codecs=[], finishes=[];
  const connection=element({saveData,...network});
  let now=0, visibility, clock=0, v, buffer;
  frame.querySelector=sel=>sel==='.coast-print'?poster:null;
  doc.documentElement={classList:{contains:()=>false}};
  doc.querySelector=()=>frame;
  doc.getElementById=name=>name==='site-song'?audio:home;
  doc.createElement=tag=>{
    assert.equal(tag,'video');
    v=element({paused:true,playbackRate:1,readyState:0,buffered:ranges([[0,duration]]),
      canPlayType:type=>(type.startsWith('video/mp4')?mp4:hls)?'maybe':'',play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}});
    Object.defineProperties(v,{
      src:{set(path){requests.push(path);clock=0;Object.assign(v,{paused:true,readyState:0,seeking:false,error:null})}},
      currentTime:{get:()=>clock,set:n=>{clock=n;seeks.push(n);v.seeking=true}}
    });
    videos.push(v);
    return v;
  };
  win.IntersectionObserver=class {constructor(fn){visibility=fn}observe(){}};
  const loaded=()=>{v.readyState=4;event(v,'loadedmetadata');event(v,'canplay')};
  const decoded=()=>{v.seeking=false;event(v,'seeked');event(v,'canplay')};
  if(mse) win.MediaSource=class extends EventTarget {
    static isTypeSupported(type){return type.includes('avc1') && (hd||type.includes('640028'))}
    readyState='open';
    endOfStream(){assert.equal(this.readyState,'open');this.readyState='ended';finishes.push(clock)}
    addSourceBuffer(type) {
      codecs.push(type);
      let first=true;
      const advance=()=>{
        this.readyState='open';
        buffer.updating=true;
        queueMicrotask(()=>{
          buffer.updating=false;
          v.buffered=buffer.buffered=ranges(parts);
          if(!v.readyState) loaded();
          event(buffer,'updateend');
        });
      };
      buffer=element({buffered:ranges([]),appendBuffer(bytes) {
        if(quota?.(parts))throw Object.assign(Error('Full'),{name:'QuotaExceededError'});
        const data=Buffer.from(bytes);
        if (first) assert.ok(data.includes('moov'));
        if (data.toString('ascii',4,8)==='ftyp') {
          const end=data.readUInt32BE(0)+data.readUInt32BE(data.readUInt32BE(0));
          assert.ok(['styp','sidx'].includes(data.toString('ascii',end+4,end+8)));
          assert.ok(end>0,'the embedded header precedes the first fragment');
          headers.push(data.subarray(0,end));
        }
        first=false;
        parts.push(segmentTimes(data).map(t=>t+compositionLead));
        advance();
      },remove(a,b){
        trims.push([a,b]);
        for (let j=parts.length-1;j>=0;j--) {
          if (parts[j][0]>=a && parts[j][1]<=b) parts.splice(j,1);
        }
        advance();
      }});
      return buffer;
    }
  };
  const requestedRanges=[];
  const fetch=async (url,options)=>{
    if (url.includes('/lean/') && /\/0[012]\.m4s/.test(url)) {
      assert.ok(url.endsWith('?v=3'),'the playback cache must use the new keyframe table');
      url=url.slice(0,-4);
    }
    requests.push(url);
    assert.equal(options.mode,'same-origin');
    if (hold) await hold(url,options.signal);
    options.signal.throwIfAborted();
    assert.ok(url.startsWith(filmRoot));
    assert.equal(options.redirect, 'error');
    if (fail?.(url,options)) return {ok:false,status:503};
    const data=fs.readFileSync(path.join(root,url.slice('music-video/'.length).split('?')[0]));
    if (options.headers?.Range) {
      const [,start,through]=options.headers.Range.match(/^bytes=(\d+)-(\d*)$/);
      const off=Number(start);
      const end=through ? Number(through)+1 : data.length;
      requestedRanges.push([url,off]);
      if (serveRanges) {
        assert.equal(data.toString('ascii',off+4,off+8),off?'sidx':'styp');
        if (end<data.length) assert.equal(data.toString('ascii',end+4,end+8),'sidx');
        const range='bytes '+(serveRanges==='invalid'?off+1:off)+'-'+(end-1)+'/'+data.length;
        const headers={get:k=>({'Content-Range':range,'Content-Length':String(end-off)})[k]};
        return {ok:true,status:206,headers,arrayBuffer:async()=>data.subarray(off,end)};
      }
    }
    return {ok:true,body:stream?.(url,data,options.signal),arrayBuffer:async()=>data};
  };
  const URL={createObjectURL(src){queueMicrotask(()=>event(src,'sourceopen'));return 'blob:movie'},revokeObjectURL(){}};
  const timers=new Map();
  let nextTimer=0;
  const scheduled=manualTimers ? {
    setTimeout(fn,ms){timers.set(++nextTimer,{at:now+ms,fn});return nextTimer},
    clearTimeout(id){timers.delete(id)}
  } : {setTimeout,clearTimeout};
  require('node:vm').runInNewContext(movieCode,{document:doc,window:win,innerWidth:width,navigator:{connection,mediaCapabilities},
    IntersectionObserver:win.IntersectionObserver,MediaSource:win.MediaSource,URL,AbortController,fetch,atob,Event,
    performance:{now:()=>now,getEntriesByType:type=>type==='resource'?resources:[]},
    ...scheduled});
  function skip(time){audio.currentTime=time;audio.seeking=true;event(audio,'seeking');audio.seeking=false;event(audio,'seeked')}
  function play(){audio.paused=false;event(audio,'play');event(audio,'playing')}
  function advance(seconds) {
    now+=seconds*1000;
    audio.currentTime+=seconds;
    if (!v.paused&&!v.seeking) clock+=seconds*v.playbackRate;
    for (const [id,task] of [...timers]) if (timers.has(id)&&task.at<=now) {
      timers.delete(id);task.fn();
    }
    event(audio,'timeupdate');
  }
  return {videos,requests,requestedRanges,classes,frame,media,button,toggle,doc,win,audio,event,loaded,decoded,skip,play,seeks,advance,parts,trims,headers,codecs,connection,finishes,
    view:value=>visibility([{isIntersecting:value}])};
}

test('pressing Play primes only the opening even before the audio header arrives',async ()=>{
  for (const opts of [{ready:0},{ready:1},{saveData:true},{reduced:true},{}]) {
    const c=camera({mse:true,...opts});
    c.event(c.button,'pointerdown');
    c.event(c.button,'focus');
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(c.audio.paused);
    assert.ok(!c.classes.has('filming'));
    assert.deepEqual(c.requests.filter(path=>path.startsWith('music-video/assets/film/')).sort(),
      opts.saveData ? [filmRoot+'lean/00.m4s'] : opts.reduced ? [] : [filmRoot+'wide/00.m4s']);
  }
});

test('measured 1080p streams respect display size and Data Saver even with stale network estimates',async ()=>{
  for (const [width,deviceScale,saveData,size] of [
    [390,1,false,'small'],[390,3,false,'small'],[768,2,false,'wide'],
    [1280,1.2,false,'wide'],[1536,1,true,'lean']
  ]) {
    const c=camera({width,deviceScale,saveData,mse:true,paused:false,
      resources:[{name:'https://example.org/music-video/player.js',transferSize:50000,encodedBodySize:49700,responseStart:-19,responseEnd:0}],network:{effectiveType:'3g',downlink:.7}});
    await new Promise(setImmediate);
    assert.equal(c.requests.find(r=>r.startsWith(filmRoot)),filmRoot+size+'/00.m4s');
    assert.deepEqual(c.headers,[headerFor(size)]);
    assert.ok(!c.requests.some(r=>r.includes('.mp4')));
  }
});

test('a level 4.0 only decoder gets the anamorphic Full HD stream on its first request',async ()=>{
  for (const hd of [false,true]) {
    const c=camera({mse:true,paused:false,hd});
    await new Promise(setImmediate);
    assert.deepEqual(c.codecs,[hd?'video/mp4; codecs="avc1.640032"':'video/mp4; codecs="avc1.640028"']);
    assert.deepEqual(c.headers,[headerFor(hd?'wide':'small')]);
    assert.equal(c.videos.length,1);
  }
});

test('a recent measured slow transfer starts directly in compact 1080p, ignoring cache hits and stale samples',async ()=>{
  const print={name:'https://example.org/music-video/assets/coast-2904.webp?v=abc',
    responseStart:-800,responseEnd:0,transferSize:550300,encodedBodySize:550000};
  const player={...print,name:'https://example.org/music-video/player.js?v=abc',
    transferSize:28000,encodedBodySize:27700,responseStart:-80};
  for(const [resources,size] of [
    [[print],'small'],
    [[player],'flow'],
    [[{...player,responseStart:-600}],'lean'],
    [[{...print,name:'https://example.org/music-video/assets/coast-hd.avif',responseStart:-4500}],'lean'],
    [[{...print,transferSize:0}],'wide'],
    [[{...print,responseStart:-11000,responseEnd:-10100}],'wide'],
    [[{...print,name:'https://example.org/elsewhere.gif'}],'wide'],
    [[player,{...print,responseStart:-120}],'wide']
  ]) {
    const c=camera({resources,mse:true,paused:false});
    await new Promise(setImmediate);
    assert.equal(c.requests.find(r=>r.startsWith(filmRoot)),filmRoot+size+'/00.m4s');
    assert.deepEqual(c.headers,[headerFor(size)]);
    assert.equal(c.videos.length,1);
  }
});

test('intent before the first audio packet warms only the opener, and is cancellable',async ()=>{
  for (const cancelled of [false,true]) {
    const c=camera({mse:true,ready:0});
    c.event(c.button,'focus');
    assert.equal(c.requests.length,0);
    if (cancelled) c.event(c.button,'blur');
    c.audio.readyState=2;
    c.event(c.audio,'loadeddata');
    await new Promise(setImmediate);
    assert.ok(c.audio.paused && !c.classes.has('filming'));
    assert.deepEqual(c.requests.filter(path=>path.startsWith(filmRoot)),cancelled?[]:[filmRoot+'wide/00.m4s']);
  }
});

test('a data saver change keeps decoded frames and lowers quality at the next keyframe',async ()=>{
  const c=camera({mse:true,paused:false});
  await new Promise(setImmediate);
  const before=c.requests.length;
  c.connection.saveData=true;
  c.event(c.connection,'change');
  assert.equal(c.requests.length,before);
  c.advance(12);
  await new Promise(setImmediate);
  assert.deepEqual(c.headers,[headerFor('wide'),headerFor('lean')]);
  assert.equal(c.requests[before],filmRoot+'lean/04.m4s');
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.seeks,[]);
  assert.ok(!c.videos[0].paused && !c.audio.paused);
  c.connection.saveData=false;
  c.event(c.connection,'change');
  for(let i=0;i<4;i++){
    c.advance(6);
    await new Promise(setImmediate);
  }
  assert.equal(c.connection.saveData,false);
  assert.equal(c.headers.length,2,'cached data is insufficient to prove high bandwidth');
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.seeks,[]);
});

test('film prioritises the soundtrack on cold play and defers the native stream until audio is ready',()=>{
  const c=camera({saveData:true,ready:0});
  assert.equal(c.requests.length,0);
  c.play();
  assert.ok(c.classes.has('first-swell'));
  assert.equal(c.requests.length,0);
  c.audio.readyState=1;
  c.event(c.audio,'loadedmetadata');
  assert.equal(c.requests.length,0);
  c.audio.readyState=2;
  c.event(c.audio,'loadeddata');
  assert.deepEqual(c.requests,[filmRoot+'lean/index.m3u8?v=2']);
  c.loaded();
  const v=c.videos[0];
  assert.ok(v.playsInline && v.muted && v.defaultMuted);
  assert.ok(c.classes.has('filming'));
  assert.ok(!c.classes.has('first-swell'));
});

test('film handles 250ms decoder latency without following each seek with another seek',async ()=>{
  const c=camera({paused:false,t:.6});
  c.loaded();
  const v=c.videos[0];
  assert.deepEqual(c.seeks,[.6]);
  c.advance(.25);
  c.decoded();
  await Promise.resolve();
  for (let step=0;step<100;step++) {
    c.advance(.25);
    if(v.seeking)c.decoded();
    if(step===15) assert.ok(Math.abs(v.currentTime-c.audio.currentTime)<=1/24);
  }
  assert.equal(c.seeks.length,1);
  assert.ok(v.currentTime>25 && Math.abs(v.currentTime-c.audio.currentTime)<.1);
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.requests,[adaptivePlaylist]);
});

test('native HLS rejoins the current lyric after an unscheduled video stall',async ()=>{
  const c=camera({paused:false});
  c.loaded();
  await new Promise(setImmediate);
  const v=c.videos[0];
  c.advance(15);
  v.readyState=2;
  v.buffered=ranges([[0,15]]);
  c.event(v,'waiting');
  c.audio.currentTime=17;
  c.event(c.audio,'timeupdate');
  assert.deepEqual(c.seeks,[]);
  v.buffered=ranges([[0,22]]);
  v.readyState=4;
  c.event(v,'canplay');
  c.decoded();
  assert.deepEqual(c.seeks,[17]);
  assert.ok(!v.paused && !c.audio.paused);
});

test('a long backward seek prunes disconnected HD frames beyond the current working set',async ()=>{
  const c=camera({paused:true,t:242.5,mse:true});
  await new Promise(setImmediate);
  c.decoded();
  c.skip(24);
  await new Promise(setImmediate);
  c.decoded();
  assert.ok(c.trims.some(([a,b])=>a>24 && a<242 && b>=duration));
  assert.deepEqual(c.parts,[[20,26]]);
  assert.equal(c.videos[0].currentTime,24);
  assert.ok(c.videos[0].paused && c.audio.paused);
});

test('native film handles stalled audio, paused seeks, ending and replay on a single decoder',async ()=>{
  const c=camera({width:385});
  c.play();c.loaded();
  const v=c.videos[0];
  await new Promise(setImmediate);
  c.advance(7);
  c.event(c.audio,'waiting');assert.ok(v.paused);
  c.event(c.audio,'playing');assert.ok(!v.paused);
  c.audio.paused=true;c.event(c.audio,'pause');assert.ok(v.paused);
  c.skip(114.5);c.decoded();
  assert.equal(v.currentTime,114.5);assert.ok(v.paused);
  await new Promise(setImmediate);
  c.play();assert.ok(!v.paused);
  c.audio.ended=true;c.event(c.audio,'ended');
  assert.ok(v.paused);assert.ok(!c.classes.has('filming'));
  await new Promise(setImmediate);
  c.audio.ended=false;c.audio.currentTime=0;c.play();c.decoded();
  assert.equal(v.currentTime,0);assert.ok(!v.paused);
  assert.equal(c.videos.length,1);
});

test('a brief audio underrun resumes the current decoded group without an expensive seek',async ()=>{
  for (const mse of [false,true]) {
    const c=camera({mse,paused:false});
    if (!mse) c.loaded();
    await new Promise(setImmediate);
    c.advance(1.818);
    const v=c.videos[0];
    c.event(c.audio,'waiting');
    assert.ok(v.paused);
    c.audio.currentTime+=.071;
    c.event(c.audio,'playing');
    await new Promise(setImmediate);
    assert.deepEqual(c.seeks,[]);
    assert.ok(!v.paused && v.playbackRate>1 && v.playbackRate<=1.08);
    for(let n=0;n<7;n++) c.advance(.25);
    assert.ok(Math.abs(c.audio.currentTime-v.currentTime)<1/30);
    assert.equal(c.audio.playbackRate,1);
    c.audio.paused=true;
    c.event(c.audio,'pause');
    c.skip(3.68);
    assert.equal(c.seeks.at(-1),3.68);
  }
});

test('film respects reduced motion, viewport and tab visibility while audio advances',async ()=>{
  const c=camera({reduced:true,paused:false});
  assert.equal(c.requests.length,0);
  c.event(c.toggle,'click');c.loaded();
  const v=c.videos[0];
  await new Promise(setImmediate);
  c.view(false);assert.ok(v.paused);
  c.skip(87);assert.equal(c.seeks.length,0);
  c.view(true);c.decoded();assert.equal(v.currentTime,87);
  await new Promise(setImmediate);
  c.doc.hidden=true;c.event(c.doc,'visibilitychange');assert.ok(v.paused);
  c.doc.hidden=false;c.event(c.doc,'visibilitychange');assert.ok(!v.paused);
  c.event(c.toggle,'click');
  assert.ok(v.paused);assert.ok(!c.audio.paused);
});

test('native playlist failures on phones retry with the lowest 1080p rate on the song clock',()=>{
  for (const network of [{downlink:.5,effectiveType:'3g'},{}]) {
    const c=camera({width:390,paused:false,t:23,network});
    const v=c.videos[0];
    assert.deepEqual(c.requests,[adaptivePlaylist]);
    v.error={};c.event(v,'error');
    c.advance(.75);
    assert.deepEqual(c.requests,[adaptivePlaylist,leanPlaylist]);
    c.loaded();c.decoded();
    assert.equal(v.currentTime,c.audio.currentTime);
    assert.ok(!c.audio.paused && !v.paused);
  }
});

test('film failures lower the bitrate once and leave the audio running',()=>{
  const c=camera({paused:false,t:30});
  const v=c.videos[0];
  for(let i=0;i<3;i++){v.error={};c.event(v,'error');c.event(c.audio,'timeupdate')}
  assert.deepEqual(c.requests,[adaptivePlaylist,leanPlaylist]);
  assert.equal(c.audio.currentTime,30);assert.ok(!c.audio.paused);
});

test('MSE film fills in sequence across every old cut, prunes decoded media and jumps directly on seek',async ()=>{
  const c=camera({paused:false,mse:true});
  await new Promise(setImmediate);
  assert.ok(c.parts.length>=2&&c.parts.length<6);
  for(let i=0;i<265;i++) {
    c.advance(1);
    await new Promise(setImmediate);
    assert.ok(c.parts.some(([a,b])=>a<=c.audio.currentTime&&b>c.audio.currentTime));
  }
  assert.ok(c.trims.length>0);
  assert.equal(c.seeks.length,0);
  assert.equal(c.videos.length,1);
  assert.ok(!c.requests.some(r=>r.includes('.mp4')));
  assert.deepEqual(c.headers,[headerFor('wide')]);
  const segments=c.requests.filter(r=>r.includes('.m4s'));
  assert.deepEqual(segments,Array.from({length:47},(_,i)=>filmRoot+'wide/'+String(i).padStart(2,'0')+'.m4s'));
  const after=c.requests.length;
  c.skip(56);
  await new Promise(setImmediate);
  assert.equal(c.requests[after],filmRoot+'wide/10.m4s');
  assert.deepEqual(c.seeks,[56]);
});

test('a slow first response survives the two-second crossing and aligns to the playing song',async ()=>{
  let release,signal;
  const c=camera({mse:true,paused:false,hold(url,abort){
    if(url.endsWith('00.m4s')) {
      signal=abort;
      return new Promise(resolve=>{release=resolve});
    }
  }});
  await new Promise(setImmediate);
  c.advance(2.2);
  assert.equal(signal.aborted,false);
  release();
  await new Promise(setImmediate);
  assert.deepEqual(c.parts.slice(0,2),[[0,2],[2,8]]);
  assert.deepEqual(c.seeks,[2.2]);
  c.decoded();
  assert.ok(!c.videos[0].paused && c.classes.has('filming'));
  assert.equal(c.requests.filter(url=>url.endsWith('01.m4s')).length,1);
});

test('a delayed server overlaps one request before the opening arrives and preserves append order',async ()=>{
  let open,second;
  const c=camera({mse:true,paused:false,hold(url){
    if (url.endsWith('00.m4s')) return new Promise(resolve=>{open=resolve});
    if (url.endsWith('01.m4s')) return new Promise(resolve=>{second=resolve});
  }});
  const requests=()=>c.requests.filter(url=>url.endsWith('.m4s')).map(url=>url.slice(-6));
  await new Promise(setImmediate);
  c.advance(.75);
  c.advance(1.1);
  assert.deepEqual(requests(),['00.m4s','01.m4s']);
  assert.deepEqual(c.parts,[]);
  open();
  await new Promise(setImmediate);
  // The second response is still pending when the third is ready.
  assert.deepEqual(requests(),['00.m4s','01.m4s','02.m4s']);
  assert.deepEqual(c.parts,[[0,2]]);
  c.advance(2);
  second();
  await new Promise(setImmediate);
  assert.deepEqual(c.parts.slice(0,3),[[0,2],[2,8],[8,14]]);
  assert.equal(new Set(requests()).size,requests().length);
  assert.deepEqual(c.seeks,[c.audio.currentTime]);
});

test('a header still missing at two seconds frees its slot for the eight-second cut',async ()=>{
  let open,second,signal;
  const c=camera({mse:true,paused:false,hold(url,abort){
    if (url.endsWith('00.m4s')) {
      signal=abort;
      return new Promise(resolve=>{open=resolve});
    }
    if (url.endsWith('01.m4s')) return new Promise(resolve=>{second=resolve});
  }});
  await new Promise(setImmediate);
  c.advance(.8);
  assert.ok(!signal.aborted);
  c.advance(1.3);
  await new Promise(setImmediate);
  assert.ok(signal.aborted);
  assert.deepEqual(c.requests.filter(url=>url.endsWith('.m4s')).map(url=>url.slice(-6)),
    ['00.m4s','01.m4s','02.m4s']);
  open();
  c.advance(3.1);
  second();
  await new Promise(setImmediate);
  assert.deepEqual(c.parts.slice(0,2),[[2,8],[8,14]]);
  assert.deepEqual(c.headers,[headerFor('wide')]);
  assert.deepEqual(c.seeks,[c.audio.currentTime]);
  c.decoded();
  c.advance(3);
  assert.ok(!c.videos[0].paused && c.classes.has('filming'));
  assert.equal(c.videos[0].currentTime,c.audio.currentTime);
});

test('two overlapping HD requests sharing a fast connection do not force a false downgrade',async ()=>{
  let open, finish, seconds;
  const c=camera({mse:true,paused:false,hold(url){
    if (url.endsWith('wide/00.m4s')) return new Promise(resolve=>{open=resolve});
  },stream(url,data){
    if (!url.endsWith('wide/00.m4s')) return;
    let step=0;
    return {getReader:()=>({read(){
      if (++step===1) return Promise.resolve({value:data.subarray(0,16384),done:false});
      if (step===2) return new Promise(resolve=>{
        const value=data.subarray(16384);
        seconds=value.length/580000;
        finish=()=>resolve({value,done:false});
      });
      return Promise.resolve({done:true});
    }})};
  }});
  await new Promise(setImmediate);
  c.advance(.7);
  await new Promise(setImmediate);
  assert.ok(c.requests.includes(filmRoot+'wide/01.m4s'));
  open();
  await new Promise(setImmediate);
  c.advance(seconds);
  finish();
  await new Promise(setImmediate);
  assert.ok(!c.requests.some(path=>path.includes('/small/')));
  assert.deepEqual(c.parts.slice(0,2),[[0,2],[2,8]]);
  assert.deepEqual(c.headers,[headerFor('wide')]);
});

test('MSE film drops stale downloads when a rapid scrub reverses direction',async ()=>{
  const pending=[];
  function hold(url,signal) {
    if(url.endsWith('00.m4s')||url.endsWith('20.m4s')) {
      return new Promise(resolve=>pending.push({signal,resolve}));
    }
  }
  const c=camera({mse:true,paused:false,hold});
  await new Promise(setImmediate);
  c.skip(117);
  await new Promise(setImmediate);
  c.skip(14.5);
  await new Promise(setImmediate);
  assert.equal(pending.length,2);
  assert.ok(pending.every(p=>p.signal.aborted));
  pending.reverse().forEach(p=>p.resolve());
  await new Promise(setImmediate);
  assert.deepEqual(c.seeks,[14.5]);
  assert.equal(c.parts[0][0],14);
  assert.equal(c.videos.length,1);
  assert.ok(!c.audio.paused);
});

test('MSE paints received frames and pipelines the first join before the response closes',async ()=>{
  let close;
  const c=camera({mse:true,paused:false,stream(url,data) {
    if (!url.endsWith('00.m4s')) return;
    let sent=false;
    return {getReader:()=>({read(){
      if (sent) return new Promise(resolve=>{close=()=>resolve({done:true})});
      sent=true;
      return Promise.resolve({value:data,done:false});
    }})};
  }});
  await new Promise(setImmediate);
  assert.ok(c.classes.has('filming'));
  assert.ok(c.requests.includes(filmRoot+'wide/01.m4s'));
  assert.deepEqual(c.parts,[[0,2]]);
  close();
  await new Promise(setImmediate);
  assert.deepEqual(c.parts[1],[2,8]);
  assert.equal(c.requests.filter(url=>url.includes('01.m4s')).length,1);
});

test('a slow opening transfer selects the compact film before the first wide frame',async ()=>{
  let release, signal;
  const c=camera({mse:true,paused:false,stream(url,data,abort) {
    if (!url.endsWith('wide/00.m4s')) return;
    signal=abort;
    let offset=0;
    return {getReader:()=>({read(){
      const next=offset+(offset?245000:16384);
      const value=data.subarray(offset,next);
      offset=next;
      if (offset===16384) return Promise.resolve({value,done:false});
      return new Promise(resolve=>{release=()=>resolve({value,done:false})});
    }})};
  }});
  await new Promise(setImmediate);
  c.advance(.45);
  release();
  await new Promise(setImmediate);
  assert.equal(signal.aborted,true);
  assert.ok(c.requests.includes(filmRoot+'small/00.m4s'));
  assert.ok(!c.requests.includes(filmRoot+'wide/01.m4s'));
  assert.equal(c.videos.length,1);
  assert.equal(c.audio.currentTime,.45);
  assert.deepEqual(c.seeks,[.45]);
});

test('an achievable compact opener stays on the first shot during a tier change',async ()=>{
  const bytes=fs.statSync(path.join(root,filmPath,'small/00.m4s')).size;
  assert.equal(Number(movieCode.match(/const openingBytes=(\d+);/)[1]),bytes);
  let deliver;
  const c=camera({mse:true,paused:false,stream(url,data) {
    if(!url.endsWith('wide/00.m4s'))return;
    let n=0;
    return {getReader:()=>({read(){
      if(!n++)return Promise.resolve({value:data.subarray(0,16384),done:false});
      return new Promise(resolve=>{deliver=()=>resolve({value:data.subarray(16384,173884),done:false});});
    }})};
  }});
  await new Promise(setImmediate);
  c.advance(.45);
  deliver();
  await new Promise(setImmediate);
  assert.deepEqual(c.requests.filter(r=>r.startsWith(filmRoot)).slice(0,2),
      [filmRoot+'wide/00.m4s',filmRoot+'small/00.m4s']);
  assert.equal(c.videos.length,1);
  assert.equal(c.audio.currentTime,.45);
});

test('a constrained opening shares bandwidth with audio without stranding the film on the print',async ()=>{
  for (const width of [1200,390]) {
    let deliver;
    const first=(width===390?'small':'wide')+'/00.m4s';
    const c=camera({mse:true,paused:false,width,stream(url,data) {
      if (!url.endsWith(first)) return;
      let n=0;
      return {getReader:()=>({read(){
        if(!n++)return Promise.resolve({value:data.subarray(0,16384),done:false});
        return new Promise(resolve=>{deliver=()=>resolve({value:data.subarray(16384,61384),done:false});});
      }})};
    }});
    await new Promise(setImmediate);
    c.advance(.45);
    deliver();
    await new Promise(setImmediate);
    assert.deepEqual(c.requests.filter(r=>r.startsWith(filmRoot)).slice(0,2),
      [filmRoot+first,filmRoot+'lean/00.m4s']);
    assert.ok(!c.audio.paused && c.videos[0].paused);
    c.decoded();
    c.advance(1.6);
    await new Promise(setImmediate);
    assert.ok(c.classes.has('filming') && !c.videos[0].paused);
    assert.equal(c.videos[0].currentTime,c.audio.currentTime);
    assert.equal(c.videos.length,1);
  }
});

test('a late cold transfer joins at two seconds but still fetches the opening on a backward seek',async ()=>{
  let deliver,signal;
  const c=camera({mse:true,paused:false,stream(url,data,abort){
    if (!url.endsWith('wide/00.m4s')) return;
    signal=abort;
    let offset=0;
    return {getReader:()=>({read(){
      const value=data.subarray(offset,offset+=16384);
      return new Promise(resolve=>{deliver=()=>resolve({value,done:false})});
    }})};
  }});
  await new Promise(setImmediate);
  for(const arrival of [.68,1.08]) {
    c.advance(arrival-c.audio.currentTime);
    deliver();
    await new Promise(setImmediate);
  }
  assert.ok(signal.aborted);
  const fragments=()=>c.requests.filter(r=>r.startsWith(filmRoot));
  assert.deepEqual(fragments().slice(0,2),[filmRoot+'wide/00.m4s',filmRoot+'lean/01.m4s']);
  assert.ok(!fragments().includes(filmRoot+'lean/00.m4s'));
  assert.deepEqual(c.parts[0],[2,8]);
  assert.deepEqual(c.headers,[headerFor('lean')]);
  assert.ok(!c.audio.paused && c.videos[0].paused);
  assert.deepEqual(c.seeks,[]);
  c.advance(1.2);
  assert.deepEqual(c.seeks,[c.audio.currentTime]);
  c.decoded();
  await new Promise(setImmediate);
  assert.ok(!c.videos[0].paused && c.classes.has('filming'));
  assert.equal(c.videos[0].currentTime,c.audio.currentTime);
  const before=fragments().length;
  c.skip(.2);
  await new Promise(setImmediate);
  assert.equal(fragments()[before],filmRoot+'lean/00.m4s');
  assert.equal(c.videos[0].currentTime,.2);
  assert.equal(c.videos.length,1);
});

test('a later bandwidth drop retries the slow fragment on the same decoder without losing the opening',async ()=>{
  let release,signal;
  const c=camera({mse:true,paused:false,stream(url,data,abort){
    if (!url.endsWith('wide/02.m4s')) return;
    signal=abort;
    let offset=0;
    return {getReader:()=>({read(){
      const value=data.subarray(offset,offset+=16384);
      if (offset===16384) return Promise.resolve({value,done:false});
      return new Promise(resolve=>{release=()=>resolve({value,done:false})});
    }})};
  }});
  await new Promise(setImmediate);
  const v=c.videos[0];
  assert.ok(c.classes.has('filming') && !v.paused);
  c.advance(.94);
  release();
  await new Promise(setImmediate);
  assert.equal(signal.aborted,true);
  assert.deepEqual(c.requests.filter(r=>r.startsWith(filmRoot)).slice(0,4),
    ['wide/00.m4s','wide/01.m4s','wide/02.m4s','lean/02.m4s'].map(p=>filmRoot+p));
  assert.deepEqual(c.headers,[headerFor('wide'),headerFor('lean')]);
  assert.deepEqual(c.parts.slice(0,3),[[0,2],[2,8],[8,14]]);
  assert.deepEqual(c.seeks,[]);
  assert.equal(c.requests.filter(r=>r==='blob:movie').length,1);
  assert.equal(c.videos.length,1);
  assert.ok(c.classes.has('filming') && !v.paused && !c.audio.paused);
  assert.equal(v.currentTime,.94);
});

test('a slowdown after a partial append replaces the upcoming group before the buffer runs out',async ()=>{
  let release,signal;
  const c=camera({mse:true,paused:false,stream(url,data,abort){
    if (!url.endsWith('wide/02.m4s')) return;
    signal=abort;
    let first=true;
    return {getReader:()=>({read(){
      if (first) {
        first=false;
        return Promise.resolve({value:data.subarray(0,262144),done:false});
      }
      return new Promise(resolve=>{release=()=>resolve({value:data.subarray(262144,327680),done:false})});
    }})};
  }});
  await new Promise(setImmediate);
  assert.deepEqual(c.parts.slice(0,3),[[0,2],[2,8],[8,10]]);
  c.advance(1.6);
  release();
  await new Promise(setImmediate);
  assert.ok(signal.aborted);
  assert.ok(c.requests.includes(filmRoot+'lean/02.m4s'));
  assert.ok(c.parts.some(([start,end])=>start===8 && end===14));
  assert.deepEqual(c.seeks,[]);
  assert.equal(c.videos.length,1);
  assert.ok(c.classes.has('filming') && !c.videos[0].paused && !c.audio.paused);
});

test('MSE resumes at the song clock after a delayed fragment instead of playing stale frames',async ()=>{
  let release;
  const c=camera({mse:true,paused:false,hold(url) {
    if (url.includes('01.m4s')) return new Promise(resolve=>{release=resolve});
  }});
  await new Promise(setImmediate);
  const v=c.videos[0];
  c.advance(1.98);
  c.event(v,'waiting');
  assert.ok(v.paused);
  c.advance(1.2);
  assert.equal(c.seeks.length,0);
  release();
  await new Promise(setImmediate);
  assert.deepEqual(c.seeks,[c.audio.currentTime]);
  c.decoded();
  assert.ok(!v.paused);
  assert.equal(c.videos.length,1);
});

test('the fully buffered final note holds its last frame without a backward seek',async ()=>{
  const c=camera({mse:true,paused:false,t:duration-1});
  await new Promise(setImmediate);
  c.decoded();
  const v=c.videos[0], seeks=c.seeks.length;
  c.advance(.89);
  c.audio.currentTime-=.07;
  c.event(v,'waiting');
  assert.equal(c.seeks.length,seeks);
  assert.ok(c.classes.has('filming'));
});

test('MSE film supersedes a pending seek when a second scrub evicts its undecoded target',async ()=>{
  const c=camera({mse:true,paused:false});
  await new Promise(setImmediate);
  c.skip(14.5);
  await new Promise(setImmediate);
  assert.ok(c.videos[0].seeking);
  c.skip(211.5);
  await new Promise(setImmediate);
  assert.ok(c.trims.some(([start,end])=>start<=14.5&&end>14.5));
  assert.ok(!c.requests.some(r=>r.includes('.mp4')));
  assert.deepEqual(c.headers,[headerFor('wide')]);
  assert.deepEqual(c.seeks,[14.5,211.5]);
  c.decoded();
  assert.ok(!c.videos[0].paused);
  assert.equal(c.videos[0].currentTime,211.5);
});

test('all four silent renditions cover the complete master without gaps or aspect changes',()=>{
  const master=fs.readFileSync(path.join(root,filmPath,'adaptive.m3u8'),'utf8');
  const variants=master.split(/\r?\n/).filter(line=>line && !line.startsWith('#'));
  assert.equal(variants[0],'small/index.m3u8?v=2');
  assert.deepEqual(variants.sort(),['flow','lean','small','wide'].map(s=>s+'/index.m3u8?v=2'));
  const headers=JSON.parse(movieCode.match(/const headers = (\{[^\n]+\});/)[1]);
  for(const size of ['lean','flow','small','wide']) {
    const rate=['lean','flow'].includes(size)?15:30;
    const count=8300*rate/30;
    const dir=path.join(root,filmPath,size);
    const init=headerFor(size);
    assert.deepEqual(Buffer.from(headers[size],'base64'),init);
    assert.ok(init.includes('moov') && init.includes('avc1') && init.includes('vide') && !init.includes('soun'));
    const coded=size==='wide'?2904:1920;
    const media=init.indexOf('avc1'), sar=init.indexOf('pasp'), config=init.indexOf('avcC');
    assert.ok(sar>media && config>media);
    assert.equal(init.readUInt16BE(media+28),coded);
    assert.equal(init.readUInt16BE(media+30),1080);
    assert.equal(init.readUInt32BE(sar+4)*coded,init.readUInt32BE(sar+8)*2904);
    assert.equal(init.readUInt8(config+7),size==='wide'?50:40);
    assert.ok(master.includes('RESOLUTION='+coded+'x1080,FRAME-RATE='+rate+'.000'));
    // A positive empty edit delays every presentation timestamp relative
    // to the fragment index and prevents paused seeks at exact boundaries.
    const edit=init.indexOf('elst');
    assert.ok(edit>0 && init.readUInt8(edit+4)===0);
    assert.equal(init.readUInt32BE(edit+12),0);
    const playlist=fs.readFileSync(path.join(dir,'index.m3u8'),'utf8');
    assert.match(playlist,/#EXT-X-MAP:URI="start\.mp4"/);
    assert.match(playlist,/#EXT-X-ENDLIST/);
    const entries=[...playlist.matchAll(/#EXTINF:([\d.]+),\s+(\d+\.m4s)([^\r\n]*)/g)];
    assert.equal(entries.length,47);
    let clock=0,frames=0,keys=0;
    for(const [index,[,length,name,revision]] of entries.entries()) {
      assert.equal(name,String(index).padStart(2,'0')+'.m4s');
      assert.equal(revision,size==='lean' && index<3?'?v=3':'');
      const bytes=fs.readFileSync(path.join(dir,name));
      assert.ok(bytes.includes('moof')&&bytes.includes('mdat'));
      for(let p=0;p<bytes.length;) {
        const span=bytes.readUInt32BE(p);
        assert.ok(span>=8 && p+span<=bytes.length);
        if(bytes.toString('ascii',p+4,p+8)==='moof'){
          const trun=bytes.indexOf('trun',p);
          assert.ok(trun>p && trun+12<=p+span);
          const samples=bytes.readUInt32BE(trun+8);
          assert.equal(samples,Math.min(2*rate,count-frames));
          frames+=samples;
          keys++;
        }
        p+=span;
      }
      const [a,b]=segmentTimes(bytes);
      assert.equal(a,clock);
      assert.ok(Math.abs(b-a-Number(length))<.00001);
      clock=b;
    }
    assert.equal(frames,count);
    assert.equal(keys,139);
    assert.equal(Math.round(clock*rate),frames);
  }
});

test('installed and offline launches omit the recording', () => {
  for (const standalone of [true, false]) {
    const details = {hidden:false};
    const panel = Object.assign(new EventTarget(), {closest:()=>details});
    const slot = {isConnected:true, parentElement:panel, content:{querySelector:()=>({})},
      replaceWith(){assert.fail('Unexpected media request')}};
    const window = new EventTarget();
    window.matchMedia = query => ({matches:standalone && query==='(display-mode: standalone)'});
    require('node:vm').runInNewContext(mount('Song'), {
      document:{getElementById:()=>slot}, navigator:{onLine:standalone}, window
    });
    assert.equal(details.hidden,true);
  }
});

test('downloadable print embeds neither the player nor any film requests', () => {
  const {offline} = require('../player.js');
  assert.equal(offline.match(/<img /g).length,2);
  assert.doesNotMatch(offline, /<audio|<video|\.mp3|\.m4s|fetch\(|MediaSource/);
});

test('only local numbered film segments in the four published variants can be fetched', () => {
  assert.ok(movieCode.includes("mode:'same-origin'") && movieCode.includes("redirect:'error'"));
  assert.ok(movieCode.includes("const filmRoot = '" + filmRoot + "';"));
  assert.ok(movieCode.includes("!['lean','flow','small','wide'].includes(s.size)"));
  assert.ok(movieCode.includes(String.raw`!/^\d{2}\.m4s$/.test(file)`));
  assert.equal(movieCode.match(/\bfetch\(/g).length,1);
  assert.ok(movieCode.includes("const revision=s.size==='lean' && file<='02.m4s' ? '?v=3' : '';"));
  assert.ok(movieCode.includes("fetch(filmRoot + s.size + '/' + file + revision, {"));
});

test('optional captions follow all 66 recorded phrases and clear between vocal passages',()=>{
  const cues=JSON.parse(source.match(/const lines = (\[\[.*\]\]);/)[1]);
  const score=fs.readFileSync(path.join(root,'studio/timings/lyrics.tsv'),'utf8')
    .trim().split(/\r?\n/).map(row=>row.split('\t')).map(([,time,text])=>[+time,text]);
  assert.equal(score.length,66);
  assert.deepEqual(cues.filter(([,text])=>text),score);
  for(let i=1;i<cues.length;i++)assert.ok(cues[i-1][0]<cues[i][0]);
  const lyric=t=>cues.filter(([start])=>start<=t).at(-1)?.[1]||'';
  assert.equal(lyric(7.8),'');
  assert.equal(lyric(20.1),'Salt on the wooden rail');
  assert.equal(lyric(30),'The gulls cut silver arcs');
  assert.equal(lyric(146),'');
  assert.equal(lyric(267),'True Nature unfolding');
  assert.equal(lyric(274),'In wisdom like trees');
});

test('running scrubs learn decoder lag while paused scrubs remain exact',async ()=>{
  const c=camera({paused:false,mse:true});
  await new Promise(setImmediate);
  const film=c.videos[0];
  film.videoWidth=2904;
  c.skip(22.8);
  await new Promise(setImmediate);
  assert.equal(c.seeks.at(-1),22.8);
  c.advance(.205);
  c.decoded();
  await new Promise(setImmediate);
  c.skip(28.5);
  await new Promise(setImmediate);
  assert.ok(c.seeks.at(-1)>28.62 && c.seeks.at(-1)<28.81);
  c.advance(.18);
  c.decoded();
  c.audio.paused=true;
  c.event(c.audio,'pause');
  c.skip(267);
  await new Promise(setImmediate);
  assert.equal(c.seeks.at(-1),267);
});

test('a hardware limit reported asynchronously can select the efficient Full HD stream before Play',async ()=>{
  const reports=[];
  const c=camera({mse:true,mediaCapabilities:{async decodingInfo({video}){
    reports.push([video.width,video.height,video.framerate]);
    return {supported:true,smooth:true,powerEfficient:video.width===1920};
  }}});
  await new Promise(setImmediate);
  assert.deepEqual(reports,[[2904,1080,30],[1920,1080,30]]);
  assert.deepEqual(c.requests,[]);
  c.play();
  await new Promise(setImmediate);
  assert.equal(c.requests.find(url=>url.startsWith(filmRoot)),filmRoot+'small/00.m4s');
  assert.equal(c.videos.length,1);
});

test('two sustained dropped-frame windows lower decode load while a single busy gesture does not',async ()=>{
  for (const [losses,reduce] of [
    [[15,0,0,0],false], [[15,15,0,0],true], [[4,4,0,0],true],
    [[2,2,2,2],true], [[2,2,0,2],false], [[1,1,1,1],false]
  ]) {
    const c=camera({mse:true,paused:false});
    await new Promise(setImmediate);
    let frames=0,dropped=0;
    c.videos[0].getVideoPlaybackQuality=()=>({totalVideoFrames:frames,droppedVideoFrames:dropped});
    for(let i=0;i<8;i++){
      frames+=54;
      dropped+=losses[i-1]||0;
      c.advance(1.8);
      await new Promise(setImmediate);
    }
    assert.equal(c.requests.some(r=>r.includes('/small/')),reduce,JSON.stringify(losses));
    assert.equal(c.videos.length,1);
    assert.deepEqual(c.seeks,[]);
    assert.ok(c.classes.has('filming') && !c.audio.paused);
  }
});

test('persistent decoder overload replaces only distant wide frames, on a closed keyframe',async ()=>{
  const c=camera({mse:true,paused:false});
  await new Promise(setImmediate);
  let total=0;
  c.videos[0].getVideoPlaybackQuality=()=>({totalVideoFrames:total,droppedVideoFrames:total/6});
  for (let i=0;i<3;i++) {
    total+=54;
    c.advance(1.8);
    await new Promise(setImmediate);
  }
  // At 5.4s the 8s boundary leaves only 2.6s, so protect through 14s.
  assert.deepEqual(c.trims,[[14,duration]]);
  assert.equal(c.requests.filter(r=>r.includes('/small/'))[0],filmRoot+'small/03.m4s');
  assert.deepEqual(c.headers,[headerFor('wide'),headerFor('small')]);
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.seeks,[]);
  assert.ok(c.classes.has('filming') && !c.audio.paused && !c.videos[0].paused);
});

test('three transient 503s do not strand a playing song at the poster on a browser without HLS',async ()=>{
  for(const segment of ['00.m4s','01.m4s']) {
    let failures=0;
    const policy=[];
    const c=camera({mse:true,hls:false,paused:false,manualTimers:true,fail(url,opts) {
      if(!url.endsWith(segment)) return false;
      policy.push(opts.cache);
      return ++failures<=3;
    }});
    await new Promise(setImmediate);
    for (const elapsed of [.25,.25,.7,.25,6,6,6,6,1]) {
      c.advance(elapsed);
      await new Promise(setImmediate);
      if(c.videos[0].seeking)c.decoded();
    }
    assert.equal(policy.length,4);
    assert.deepEqual(policy.slice(1),['reload','reload','reload']);
    assert.equal(c.videos.length,1);
    assert.equal(c.codecs.length,1);
    assert.ok(c.classes.has('filming') && !c.audio.paused && !c.videos[0].paused);
    assert.ok(Math.abs(c.audio.currentTime-c.videos[0].currentTime)<1/30);
    assert.ok(c.audio.currentTime>=26);
  }
});

test('a failed source can reconnect on the audio clock without another tap or network event',()=>{
  const c=camera({paused:false,t:28});
  const v=c.videos[0];
  for(let i=0;i<2;i++){v.error={};c.event(v,'error')}
  assert.deepEqual(c.requests,[adaptivePlaylist,leanPlaylist]);
  c.advance(.3);
  assert.equal(c.requests.length,2);
  c.advance(1.2);
  assert.deepEqual(c.requests,[adaptivePlaylist,leanPlaylist,leanPlaylist]);
  c.loaded();c.decoded();
  assert.ok(c.classes.has('filming') && !v.paused && !c.audio.paused);
  assert.equal(v.currentTime,c.audio.currentTime);
});

test('a denied muted play releases the picture until a new gesture unlocks it',async ()=>{
  const c=camera({mse:true,paused:false});
  const video=c.videos[0],play=video.play;
  video.play=()=>Promise.reject(Object.assign(Error('Blocked'),{name:'NotAllowedError'}));
  await new Promise(setImmediate);
  const before=c.requests.length;
  c.advance(4);
  await new Promise(setImmediate);
  assert.equal(c.requests.length,before);
  assert.ok(video.paused && !c.audio.paused && !c.classes.has('filming'));
  video.play=play;
  c.event(c.button,'click');
  await new Promise(setImmediate);
  if(video.seeking)c.decoded();
  assert.ok(!video.paused && c.classes.has('filming'));
  assert.equal(c.audio.currentTime,video.currentTime);
});

test('a stalled transfer releases a frozen frame and restores the film on the same clock',async ()=>{
  let deliver;
  const c=camera({mse:true,hls:false,paused:false,manualTimers:true,hold(url){
    if (url.endsWith('01.m4s')) return new Promise(resolve=>{deliver=resolve});
  }});
  await new Promise(setImmediate);
  const v=c.videos[0];
  c.advance(2.1);
  c.event(v,'waiting');
  c.advance(.1);
  c.advance(1.2);
  assert.ok(c.classes.has('filming'));
  c.advance(.6);
  assert.ok(!c.classes.has('filming') && v.paused && !c.audio.paused);
  deliver();
  await new Promise(setImmediate);
  if(v.seeking)c.decoded();
  assert.ok(c.classes.has('filming') && !v.paused);
  assert.equal(v.currentTime,c.audio.currentTime);
  assert.equal(c.videos.length,1);
});

test('an interrupted connection preserves buffered video and resumes at the song position',async ()=>{
  const c=camera({mse:true,paused:false,hls:false});
  await new Promise(setImmediate);
  const v=c.videos[0],before=c.requests.length;
  c.event(c.win,'offline');
  c.advance(5.4);
  assert.ok(!v.paused && c.classes.has('filming'));
  c.advance(16);
  c.event(v,'waiting');
  assert.ok(v.paused && !c.audio.paused);
  assert.equal(c.requests.length,before);
  c.event(c.win,'online');
  await new Promise(setImmediate);
  if(v.seeking)c.decoded();
  assert.equal(v.currentTime,c.audio.currentTime);
  assert.ok(c.requests.length>before);
  assert.equal(c.codecs.length,1);
  assert.ok(!v.paused && !c.audio.paused);
});

test('after a Wi-Fi handover with no runway, fetch a future lean key rather than the expired opening',async ()=>{
  for (const resume of [true,false]) {
    let release;
    const c=camera({mse:true,paused:false,hls:false,serveRanges:true,network:{downlink:.5},
      hold(url) {
        if(!release && url.endsWith('01.m4s')) return new Promise(r=>{release=r});
      }
    });
    await new Promise(setImmediate);
    const v=c.videos[0];
    c.event(c.win,'offline');
    c.advance(2.13);
    c.event(v,'waiting');
    release();
    if(!resume) { c.audio.paused=true; c.event(c.audio,'pause'); }
    c.event(c.win,'online');
    await new Promise(setImmediate);
    if(resume) {
      assert.equal(c.requestedRanges[0]?.[0],filmRoot+'lean/01.m4s');
      assert.ok(c.parts.some(([start])=>start===4));
      c.advance(2);
    } else {
      assert.deepEqual(c.requestedRanges,[]);
    }
    if(v.seeking)c.decoded();
    assert.equal(c.audio.currentTime,v.currentTime);
    assert.equal(v.paused,!resume);
    assert.equal(c.codecs.length,1);
  }
});

test('one mobile buffer quota exception lowers memory use without recreating the player',async ()=>{
  let failed=false;
  const c=camera({mse:true,paused:false,hls:false,quota(parts){
    if(!failed && parts.length>1) {failed=true;return true}
    return false;
  }});
  await new Promise(setImmediate);
  for(let i=0;i<35;i++) {
    c.advance(1);
    await new Promise(setImmediate);
    assert.ok(c.parts.length<=3);
  }
  assert.equal(failed,true);
  assert.deepEqual(c.codecs,['video/mp4; codecs="avc1.640032"']);
  assert.ok(c.trims.length>0 && !c.audio.paused && !c.videos[0].paused);
});

test('a final-frame scrub closes MSE and a backward seek reopens the same buffer',async ()=>{
  const c=camera({mse:true,paused:true,t:276.6});
  await new Promise(setImmediate);
  c.decoded();
  assert.equal(c.finishes.length,1);
  c.skip(142.2);
  await new Promise(setImmediate);
  c.decoded();
  assert.equal(c.videos[0].currentTime,142.2);
  c.skip(276.6);
  await new Promise(setImmediate);
  c.decoded();
  assert.equal(c.finishes.length,2);
  assert.equal(c.videos[0].currentTime,276.6);
  assert.equal(c.codecs.length,1);
});

test('a throttled native playlist can recover beyond the opening without interrupting music',async ()=>{
  const c=camera({paused:false});
  c.loaded();
  await new Promise(setImmediate);
  c.advance(31);
  const v=c.videos[0];
  v.readyState=2;
  v.buffered=ranges([[0,31]]);
  c.event(v,'waiting');
  c.advance(8.5);
  assert.deepEqual(c.requests,[adaptivePlaylist,leanPlaylist]);
  c.loaded();c.decoded();
  assert.equal(v.currentTime,39.5);
  assert.ok(!c.audio.paused && !v.paused);
});

test('a stalled six-second request rejoins on the next available two-second key',async ()=>{
  let deliver,signal;
  const c=camera({mse:true,hls:false,width:390,paused:false,t:2.1,serveRanges:true,stream(url,data,abort){
    if(!url.endsWith('small/01.m4s'))return;
    signal=abort;
    let count=0;
    return {getReader:()=>({read(){
      if(++count===1)return Promise.resolve({value:data.subarray(0,16384),done:false});
      return new Promise(resolve=>{deliver=()=>resolve({value:data.subarray(16384,32768),done:false})});
    }})};
  }});
  await new Promise(setImmediate);
  c.advance(2);
  deliver();
  await new Promise(setImmediate);
  assert.equal(signal.aborted,true);
  assert.equal(c.parts[0][0],6);
  assert.equal(c.requestedRanges[0][0],filmRoot+'lean/01.m4s');
  assert.ok(!c.audio.paused && c.videos[0].paused);
  c.advance(2.1);
  c.decoded();
  assert.ok(!c.videos[0].paused && c.classes.has('filming'));
  assert.equal(c.audio.currentTime,c.videos[0].currentTime);
  assert.equal(c.codecs.length,1);
});

test('a hidden page abandons in-flight video requests and rejoins the song when visible',async ()=>{
  let release,signal;
  const c=camera({mse:true,paused:false,hold(url,abort){
    if (!url.endsWith('01.m4s'))return;
    signal=abort;
    return new Promise(resolve=>{release=resolve});
  }});
  await new Promise(setImmediate);
  c.doc.hidden=true;c.event(c.doc,'visibilitychange');
  assert.ok(signal.aborted);
  const before=c.requests.length;
  c.advance(24.5);
  release();
  await new Promise(setImmediate);
  assert.equal(c.requests.length,before);
  assert.ok(!c.audio.paused && c.videos[0].paused);
  c.doc.hidden=false;c.event(c.doc,'visibilitychange');
  await new Promise(setImmediate);
  c.decoded();
  assert.ok(!c.videos[0].paused && c.classes.has('filming'));
  assert.equal(c.audio.currentTime,c.videos[0].currentTime);
  assert.equal(c.codecs.length,1);
});

test('all four film renditions prime alongside the first audio range and stay in sync through 0:23',async()=>{
  for(const [speed,tier] of [[.5,'lean'],[1.2,'lean'],[1.5,'flow'],[2.5,'flow'],[5,'small'],[12,'wide']]){
    const c=camera({width:1280,deviceScale:1.2,mse:true,ready:0,network:{downlink:speed,effectiveType:'4g'}});
    c.event(c.button,'pointerdown');
    c.play();
    await new Promise(setImmediate);
    assert.equal(c.frame.dataset.buffered,'ready');
    assert.equal(c.frame.dataset.stream,'buffering');
    assert.equal(c.requests[1],filmRoot+tier+'/00.m4s');
    c.audio.readyState=4;
    c.event(c.audio,'loadeddata');
    for(let t=0;t<23;t++){
      await new Promise(setImmediate);
      c.advance(1);
      if(c.videos[0].seeking)c.decoded();
    }
    assert.equal(c.videos.length,1);
    assert.equal(c.audio.currentTime,23);
    assert.equal(c.videos[0].currentTime,23);
    assert.ok(c.classes.has('filming'));
    assert.equal(c.videos[0].paused,false);
    assert.equal(c.requests[1],filmRoot+tier+'/00.m4s');
    assert.equal(c.requests.filter(r=>r.endsWith('/00.m4s')).length,1);
    assert.ok(c.requests.some(r=>r.endsWith('/04.m4s')));
  }
});

// Model a tablet returning to Wi-Fi while navigator.connection still reports
// 500 kb/s. Use the actual fragment sizes and the same elapsed time for both
// the fetch clock and the browser's resource timing entries.
async function staleTablet({cached=false,saveData=false}={}) {
  const resources=[];
  const c=camera({mse:true,paused:false,width:1536,network:{downlink:.5},saveData,resources,
    hold:async url=>{
      if(c.videos[0].seeking)c.decoded();
      const bytes=fs.statSync(path.join(root,url.slice('music-video/'.length))).size;
      const startTime=c.audio.currentTime*1000;
      const delay=cached?3:50+bytes*8/25000; // 50 ms round trip, 25 Mb/s
      await Promise.resolve(); // Read the network on a later turn, after fetch returns.
      c.advance(delay/1000);
      resources.push({name:'https://example.org/'+url,encodedBodySize:bytes,
        transferSize:cached?0:bytes+300,startTime,responseStart:startTime+(cached?1:50),responseEnd:startTime+delay});
    }});
  await new Promise(setImmediate);
  if(c.videos[0].seeking)c.decoded();
  return c;
}

test('a stale slow hint yields to measured Wi-Fi by the 8-second keyframe',async()=>{
  const c=await staleTablet();
  assert.equal(c.requests[1],filmRoot+'lean/00.m4s');
  assert.ok([1,2].some(i=>c.requests.includes(filmRoot+'wide/0'+i+'.m4s')),
    'the first two full transfers cannot both stay on the emergency stream');
  assert.ok(c.headers.some(h=>h.equals(headerFor('wide'))));
  assert.deepEqual(c.parts.slice(0,3),[[0,2],[2,8],[8,14]]);
  assert.equal(c.videos.length,1);
  assert.ok(c.classes.has('filming') && !c.audio.paused && !c.videos[0].paused);
});

test('cache hits and Data Saver prevent speculative upgrades on a slow hint',async()=>{
  for(const options of [{cached:true},{saveData:true}]) {
    const c=await staleTablet(options);
    assert.ok(c.requests.includes(filmRoot+'lean/02.m4s'));
    assert.ok(c.requests.filter(r=>r.endsWith('.m4s')).every(r=>r.startsWith(filmRoot+'lean/')));
    assert.deepEqual(c.headers,[headerFor('lean')]);
  }
});

test('the lean and flow openers and every six-second transfer have a bounded wire cost',()=>{
  for (const [size,opener,peak] of [['lean',65000,355000],['flow',182000,1150000]]) {
    for(let i=0;i<47;i++){
      const file=String(i).padStart(2,'0')+'.m4s';
      const bytes=fs.readFileSync(path.join(root,filmPath,size,file));
      const [start,end]=segmentTimes(bytes);
      if(!i)assert.ok(bytes.length<=opener,size+' opening segment');
      else assert.ok(bytes.length*8/(end-start)<peak,size+' peak at '+start);
    }
  }
});

test('a phone struggling with 30 fps keeps 1080 lines while reducing decoder load',async()=>{
  const c=camera({mse:true,paused:false,width:393,deviceScale:3,hd:false});
  await new Promise(setImmediate);
  assert.ok(c.requests.includes(filmRoot+'small/00.m4s'));
  let total=0;
  c.videos[0].getVideoPlaybackQuality=()=>({totalVideoFrames:total,droppedVideoFrames:total/6});
  for(let i=0;i<6;i++){
    total+=54;
    c.advance(1.8);
    await new Promise(setImmediate);
  }
  assert.ok(c.requests.some(url=>url.includes('/flow/')));
  assert.ok(c.classes.has('filming') && !c.audio.paused && !c.videos[0].paused);
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.seeks,[]);
});

test('a stale slow-network hint still starts the light HD film without a connection event',async()=>{
  const c=camera({mse:true,paused:false,width:1280,network:{downlink:.25}});
  await new Promise(setImmediate);
  assert.equal(c.requests[1],filmRoot+'lean/00.m4s');
  c.decoded();
  assert.ok(c.classes.has('filming') && !c.audio.paused && !c.videos[0].paused);
  c.skip(23);
  await new Promise(setImmediate);
  c.advance(3.05);
  c.decoded();
  assert.ok(c.requests.includes(filmRoot+'lean/05.m4s'));
  assert.ok(c.classes.has('filming') && !c.videos[0].paused);
  assert.equal(c.videos[0].currentTime,26.05);
});

const directMovie='music-video/stream/true-nature-6e3253c8bd87.mp4';
test('a native MP4 decoder alone can play and seek on the current lyric',async()=>{
  const c=camera({paused:false,t:30,hls:false,mp4:true});
  assert.deepEqual(c.requests,[directMovie]);
  c.loaded();c.decoded();
  assert.equal(c.frame.dataset.stream,'mp4');
  assert.equal(c.videos[0].currentTime,30);
  await new Promise(setImmediate);
  c.skip(148.2);c.decoded();
  assert.equal(c.videos[0].currentTime,148.2);
  assert.ok(!c.audio.paused && !c.videos[0].paused && c.videos[0].muted);
});

test('repeated HLS failure moves the same element to MP4 without restarting the song',()=>{
  const c=camera({paused:false,t:88,mp4:true});
  const v=c.videos[0];
  for(let i=0;i<2;i++){v.error={};c.event(v,'error')}
  assert.deepEqual(c.requests,[adaptivePlaylist,leanPlaylist,directMovie]);
  c.loaded();c.decoded();
  assert.equal(c.videos.length,1);
  assert.equal(v.currentTime,88);
  assert.ok(!v.paused && !c.audio.paused && c.classes.has('filming'));
});

test('a broken direct file cannot cause a tight play loop or permanently strand the listener',()=>{
  const c=camera({paused:false,t:12,hls:false,mp4:true});
  const v=c.videos[0];
  v.error={};c.event(v,'error');
  for(let i=0;i<20;i++)c.advance(.5);
  assert.deepEqual(c.requests,[directMovie]);
  c.advance(23);
  c.loaded();c.decoded();
  assert.equal(c.requests.length,2);
  assert.equal(v.currentTime,c.audio.currentTime);
  assert.ok(!v.paused && !c.audio.paused);
});

test('silent fragment requests release the decoder to the progressive film',async()=>{
  const c=camera({paused:false,mp4:true,mse:true,manualTimers:true,width:375,
    hold:(_,signal)=>new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}))});
  await new Promise(setImmediate);
  for(let i=0;i<24;i++)c.advance(.25);
  assert.equal(c.requests.at(-1),directMovie);
  c.loaded();c.decoded();
  assert.equal(c.videos.length,1);
  assert.ok(c.classes.has('filming') && !c.audio.paused);
  assert.equal(c.videos[0].currentTime,c.audio.currentTime);
});

test('a browser without a film codec receives an immediate timed scene without delaying music',async()=>{
  const c=camera({mse:false,hls:false,paused:false});
  await new Promise(setImmediate);
  assert.equal(c.frame.dataset.stream,'stills');
  assert.ok(!c.requests.length && !c.audio.paused);
});

test('every seek offset across all four streams resolves to a complete independent group at the right time',()=>{
  const offsets=JSON.parse(movieCode.match(/const seekOffsets = (\{[^\n]+\});/)[1]);
  for(const tier of ['lean','flow','small','wide']){
    assert.equal(offsets[tier].length,47);
    for(const [index,table] of offsets[tier].entries()){
      const group=fs.readFileSync(path.join(root,filmPath,tier,String(index).padStart(2,'0')+'.m4s'));
      const [a,b]=segmentTimes(group);
      assert.equal(table.length,Math.ceil((b-a)/2)-1);
      for(const [j,offset] of table.entries()){
        assert.equal(group.toString('ascii',offset+4,offset+8),'sidx');
        assert.deepEqual(segmentTimes(group.subarray(offset)),[a+2*(j+1),b]);
      }
    }
  }
});

test('a paused scrub on a thin link fetches only the last key and supports a full response',async()=>{
  for(const serveRanges of [true,false,'invalid']){
    const c=camera({mse:true,manualTimers:true,network:{downlink:.5},serveRanges});
    c.skip(12.5);
    await new Promise(setImmediate);
    if(serveRanges==='invalid') {
      assert.equal(c.parts.length,0);
      c.advance(.21);
      await new Promise(setImmediate);
    }
    assert.equal(c.requestedRanges.length,1);
    assert.equal(c.requestedRanges[0][0],filmRoot+'lean/02.m4s');
    assert.deepEqual(c.parts[0],[serveRanges===true?12:8,14]);
    assert.equal(c.audio.currentTime,c.videos[0].currentTime);
    c.decoded();
    c.skip(9);
    await new Promise(setImmediate);
    assert.ok(c.parts.some(([a,b])=>a===8 && b===14));
    assert.equal(c.videos[0].currentTime,9);
    assert.ok(c.audio.paused && c.videos[0].paused);
  }
});

test('a running weak-link jump avoids spending the next verse fetching expired footage',async()=>{
  const c=camera({mse:true,paused:false,network:{downlink:.5},serveRanges:true});
  await new Promise(setImmediate);
  c.skip(216.5);
  await new Promise(setImmediate);
  assert.ok(c.parts.some(([a,b])=>a===218 && b===224));
  c.advance(1.6);
  c.decoded();
  assert.ok(c.classes.has('filming') && !c.videos[0].paused);
  assert.equal(c.audio.currentTime,c.videos[0].currentTime);
});

test('the visible poster primes only two seconds and never starts audio or overrides motion settings',async()=>{
  for (const policy of ['ready','hidden','reduced','save','native','away']) {
    const poster=new EventTarget();
    const c=camera({mse:policy!=='native',ready:0,poster,reduced:policy==='reduced',saveData:policy==='save'});
    if (policy==='hidden') c.doc.hidden=true;
    if (policy==='away') c.view(false);
    c.event(poster,'load');
    await new Promise(setImmediate);
    assert.ok(c.audio.paused && !c.classes.has('filming'));
    if(policy==='ready') {
      assert.deepEqual(c.parts,[[0,2]]);
      c.event(c.button,'pointerdown');
      c.play();
      c.audio.readyState=4;
      c.event(c.audio,'loadeddata');
      await new Promise(setImmediate);
      assert.equal(c.requests.filter(p=>p.endsWith('00.m4s')).length,1);
      assert.ok(c.classes.has('filming') && c.parts.length>1);
    } else assert.equal(c.requests.length,0);
  }
});

test('a cold 30 fps seek uses the exact key and keeps one decoder when ranges are ignored',async()=>{
  for(const width of [390,1280]) for(const serveRanges of [true,false]) {
    const c=camera({mse:true,paused:true,width,serveRanges});
    c.skip(114.25);
    await new Promise(setImmediate);
    const size=width===390?'small':'wide';
    assert.equal(c.requestedRanges[0][0],filmRoot+size+'/19.m4s');
    assert.deepEqual(c.parts[0],[serveRanges?114:110,116]);
    c.decoded();
    assert.equal(c.videos[0].currentTime,114.25);
    c.skip(110.5);
    await new Promise(setImmediate);
    assert.equal(c.videos.length,1);
    assert.equal(c.videos[0].currentTime,110.5);
    assert.equal(c.requestedRanges.length,1);
  }
});

test('a scrub landing on a later group rejoins once on the song clock',async()=>{
  const c=camera({paused:false,mse:true});
  await new Promise(setImmediate);
  const v=c.videos[0];
  v.videoWidth=2904;
  c.skip(38.05);
  await new Promise(setImmediate);
  assert.equal(c.seeks.at(-1),38.05);
  v.currentTime=41.05; // Decoder reports a picture three seconds too far ahead.
  const calls=c.seeks.length;
  c.decoded();
  await new Promise(setImmediate);
  assert.equal(c.seeks.length,calls);
  c.advance(.25);
  assert.equal(v.playbackRate,1);
  assert.equal(c.seeks.length,calls);
  c.advance(.25);
  assert.equal(c.seeks.length,calls+1);
  assert.ok(c.seeks.at(-1)>=38.55 && c.seeks.at(-1)<=38.8);
  c.advance(.135);
  c.decoded();
  for(let j=0;j<15;j++)c.advance(.25);
  assert.equal(c.seeks.length,calls+1);
  assert.ok(Math.abs(v.currentTime-c.audio.currentTime)<1/30);
  assert.equal(c.audio.playbackRate,1);
  assert.equal(c.videos.length,1);
});

test('a transient post-scrub timestamp cannot force a second seek',async()=>{
  const c=camera({paused:false,mse:true});
  await new Promise(setImmediate);
  const v=c.videos[0];
  v.videoWidth=2904;
  c.skip(38.5);
  await new Promise(setImmediate);
  v.currentTime=41.5;
  c.decoded();
  v.currentTime=38.5; // The first displayed frame corrects the provisional clock.
  c.decoded();
  await new Promise(setImmediate);
  const calls=c.seeks.length;
  for(let j=0;j<12;j++)c.advance(.25);
  assert.equal(c.seeks.length,calls);
  assert.equal(v.playbackRate,1);
  c.audio.paused=true;
  c.event(c.audio,'pause');
  c.skip(27.06);
  await new Promise(setImmediate);
  assert.equal(c.seeks.at(-1),27.06);
});

test('wrong-group recovery can use a nearby buffered independent frame',async()=>{
  const c=camera({paused:false,mse:true});
  await new Promise(setImmediate);
  const v=c.videos[0];
  v.videoWidth=2904;
  c.skip(181);
  await new Promise(setImmediate);
  v.currentTime=183;
  const calls=c.seeks.length;
  c.decoded();
  await new Promise(setImmediate);
  c.advance(.5);
  assert.equal(c.seeks.length,calls);
  c.advance(.4);
  assert.ok(c.seeks.at(-1)>=182 && c.seeks.at(-1)<182.1);
  c.advance(.135);
  c.decoded();
  c.advance(.25);
  assert.equal(c.seeks.length,calls+1);
  assert.equal(v.currentTime,c.audio.currentTime);
});

test('persistent mobile drift is corrected once when the decoder ignores rate changes',async()=>{
  const c=camera({paused:false,t:4});
  c.loaded();c.decoded();
  await new Promise(setImmediate);
  const v=c.videos[0];
  c.audio.currentTime+=.31;
  for(let i=0;i<34;i++){
    if(c.seeks.length===1)v.playbackRate=1;
    c.advance(.25);
    if(v.seeking){
      c.advance(.135);
      c.decoded();
    }
  }
  assert.equal(c.seeks.length,2);
  assert.equal(v.playbackRate,1);
  assert.ok(Math.abs(v.currentTime-c.audio.currentTime)<.1);
  assert.equal(c.audio.playbackRate,1);
  assert.equal(c.videos.length,1);
});

test('a temporary decoder slowdown can return to 30 fps after clean frames and real headroom',async()=>{
  for(const laboured of [false,true]){
    let c,frames=0,drops=0;
    c=camera({mse:true,paused:false,width:375,hold:async path=>{
      if(c && path.includes('/flow/'))c.advance(.09);
    }});
    const v=c.videos[0];
    v.getVideoPlaybackQuality=()=>({totalVideoFrames:frames,droppedVideoFrames:drops});
    await new Promise(setImmediate);
    for(let i=0;i<54;i++){
      frames+=27;
      if(laboured || i===1 || i===2)drops+=5;
      c.advance(1.8);
      await new Promise(setImmediate);
    }
    const low=c.requests.findIndex(path=>path.includes('/flow/'));
    assert.ok(low>0);
    assert.equal(c.requests.slice(low+1).some(path=>path.includes('/small/')),!laboured);
    assert.equal(c.videos.length,1);
    assert.deepEqual(c.seeks,[]);
  }
});

test('a mobile decoder returning a timestamp past the film recovers on the same song clock',async()=>{
  const c=camera({paused:false,t:19,mp4:true});
  c.loaded();c.decoded();
  const v=c.videos[0];
  await new Promise(setImmediate);
  c.skip(270.25);
  v.currentTime=279.15;
  c.decoded();
  assert.equal(c.requests.at(-1),directMovie);
  c.loaded();c.decoded();
  assert.equal(v.currentTime,270.25);
  assert.ok(c.classes.has('filming') && !c.audio.paused && !v.paused);
});

test('video is automatic on every transport and can be disabled before Play',async()=>{
  for (const opts of [{mse:true},{mse:true,hd:false},{hls:true},{hls:false,mp4:true}]){
    const c=camera(opts);
    assert.equal(c.toggle['aria-pressed'],'true');
    assert.equal(c.frame.dataset.video,'on');
    assert.equal(c.toggle.title,'Turn video off');
    c.event(c.toggle,'click');
    assert.equal(c.toggle['aria-pressed'],'false');
    assert.equal(c.frame.dataset.video,'off');
    assert.equal(c.toggle.title,'Turn video on');
    assert.equal(c.audio.paused,true);
    c.event(c.button,'pointerdown');
    c.play();c.skip(116.4);
    await new Promise(setImmediate);
    assert.equal(c.requests.length,0);
    c.event(c.toggle,'click');
    await new Promise(setImmediate);
    if(!opts.mse)c.loaded();
    c.decoded();
    assert.equal(c.audio.currentTime,116.4);
    assert.equal(c.audio.paused,false);
    assert.equal(c.videos[0].currentTime,116.4);
    assert.equal(c.videos[0].paused,false);
    if(opts.mse)assert.equal(c.requests[1],filmRoot+(opts.hd===false?'small':'wide')+'/20.m4s');
    assert.ok(c.classes.has('filming'));
    c.event(c.toggle,'click');
    assert.equal(c.videos[0].paused,true);
    assert.ok(!c.classes.has('filming'));
    assert.equal(c.audio.paused,false);
  }
});
test('switching the picture off cancels an opening or paused seek without stale appends',async()=>{
  for (const t of [0,117.8]){
    let release,signal;
    const c=camera({mse:true,t,paused:!!t,serveRanges:true,hold:(url,abort)=>{
      if(signal)return;
      signal=abort;
      return new Promise(r=>{release=r});
    }});
    if(!t)c.play();
    await new Promise(setImmediate);
    assert.ok(signal && !signal.aborted);
    c.event(c.toggle,'click');
    assert.ok(signal.aborted);
    release();await new Promise(setImmediate);
    assert.equal(c.parts.length,0);
    assert.equal(c.audio.currentTime,t);
    assert.equal(c.audio.paused,!!t);
    c.event(c.toggle,'click');
    await new Promise(setImmediate);
    c.decoded();
    assert.equal(c.videos.length,1);
    assert.equal(c.videos[0].currentTime,t);
    assert.equal(c.videos[0].paused,!!t);
    assert.equal(c.audio.paused,!!t);
  }
});
test('the motion preference supplies a default until the listener chooses video',()=>{
  const c=camera();
  c.media.matches=true;c.event(c.media,'change');
  assert.equal(c.frame.dataset.video,'off');
  c.event(c.toggle,'click');
  c.event(c.media,'change');
  assert.equal(c.frame.dataset.video,'on');
});
test('a silent segment server gives way to a single progressive movie on the same song',async()=>{
  const signals=[];
  const c=camera({paused:false,mse:true,mp4:true,manualTimers:true,hold:(url,signal)=>{
    signals.push(signal);
    return new Promise(()=>{});
  }});
  await new Promise(setImmediate);
  for(let i=0;i<8;i++)c.advance(.25);
  assert.ok(signals.length && signals.every(s=>s.aborted));
  assert.ok(c.requests.at(-1).endsWith('.mp4'));
  c.loaded();c.decoded();
  assert.ok(c.classes.has('filming'));
  assert.equal(c.videos[0].currentTime,2);
  assert.equal(c.audio.currentTime,2);
  assert.ok(!c.audio.paused);
});
test('a fast connection discovered after the intro can skip both compressed tiers',async()=>{
  const resources=[];
  const c=camera({mse:true,t:116,paused:false,width:1536,network:{downlink:.5},resources,
    hold:async url=>{
      const bytes=fs.statSync(path.join(root,url.slice('music-video/'.length))).size;
      const startTime=(c.audio.currentTime-116)*1000;
      await Promise.resolve();
      const delay=55+bytes/3000;
      c.advance(delay/1000);
      resources.push({name:'https://example.org/'+url,encodedBodySize:bytes,
        transferSize:bytes+300,startTime,responseStart:startTime+55,responseEnd:startTime+delay});
    }});
  await new Promise(setImmediate);
  assert.ok(c.requests[1].includes('/lean/'));
  assert.ok(c.requests.some(r=>r.includes('/wide/')),'late active Wi-Fi stays sharp');
  assert.equal(c.videos.length,1);
  assert.equal(c.audio.paused,false);
});

test('composition delay at a closed key never repeats a paused opener or seek group',async()=>{
  for(const t of [0,2,116,122]){
    const c=camera({mse:true,paused:true,t,poster:{complete:true,naturalWidth:2904},
      compositionLead:2/30,hold:url=>{
        if(c.requests.length>3)return new Promise(()=>{});
      }});
    await new Promise(setImmediate);
    assert.equal(c.parts.length,1);
    assert.equal(c.requests.filter(u=>u.endsWith('.m4s')).length,1);
    assert.ok(c.audio.paused);
    c.play();
    await new Promise(setImmediate);
    const url=c.requests[1];
    assert.equal(c.requests.filter(u=>u===url).length,1);
  }
});
test('concurrent same-page transfers inform the very first movie request',async()=>{
  const primary={name:'https://example.org/music-video/player.js',transferSize:150300,
    encodedBodySize:150000,responseStart:-250,responseEnd:0};
  const poster={...primary,name:'https://example.org/music-video/assets/coast-hd.avif',
    encodedBodySize:140000,responseStart:-500};
  for(const [other,size] of [
    [poster,'wide'],[{...poster,transferSize:0},'small'],
    [{...poster,responseEnd:-300},'small'],[{...poster,encodedBodySize:5000},'small']
  ]){
    const c=camera({mse:true,paused:false,resources:[primary,other]});
    await new Promise(setImmediate);
    assert.equal(c.requests[1],filmRoot+size+'/00.m4s');
  }
});


test('a hidden cover gives a moving movie time to build a reserve only while it is visible',()=>{
  for (const exit of ['ready','off','pause','stall','max']) {
    const {image,feature,frame,tick,video}=printPage({connection:{downlink:.5}});
    const film={paused:false,currentTime:1,buffered:ranges([[2/30,2]])};
    frame.classList.contains=q=>q==='filming';
    frame.querySelector=q=>q==='.coast-film'?film:null;
    feature.paused=false;
    feature.dispatchEvent(new Event('play'));
    feature.dispatchEvent(new Event('playing'));
    tick(1800);
    assert.equal(image.src,undefined);
    if(exit==='ready')film.buffered=ranges([[2/30,5]]);
    if(exit==='off')video('off');
    if(exit==='pause')feature.dispatchEvent(new Event('pause'));
    if(exit==='stall')film.paused=true;
    if(exit==='max')tick(16300);
    tick(400);
    assert.match(image.currentSrc,/economy\.avif\?v=[\da-f]{12}$/);
  }
});
