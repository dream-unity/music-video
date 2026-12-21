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

test('the print becomes visible only once, after its primary or backup image loads', () => {
  const loader = mount('Print');
  for (const compact of [false, true]) {
    const children = ['large','small'].map(src => Object.assign(new EventTarget(), {
      src, style: {}, getAttribute(name) { return this[name]; }
    }));
    let image;
    const slot = {content: {children}, replaceWith(node) { image = node; }};
    const hint = {getAttribute: () => compact ? 'small' : 'large'};
    const classList = {contains: () => false};
    require('node:vm').runInNewContext(loader, {
      document: {getElementById: id => id === 'coast-images' ? slot : hint, documentElement: {classList}},
      window: {innerWidth: compact ? 1400 : 390}
    });
    assert.equal(image.src, compact ? 'small' : 'large');
    assert.equal(image.loading, 'eager');
    assert.equal(image.fetchPriority, 'high');
    assert.equal(image.style.opacity, undefined);
    if (compact) {
      image.dispatchEvent(new Event('error'));
      assert.equal(image.src, 'large');
      assert.equal(image.style.opacity, undefined);
    }
    image.dispatchEvent(new Event('load'));
    assert.equal(image.style.opacity, '1');
  }
});

// Run the actual online script with independent media clocks. Decode latency,
// visibility and asynchronous SourceBuffer updates can each race an audio seek.
test('the preview stays mounted until the browser has decoded the full image', async()=>{
  let finish,printed=false;
  const image=Object.assign(new EventTarget(),{
    style:{},getAttribute(){return 'large'},
    parentElement:{classList:{add(k){printed=k==='printed';}}},
    decode(){return new Promise(resolve=>{finish=resolve})}
  });
  const slot={content:{children:[image,{getAttribute(){return 'backup'}}]},replaceWith(){}};
  const document={documentElement:{classList:{contains:()=>false}},
    getElementById:key=>key==='coast-images'?slot:{getAttribute:()=>'large'}};
  require('node:vm').runInNewContext(mount('Print'),{document,window:{}});
  image.dispatchEvent(new Event('load'));
  assert.equal(printed,false);
  finish();
  await new Promise(setImmediate);
  assert.equal(printed,true);
  assert.equal(image.style.opacity,'1');
});

const movieCode = mount('Film');
const duration=8300/30;
const filmPath='assets/film/b2fa161b098f/';
const filmRoot='music-video/'+filmPath;
const smallPlaylist=filmRoot+'small/index.m3u8?v=2';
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
    mse=false,hd=true,hls=true,hold,stream,mediaCapabilities,network={},fail,quota,manualTimers=false}={}) {
  const event=(el,name)=>el.dispatchEvent(new Event(name));
  const element=(props={})=>Object.assign(new EventTarget(),{setAttribute(){},append(){}},props);
  const choice=element({checked:false}), button=element(), home=element({hidden:false});
  const classes=new Set(), frame=element({classList:{add:c=>classes.add(c),contains:c=>classes.has(c),
    remove:(...cs)=>cs.forEach(c=>classes.delete(c))}});
  const media=element({matches:reduced}), doc=element(), win=element({matchMedia:()=>media,devicePixelRatio:deviceScale});
  const audio=element({id:'site-song',paused,currentTime:t,readyState:ready,playbackRate:1,
    parentElement:{querySelector:s=>s==='.nature-play'?button:choice}});
  const videos=[], requests=[], seeks=[], parts=[], trims=[], headers=[], codecs=[], finishes=[];
  const connection=element({saveData,...network});
  let now=0, visibility, clock=0, v, buffer;
  doc.documentElement={classList:{contains:()=>false}};
  doc.querySelector=()=>frame;
  doc.getElementById=name=>name==='site-song'?audio:home;
  doc.createElement=tag=>{
    assert.equal(tag,'video');
    v=element({paused:true,playbackRate:1,readyState:0,buffered:ranges([[0,duration]]),
      canPlayType:()=> hls?'maybe':'',play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}});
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
          const end=data.indexOf('styp')-4;
          assert.ok(end>0,'the embedded header precedes the first fragment');
          headers.push(data.subarray(0,end));
        }
        first=false;
        parts.push(segmentTimes(data));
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
  const fetch=async (url,options)=>{
    requests.push(url);
    assert.equal(options.mode,'same-origin');
    if (hold) await hold(url,options.signal);
    options.signal.throwIfAborted();
    assert.ok(url.startsWith(filmRoot));
    assert.equal(options.redirect, 'error');
    if (fail?.(url,options)) return {ok:false,status:503};
    const data=fs.readFileSync(path.join(root,url.slice('music-video/'.length).split('?')[0]));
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
    IntersectionObserver:win.IntersectionObserver,MediaSource:win.MediaSource,URL,AbortController,fetch,atob,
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
  return {videos,requests,classes,choice,button,doc,win,audio,event,loaded,decoded,skip,play,seeks,advance,parts,trims,headers,codecs,connection,finishes,
    view:value=>visibility([{isIntersecting:value}])};
}

test('pressing Play primes just the opening on a ready connection without starting the song',async ()=>{
  for (const opts of [{ready:0},{ready:1},{saveData:true},{reduced:true},{}]) {
    const c=camera({mse:true,...opts});
    c.event(c.button,'pointerdown');
    c.event(c.button,'focus');
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(c.audio.paused);
    assert.ok(!c.classes.has('filming'));
    assert.deepEqual(c.requests.filter(path=>path.startsWith('music-video/assets/film/')).sort(),
      Object.keys(opts).length ? [] : [filmRoot+'wide/00.m4s']);
  }
});

test('both 1080p streams respect display size and Data Saver even with stale network estimates',async ()=>{
  for (const [width,deviceScale,saveData,size] of [
    [390,1,false,'small'],[390,3,false,'small'],[768,2,false,'wide'],
    [1280,1.2,false,'wide'],[1536,1,true,'small']
  ]) {
    const c=camera({width,deviceScale,saveData,mse:true,paused:false,network:{effectiveType:'3g',downlink:.7}});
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
    [[player],'small'],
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
  assert.deepEqual(c.headers,[headerFor('wide'),headerFor('small')]);
  assert.equal(c.requests[before],filmRoot+'small/04.m4s');
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.seeks,[]);
  assert.ok(!c.videos[0].paused && !c.audio.paused);
  c.connection.saveData=false;
  c.event(c.connection,'change');
  for(let i=0;i<4;i++){
    c.advance(6);
    await new Promise(setImmediate);
  }
  assert.deepEqual(c.headers,[headerFor('wide'),headerFor('small'),headerFor('wide')]);
  assert.equal(c.videos.length,1);
  assert.deepEqual(c.seeks,[]);
});

test('film prioritises the soundtrack on cold play and defers the small stream until audio is ready',()=>{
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
  assert.deepEqual(c.requests,[smallPlaylist]);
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
  c.choice.checked=true;c.event(c.choice,'change');c.loaded();
  const v=c.videos[0];
  await new Promise(setImmediate);
  c.view(false);assert.ok(v.paused);
  c.skip(87);assert.equal(c.seeks.length,0);
  c.view(true);c.decoded();assert.equal(v.currentTime,87);
  await new Promise(setImmediate);
  c.doc.hidden=true;c.event(c.doc,'visibilitychange');assert.ok(v.paused);
  c.doc.hidden=false;c.event(c.doc,'visibilitychange');assert.ok(!v.paused);
  c.choice.checked=false;c.event(c.choice,'change');
  assert.ok(v.paused);assert.ok(!c.audio.paused);
});

test('film failures lower the bitrate once and leave the audio running',()=>{
  const c=camera({paused:false,t:30});
  const v=c.videos[0];
  for(let i=0;i<3;i++){v.error={};c.event(v,'error');c.event(c.audio,'timeupdate')}
  assert.deepEqual(c.requests,[adaptivePlaylist,smallPlaylist]);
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
  for (const saveData of [false,true]) {
    let deliver;
    const first=(saveData?'small':'wide')+'/00.m4s';
    const c=camera({mse:true,paused:false,saveData,stream(url,data) {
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
      [filmRoot+first,filmRoot+'small/01.m4s']);
    assert.ok(!c.audio.paused && c.videos[0].paused);
    c.advance(1.6);
    c.decoded();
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
  assert.deepEqual(fragments().slice(0,2),[filmRoot+'wide/00.m4s',filmRoot+'small/01.m4s']);
  assert.ok(!fragments().includes(filmRoot+'small/00.m4s'));
  assert.deepEqual(c.parts[0],[2,8]);
  assert.deepEqual(c.headers,[headerFor('small')]);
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
  assert.equal(fragments()[before],filmRoot+'small/00.m4s');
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
    ['wide/00.m4s','wide/01.m4s','wide/02.m4s','small/02.m4s'].map(p=>filmRoot+p));
  assert.deepEqual(c.headers,[headerFor('wide'),headerFor('small')]);
  assert.deepEqual(c.parts.slice(0,3),[[0,2],[2,8],[8,14]]);
  assert.deepEqual(c.seeks,[]);
  assert.equal(c.requests.filter(r=>r==='blob:movie').length,1);
  assert.equal(c.videos.length,1);
  assert.ok(c.classes.has('filming') && !v.paused && !c.audio.paused);
  assert.equal(v.currentTime,.94);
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

test('both film playlists and their silent MP4 fragments cover all 8300 frames without gaps',()=>{
  const master=fs.readFileSync(path.join(root,filmPath,'adaptive.m3u8'),'utf8');
  const variants=master.split(/\r?\n/).filter(line=>line && !line.startsWith('#'));
  assert.deepEqual(variants.sort(),['small/index.m3u8?v=2','wide/index.m3u8?v=2']);
  const headers=JSON.parse(movieCode.match(/const headers = (\{[^\n]+\});/)[1]);
  for(const size of ['small','wide']) {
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
    assert.ok(master.includes('RESOLUTION='+coded+'x1080,FRAME-RATE=30.000'));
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
      assert.equal(revision,'');
      const bytes=fs.readFileSync(path.join(dir,name));
      assert.ok(bytes.includes('moof')&&bytes.includes('mdat'));
      for(let p=0;p<bytes.length;) {
        const span=bytes.readUInt32BE(p);
        assert.ok(span>=8 && p+span<=bytes.length);
        if(bytes.toString('ascii',p+4,p+8)==='moof'){
          const trun=bytes.indexOf('trun',p);
          assert.ok(trun>p && trun+12<=p+span);
          const samples=bytes.readUInt32BE(trun+8);
          assert.equal(samples,Math.min(60,8300-frames));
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
    assert.equal(frames,8300);
    assert.equal(keys,139);
    assert.equal(Math.round(clock*30),frames);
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

test('only local numbered film segments in the two published variants can be fetched', () => {
  assert.ok(movieCode.includes("mode:'same-origin'") && movieCode.includes("redirect:'error'"));
  assert.ok(movieCode.includes("const filmRoot = '" + filmRoot + "';"));
  assert.ok(movieCode.includes("!['small','wide'].includes(s.size)"));
  assert.ok(movieCode.includes(String.raw`!/^\d{2}\.m4s$/.test(file)`));
  assert.equal(movieCode.match(/\bfetch\(/g).length,1);
  assert.ok(movieCode.includes("fetch(filmRoot + s.size + '/' + file, {"));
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
  assert.deepEqual(c.requests,[adaptivePlaylist,smallPlaylist]);
  c.advance(.3);
  assert.equal(c.requests.length,2);
  c.advance(1.2);
  assert.deepEqual(c.requests,[adaptivePlaylist,smallPlaylist,smallPlaylist]);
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
  c.advance(1.8);
  assert.ok(c.classes.has('filming'));
  c.advance(1.3);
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
  assert.deepEqual(c.requests,[adaptivePlaylist,smallPlaylist]);
  c.loaded();c.decoded();
  assert.equal(v.currentTime,39.5);
  assert.ok(!c.audio.paused && !v.paused);
});

test('when the 1080p stream falls behind, skip obsolete bytes and reconnect on a future keyframe',async ()=>{
  let deliver,signal;
  const c=camera({mse:true,hls:false,width:390,paused:false,t:2.1,stream(url,data,abort){
    if(!url.endsWith('01.m4s'))return;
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
  assert.equal(c.parts[0][0],8);
  assert.ok(!c.audio.paused && c.videos[0].paused);
  c.advance(4.1);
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
