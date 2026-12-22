'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { source, mount } = require('./player-source.cjs');
const loader = mount('Song');
const primary = source.match(/data-stream="([^"]+)"/)[1];
const backup = source.match(/<audio[^>]+data-src="([^"]+)"/)[1];
const lite = source.match(/<audio[^>]+data-lite="([^"]+)"/)[1];
const asset = path => require('node:path').join(__dirname,'..',path.replace(/^music-video\//,''));
const fileSize = path => require('node:fs').statSync(asset(path)).size;
const recordingBytes = fileSize(lite);
const fire = (el, type) => el.dispatchEvent(new Event(type));

// Run the actual browser player. A decoder can settle a play() promise and
// dispatch media events in separate tasks, even after a pause or a new tap.
function player({online = true, saveData = false, loading = false, latency = 0, rtt, effectiveType = '4g',
    downlink, resources = [], ordinaryGet = false, MediaSource, frame} = {}) {
  let now = 100, serial = 0;
  const timers = new Map();
  function tick(ms) {
    const end = now + ms;
    for (;;) {
      const next = [...timers.values()].sort((a,b) => a.at-b.at)[0];
      if (!next || next.at > end) break;
      now = Math.max(now,next.at); // A delayed timer observes the current clock.
      timers.delete(next.id);
      next.fn();
    }
    now = end;
  }
  const timeout = (fn, ms) => {
    const id = ++serial;
    timers.set(id, {id,fn,at:now + Math.max(1,ms || 0)});
    return id;
  };
  function element() {
    const attrs = new Map();
    return Object.assign(new EventTarget(), {
      textContent:'', classList:{toggle(){}}, style:{setProperty(){}},
      setAttribute:(k,v) => attrs.set(k,String(v)),
      getAttribute:k => attrs.get(k) ?? null,
      removeAttribute:k => attrs.delete(k)
    });
  }
  const window = element(), document = element(), panel = element(), details = element();
  const toggle = element(), error = element(), clock = element(), seek = element();
  const navigator = {onLine:online, connection:{saveData,effectiveType,downlink,rtt}};
  if (frame) {
    document.querySelector = name => name === '.coast-frame' ? frame : null;
    window.MutationObserver = class {
      constructor(callback) { this.callback = callback; }
      observe(target, {attributeFilter}) {
        target.notify = name => { if (!name || attributeFilter.includes(name)) this.callback(); };
      }
      disconnect() { delete frame.notify; }
    };
  }
  const requests = [];
  const downloads = [], revoked = [];
  if (ordinaryGet) Object.assign(window,{
    AbortController, MediaSource, Blob,
    URL:{
      createObjectURL:()=>'blob:local/true-nature',
      revokeObjectURL:url=>revoked.push(url)
    },
    fetch:(path,options)=>new Promise((resolve,reject)=>{
      downloads.push({
        path,options,reject,respond:resolve,
        finish(status=200,type='audio/mpeg',size=fileSize(path)) {
          resolve({status,blob:async()=>({type,size})});
        }
      });
    })
  });
  const audio = Object.assign(element(), {
    id:'site-song', dataset:{stream:primary, src:backup, lite}, preload:'metadata',
    paused:true, ended:false, seeking:false, readyState:0, duration:NaN,
    currentTime:0, error:null, buffered:{length:0},
    play() {
      this.paused = false;
      return new Promise((resolve,reject) => {
        requests.push({src:this.src, resolve, reject:name => reject(new DOMException('Playback failed',name))});
      });
    },
    pause() { this.paused = true; },
    load() {
      Object.assign(this,{paused:true, readyState:0, currentTime:0, duration:NaN, error:null});
    }
  });
  Object.defineProperty(audio,'src',{
    get() { return this.getAttribute('src') || ''; },
    set(path) { this.setAttribute('src',path); this.load(); }
  });
  if (loading) audio.networkState = 2;
  window.Audio = class {
    constructor() { assert.fail('a second player must never compete for audio'); }
  };
  seek.max = 276.67;
  seek.parentElement = element();
  panel.querySelector = key => ({
    '#site-song':audio, button:toggle, '.nature-track input':seek,
    '.nature-clock':clock, '.nature-error':error
  })[key];
  panel.closest = () => details;
  const source = {
    parentElement:panel, isConnected:true, content:{querySelector:() => audio},
    replaceWith() { this.isConnected = false; }
  };
  document.getElementById = id => id === 'site-song-source' ? source : null;
  const env = {document, navigator, location:{hash:''}, performance:{now:() => now,
    getEntriesByType:key=>key==='resource'?resources:[{responseStart:latency+10,requestStart:10}]},
    setTimeout:timeout,clearTimeout:id => timers.delete(id)};
  vm.runInNewContext(loader,{...env,window:Object.assign(window,env)});
  return {
    audio, requests, downloads, revoked, tick, error, details, seek, panel,
    freeze(ms) { now += ms; }, // background time with timer delivery suspended
    show(persisted) { window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted})); },
    visibility(hidden) { document.hidden = hidden; fire(document,'visibilitychange'); },
    tap:() => fire(toggle,'click'),
    label:() => toggle.getAttribute('aria-label'),
    busy:() => toggle.getAttribute('aria-busy') === 'true',
    network(on) { navigator.onLine = on; fire(window,on ? 'online' : 'offline'); },
    metadata() { audio.duration = 276.672; audio.readyState = 1; fire(audio,'loadedmetadata'); },
    playing() { audio.readyState = 4; fire(audio,'playing'); requests.at(-1).resolve(); },
    fail() { audio.error = {code:2}; fire(audio,'error'); }
  };
}

test('first tap calls play synchronously, including when data saving is on', () => {
  for (const saveData of [true,false]) {
    const p = player({saveData});
    assert.equal(p.requests.length,0);
    p.tap();
    assert.deepEqual(p.requests.map(r => r.src),[saveData?lite:primary]);
    p.metadata();
    p.playing();
    assert.equal(p.busy(),false);
    assert.equal(p.label(),'Pause True Nature');
  }
});

test('a failed metadata preload goes straight to the other copy in the play gesture', () => {
  const p = player();
  assert.equal(p.audio.src,primary);
  p.fail();
  assert.equal(p.requests.length,0);
  p.tap();
  assert.deepEqual(p.requests.map(r=>r.src),[backup]);
  p.metadata();
  p.playing();
  assert.equal(p.busy(),false);
  assert.equal(p.error.textContent,'');
});

test('a silent first request on responsive Wi-Fi recovers once, without cutting off a slow handshake', () => {
  for (const alreadyWaiting of [0,2500]) {
    const p = player({loading:true,rtt:50});
    p.tick(alreadyWaiting);
    p.tap();
    if (!alreadyWaiting) {
      p.tick(2000);
      assert.equal(p.audio.src,primary);
      p.tick(200);
    }
    assert.deepEqual(p.requests.map(r=>r.src),alreadyWaiting ? [backup] : [primary,backup]);
    p.metadata();
    p.playing();
    assert.equal(p.busy(),false);
  }
  for (const timing of [{latency:1300,rtt:50},{rtt:1000}]) {
    const p = player({loading:true,...timing});
    p.tap();
    p.tick(5400);
    p.metadata();
    p.playing();
    assert.deepEqual(p.requests.map(r=>r.src),[primary]);
  }
});

test('a slow primary header retains the original play gesture without a competing download', () => {
  const p = player({loading:true,latency:1300});
  p.tap();
  p.tick(2400);
  p.show(false);
  p.tick(2700);
  assert.equal(p.audio.src,primary);
  p.metadata();
  p.playing();
  p.audio.currentTime=1;
  p.tick(1500);
  assert.equal(p.busy(),false);
  assert.deepEqual(p.requests.map(r=>r.src),[primary]);
});

test('a completely stalled preload switches during the tap, but a suspended preload resumes', () => {
  for (const state of [1,2]) {
    const p = player({loading:true});
    p.audio.networkState=state;
    p.tick(8000);
    p.tap();
    assert.deepEqual(p.requests.map(r=>r.src),[state===2 ? backup : primary]);
    p.metadata();
    p.playing();
    assert.equal(p.busy(),false);
  }
});

test('startup deadline counts time already spent waiting for the audio header', () => {
  const p=player({loading:true});
  p.tick(2000);
  p.tap();
  p.tick(5500);
  assert.deepEqual(p.requests.map(r=>r.src),[primary]);
  p.tick(300);
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
  p.metadata();
  p.playing();
  assert.equal(p.busy(),false);
});

test('an arriving header protects the decoder while it reads its first packets', () => {
  const p=player({loading:true});
  p.tap();
  p.tick(7550);
  p.metadata();
  p.tick(350);
  p.playing();
  assert.deepEqual(p.requests.map(r=>r.src),[primary]);
  assert.equal(p.busy(),false);
});

test('pausing cancels the original startup deadline without losing a pending request', () => {
  const p = player({loading:true});
  p.tap();
  p.tick(2200);
  p.tap();
  p.tick(650);
  p.tap();
  p.tick(650);
  assert.deepEqual(p.requests.map(r=>r.src),[primary,primary]);
  p.metadata();
  p.playing();
  assert.equal(p.busy(),false);
});

test('one decoder has a bounded startup deadline even when both files time out', () => {
  for (const saveData of [false,true]) {
    const p = player({loading:true,saveData,effectiveType:'3g'});
    p.tap();
    p.tick(20000);
    assert.deepEqual(p.requests.map(r=>r.src),[lite,primary]);
    assert.equal(p.audio.paused,true);
    assert.equal(p.busy(),false);
  }
});

test('early interaction warms one stream without sound and respects data saver', () => {
  for (const saveData of [false,true]) {
    const p=player({saveData});
    fire(p.panel,'touchstart');
    fire(p.panel,'pointerdown');
    assert.equal(p.audio.preload,saveData?'none':'auto');
    assert.equal(p.audio.src,saveData?'':primary);
    assert.equal(p.requests.length,0);
    p.tap();
    assert.deepEqual(p.requests.map(r=>r.src),[saveData?lite:primary]);
  }
});

test('native cancellation of a pending play never starts a second stream', async () => {
  const p=player();
  p.tap();
  p.audio.pause();
  p.requests[0].reject('AbortError');
  await Promise.resolve();
  p.tick(30000);
  assert.equal(p.requests.length,1);
  assert.equal(p.label(),'Play True Nature');
  p.tap();
  assert.deepEqual(p.requests.map(r=>r.src),[primary,primary]);
});

test('an accepted play request without any clock movement still has a recovery deadline', () => {
  const p = player();
  p.tap();
  p.metadata();
  p.playing();
  for (let i=0; i<10; i++) {
    fire(p.audio,'playing');
    p.tick(250);
  }
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
  p.tick(30000);
  assert.equal(p.requests.length,2);
  assert.equal(p.label(),'Play True Nature');
});

test('time updates remove a stale loading indication if the playing event was lost', () => {
  const p = player();
  p.tap();
  p.metadata();
  p.audio.readyState = 3;
  p.audio.currentTime = .1;
  fire(p.audio,'timeupdate');
  assert.equal(p.busy(),false);
  assert.equal(p.label(),'Pause True Nature');
});

test('a frozen page does not lose the original stream to an expired wall clock timeout', () => {
  const p = player();
  p.tap();
  p.metadata();
  p.playing();
  p.visibility(true);
  p.tick(90000);
  assert.equal(p.requests.length,1);
  p.visibility(false);
  p.audio.currentTime = 28.7;
  p.tick(2500);
  assert.equal(p.audio.src,primary);
  p.tick(2500);
  assert.equal(p.audio.src,backup,'detect a silent mid-song freeze after returning');
  p.metadata();
  assert.equal(p.audio.currentTime,28.7);
});

test('a long series of waveform inputs updates the display and coalesces decoder seeks', () => {
  const p = player();
  p.metadata();
  for (let i=1; i<=80; i++) {
    p.seek.value = String(i);
    fire(p.seek,'input');
    assert.equal(+p.seek.value,i);
  }
  assert.equal(p.audio.currentTime,1);
  p.tick(80);
  assert.equal(p.audio.currentTime,80);
  p.seek.value = '113.4';
  fire(p.seek,'input');
  fire(p.seek,'change');
  assert.equal(p.audio.currentTime,113.4,'commit the final value on release, including keyboard use');
  p.tick(200);
  assert.equal(p.audio.currentTime,113.4);
  assert.equal(p.requests.length,0);
});

test('data saving defers the request until an explicit waveform gesture and preserves it on play', () => {
  const p = player({saveData:true});
  assert.equal(p.audio.src,'');
  p.seek.value = '172.1';
  fire(p.seek,'input');
  assert.equal(p.audio.preload,'metadata');
  assert.equal(p.requests.length,0);
  p.metadata();
  p.tap();
  assert.equal(p.audio.currentTime,172.1);
  assert.equal(p.audio.src,lite);
});

test('a stalled decoder with continually arriving bytes cannot keep the player busy forever', () => {
  const p = player();
  p.tap();
  let through = 0;
  p.audio.buffered = {length:1, start:()=>0, end:()=>through};
  for (let i=0; i<120; i++) {
    through += .5;
    p.tick(500);
  }
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
  assert.equal(p.busy(),false);
  assert.equal(p.label(),'Play True Nature');
});

for (const mode of ['silence','repeated waiting events']) {
  test('a hung first load recovers through ' + mode, () => {
    const p = player();
    p.tap();
    for (let i = 0; i < 12 && p.audio.src !== backup; i++) {
      if (mode !== 'silence') fire(p.audio,'waiting');
      p.tick(250);
    }
    assert.deepEqual(p.requests.map(r=>r.src),[primary,backup],'use the alternative within three seconds on a normal connection');
    p.metadata();
    p.playing();
    assert.equal(p.busy(),false);
    assert.equal(p.audio.paused,false);
  });
}

test('a brief wait followed by normal playback does not trigger a source change', () => {
  const p = player();
  p.tap();
  p.metadata();
  p.playing();
  p.audio.currentTime = 11;
  p.audio.readyState = 2;
  fire(p.audio,'waiting');
  p.tick(250);
  p.playing();
  for (let i = 0; i < 60; i++) {
    p.audio.currentTime += .25;
    fire(p.audio,'timeupdate');
    p.tick(250);
  }
  assert.equal(p.requests.length,1);
  assert.equal(p.busy(),false);
  assert.equal(p.audio.paused,false);
});

test('a slow but growing buffer is retained while waiting for the decoder', () => {
  const p = player();
  p.tap();
  p.metadata();
  let through = 0;
  p.audio.buffered = {length:1, start:() => 0, end:() => through};
  for (let i = 0; i < 12; i++) {
    through += .2;
    fire(p.audio,'progress');
    p.tick(500);
  }
  assert.equal(p.requests.length,1,'do not discard downloaded audio');
  p.playing();
  assert.equal(p.busy(),false);
  assert.equal(p.audio.paused,false);
});

test('if the initial stream and fallback both hang, retry is bounded and the next tap works', () => {
  const p = player();
  p.tap();
  p.tick(60000);
  assert.equal(p.requests.length,2);
  assert.equal(p.requests.at(-1).src,backup);
  assert.equal(p.busy(),false);
  assert.equal(p.label(),'Play True Nature');
  assert.ok(p.error.textContent);
  p.tap();
  assert.equal(p.requests.at(-1).src,primary);
  p.metadata();
  p.playing();
  assert.equal(p.error.textContent,'');
  assert.equal(p.audio.paused,false);
});

test('pause while loading wins over stale playback events and rejection', async () => {
  const p = player();
  p.tap();
  p.tap();
  fire(p.audio,'playing');
  p.requests[0].reject('AbortError');
  await Promise.resolve();
  p.tick(30000);
  assert.equal(p.audio.paused,true);
  assert.equal(p.requests.length,1);
  assert.equal(p.label(),'Play True Nature');
  assert.equal(p.busy(),false);
  assert.equal(p.error.textContent,'');
});

test('an old pause event and play rejection cannot cancel a later tap', async () => {
  const p = player();
  p.tap();
  p.tap();
  p.tap();
  p.metadata();
  p.playing();
  fire(p.audio,'pause');
  p.requests[0].reject('AbortError');
  await Promise.resolve();
  assert.equal(p.requests.length,2);
  assert.equal(p.audio.paused,false);
  assert.equal(p.audio.src,primary);
  assert.equal(p.error.textContent,'');
});

test('a failed media request and its rejected promise share a single recovery', async () => {
  const p = player();
  p.tap();
  p.fail();
  p.requests[0].reject('NotSupportedError');
  await Promise.resolve();
  assert.deepEqual(p.requests.map(r => r.src),[primary,backup]);
  p.metadata();
  p.playing();
  assert.equal(p.audio.paused,false);
  assert.equal(p.error.textContent,'');
});

test('a seek before metadata survives a network failure and keeps the lyric position', () => {
  const p = player();
  p.tap();
  p.seek.value = '64.2';
  fire(p.seek,'input');
  p.metadata();
  assert.equal(p.audio.currentTime,64.2);
  p.playing();
  p.audio.currentTime = 66.5;
  fire(p.audio,'timeupdate');
  p.fail();
  p.metadata();
  assert.equal(p.audio.src,backup);
  assert.equal(p.audio.currentTime,66.5);
  assert.equal(Number(p.seek.value),66.5);
});

test('after both sources fail the next tap resumes the compact stream at the last audible position', () => {
  const p = player();
  p.tap();
  p.metadata();
  p.playing();
  p.audio.currentTime = 23.8;
  p.fail();
  p.metadata();
  p.playing();
  p.audio.currentTime = 31.4;
  fire(p.audio,'timeupdate');
  p.fail();
  assert.equal(p.label(),'Play True Nature');
  assert.ok(p.error.textContent);
  p.tap();
  assert.deepEqual(p.requests.map(r => r.src),[primary,backup,primary]);
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,31.4);
  assert.equal(p.error.textContent,'');
});

test('an AAC-capable device retains the playhead when every MP3 fails',()=>{
  const p = player();
  p.audio.canPlayType = type => type.includes('mp4a') ? 'probably' : '';
  p.tap();p.metadata();p.playing();
  p.audio.currentTime = 58.6;
  p.fail();p.fail();
  assert.equal(p.audio.src,'music-video/stream/true-nature-6e3253c8bd87.mp4');
  p.metadata();p.playing();
  assert.equal(p.audio.currentTime,58.6);
  assert.equal(p.error.textContent,'');
  p.fail();
  assert.equal(p.requests.length,3);
  assert.ok(p.error.textContent);
  p.tap();
  assert.equal(p.audio.src,primary);
});

test('a confirmed missing recording tries native AAC without waiting for MP3 retries',async()=>{
  const p=player({ordinaryGet:true});
  p.audio.canPlayType = type => type.includes('mp4a') ? 'probably' : '';
  p.tap();p.fail();p.fail();
  p.downloads[0].finish(404);
  await settle();
  assert.equal(p.audio.src,'music-video/stream/true-nature-6e3253c8bd87.mp4');
  assert.equal(p.downloads.length,1);
  p.metadata();p.playing();
  p.tick(1000);
  assert.ok(!p.audio.paused && !p.error.textContent);
});

test('a browser permission rejection leaves a working play button without automatic retries', async () => {
  const p = player();
  p.tap();
  p.requests[0].reject('NotAllowedError');
  await Promise.resolve();
  p.tick(30000);
  assert.equal(p.label(),'Play True Nature');
  assert.equal(p.requests.length,1);
  p.tap();
  assert.equal(p.requests.length,2);
  assert.equal(p.audio.paused,false);
});

test('reconnection enables one player and never starts music without a tap', () => {
  const p = player({online:false});
  p.network(true);
  assert.equal(p.details.hidden,false);
  assert.equal(p.requests.length,0);
  p.tap();
  p.network(false);
  p.tick(30000);
  assert.equal(p.audio.paused,true);
  p.network(true);
  assert.equal(p.requests.length,1);
  p.tap();
  assert.equal(p.requests.length,2);
  assert.equal(p.audio.paused,false);
});

test('an incoming first audio packet before metadata gets a bounded grace period', () => {
  const p=player();
  p.tap();
  p.tick(1500);
  fire(p.audio,'progress');
  p.tick(1000);
  assert.deepEqual(p.requests.map(r=>r.src),[primary]);
  fire(p.audio,'progress');
  p.tick(2000);
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
});

test('a cold first byte arriving after seven seconds keeps the original song and gesture', () => {
  for (const state of [2,3]) {
    const p = player({ordinaryGet:true});
    p.audio.networkState = state;
    p.tap();
    p.tick(7100);
    p.metadata();
    p.playing();
    p.audio.currentTime = .25;
    p.tick(1100);
    assert.deepEqual(p.requests.map(r=>r.src),[primary]);
    assert.equal(p.downloads.length,0);
    assert.equal(p.busy(),false);
  }
});

test('waiting and playing notifications without actual clock movement cannot mask a frozen decoder', () => {
  const p = player({loading:true});
  p.tap();
  p.metadata();
  p.playing();
  for (let i = 0; i < 10 && p.audio.src === primary; i++) {
    fire(p.audio,'waiting');
    fire(p.audio,'playing');
    p.tick(270);
  }
  assert.equal(p.audio.src,backup);
});

test('brief Wi-Fi handovers keep a pending tap and already buffered music in the same player', () => {
  const p = player({loading:true,ordinaryGet:true});
  p.tap();
  p.network(false);
  p.tick(700);
  p.network(true);
  p.metadata();
  p.playing();
  p.audio.currentTime = 42;
  p.network(false);
  for(let i=0;i<10;i++) {
    p.audio.currentTime += .5;
    fire(p.audio,'timeupdate');
    p.tick(500);
  }
  assert.equal(p.audio.paused,false);
  assert.equal(p.audio.currentTime,47);
  assert.equal(p.label(),'Pause True Nature');
  p.network(true);
  assert.equal(p.requests.length,1);
  assert.equal(p.downloads.length,0);
  p.tap();
  assert.equal(p.audio.paused,true);
});

function rangeFailure(MediaSource) {
  const p = player({ordinaryGet:true,MediaSource});
  p.tap();
  p.metadata();
  p.playing();
  p.audio.currentTime = 38.2;
  p.fail();
  p.fail();
  assert.equal(p.downloads.length,1);
  assert.equal(p.busy(),true);
  return p;
}
const settle = () => new Promise(resolve=>setImmediate(resolve));

test('after two range failures one ordinary GET preserves the lyric, decoder and replay', async () => {
  const p = rangeFailure();
  const {path,options,finish} = p.downloads[0];
  assert.equal(path,lite);
  assert.equal(options.mode,'same-origin');
  assert.equal(options.redirect,'error');
  assert.equal(options.cache,'no-store');
  assert.equal(options.headers,undefined);
  assert.equal(options.signal.aborted,false);
  fire(p.audio,'pause'); // delayed event from releasing the broken stream
  finish();
  await settle();
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup,'blob:local/true-nature']);
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,38.2);
  assert.equal(p.error.textContent,'');
  p.tap();
  p.tap();
  assert.equal(p.requests.at(-1).src,'blob:local/true-nature');
  assert.equal(p.downloads.length,1);
});

test('an explicit seek while ordinary GET is pending wins over the previous playback position', async () => {
  const p = rangeFailure();
  p.seek.value = '144.3';
  fire(p.seek,'input');
  fire(p.seek,'change');
  p.visibility(true);
  p.visibility(false);
  assert.equal(p.requests.length,2);
  p.downloads[0].finish();
  await settle();
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,144.3);
  assert.equal(p.downloads.length,1);
});

test('pause aborts the GET and a late success cannot restart playback', async () => {
  const p = rangeFailure();
  p.tap();
  assert.equal(p.downloads[0].options.signal.aborted,true);
  p.downloads[0].finish();
  await settle();
  p.tick(30000);
  assert.equal(p.error.textContent,'');
  assert.equal(p.requests.length,2);
  assert.equal(p.busy(),false);
  p.tap();
  p.metadata();
  p.playing();
  assert.equal(p.audio.src,primary);
  assert.equal(p.audio.currentTime,38.2);
});

test('a hung GET, partial body, HTML response or transport failure ends cleanly with a working retry', async () => {
  for (const scenario of ['timeout','partial','html','empty','network']) {
    const p = rangeFailure();
    const request = p.downloads[0];
    if (scenario === 'timeout') p.tick(19000);
    if (scenario === 'partial') request.finish(206);
    if (scenario === 'html') {
      for (const delay of [1000,2000,0]) {
        p.downloads.at(-1).finish(200,'text/html');
        await settle();
        p.tick(delay);
      }
    }
    if (scenario === 'empty') request.finish(200,'audio/mpeg',0);
    if (scenario === 'network') request.reject(new Error('offline'));
    await settle();
    assert.ok(p.error.textContent,scenario);
    assert.equal(request.options.signal.aborted,true);
    assert.equal(p.busy(),false);
    assert.equal(p.label(),'Play True Nature');
    assert.equal(p.requests.length,2);
    assert.equal(p.downloads.length,scenario==='html'?3:1);
    p.tap();
    p.metadata();
    p.playing();
    assert.equal(p.error.textContent,'');
    assert.equal(p.audio.src,primary);
    assert.equal(p.audio.currentTime,38.2);
  }
});

test('a local MP3 decode failure cannot loop a full download and releases its URL on retry', async () => {
  const p = rangeFailure();
  p.downloads[0].finish();
  await settle();
  p.fail();
  p.tick(60000);
  assert.equal(p.downloads.length,1);
  assert.equal(p.requests.length,3);
  assert.equal(p.busy(),false);
  p.tap();
  assert.deepEqual(p.revoked,['blob:local/true-nature']);
  assert.equal(p.audio.src,primary);
});

test('a range error during a brief network handover preserves the original tap and latest seek', async () => {
  const p = player({ordinaryGet:true});
  p.tap();
  p.network(false);
  p.fail();
  p.requests[0].reject('NotSupportedError');
  await settle();
  p.tick(800);
  assert.equal(p.busy(),true);
  assert.equal(p.error.textContent,'');
  assert.equal(p.label(),'Pause True Nature');
  p.seek.value = '62.1';
  fire(p.seek,'input');
  fire(p.seek,'change');
  assert.equal(p.requests.length,1);
  assert.equal(p.downloads.length,0);
  p.network(true);
  p.network(true);
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,62.1);
  assert.equal(p.busy(),false);
});

test('Pause, a prolonged outage and late timer delivery each cancel a pending reconnect', () => {
  for (const reason of ['pause','timeout','frozen']) {
    const p = player({ordinaryGet:true});
    p.tap();
    p.metadata();
    p.playing();
    p.audio.currentTime = 14.4;
    p.network(false);
    p.fail();
    if (reason==='pause') p.tap();
    if (reason==='timeout') p.tick(4100);
    if (reason==='frozen') p.freeze(5000);
    p.network(true);
    p.tick(10000);
    assert.equal(p.requests.length,1,reason);
    assert.equal(p.downloads.length,0,reason);
    assert.equal(p.busy(),false);
    assert.equal(p.label(),'Play True Nature');
    assert.equal(Boolean(p.error.textContent),reason!=='pause');
    p.tap();
    p.metadata();
    p.playing();
    assert.equal(p.audio.currentTime,14.4);
  }
});

test('repeated interface changes cannot extend the four-second reconnect window', () => {
  const p = player({ordinaryGet:true});
  p.tap();
  p.network(false);
  p.fail();
  p.tick(3500);
  p.network(true);
  p.network(false);
  p.fail();
  assert.equal(p.busy(),true);
  p.tick(600);
  p.network(true);
  assert.equal(p.busy(),false);
  assert.equal(p.requests.length,2);
  assert.equal(p.downloads.length,0);
  assert.equal(p.label(),'Play True Nature');
});

test('a disrupted ordinary GET retries once the interface returns without losing the lyric', async () => {
  const p = rangeFailure();
  p.network(false);
  p.downloads[0].reject(new Error('network changed'));
  await settle();
  p.tick(1250);
  assert.equal(p.busy(),true);
  assert.equal(p.error.textContent,'');
  assert.equal(p.downloads.length,1);
  p.network(true);
  assert.equal(p.downloads.length,2);
  p.downloads[1].finish();
  await settle();
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,38.2);
  assert.equal(p.audio.src,'blob:local/true-nature');
  assert.equal(p.busy(),false);
});

test('an empty media network state on src assignment gets the full first-byte budget', () => {
  const p = player({ordinaryGet:true});
  p.audio.networkState = 0;
  p.tap();
  p.tick(5400);
  p.metadata();
  p.playing();
  p.audio.currentTime = .2;
  assert.deepEqual(p.requests.map(r=>r.src),[primary]);
  assert.equal(p.busy(),false);
});

test('one short outage can span all three requests even while the browser reports online', async () => {
  for (const failure of ['gateway','network']) {
    const p = rangeFailure();
    if (failure === 'gateway') p.downloads[0].finish(503);
    else p.downloads[0].reject(new TypeError('Failed to fetch'));
    await settle();
    p.tick(900);
    assert.equal(p.downloads.length,1);
    assert.equal(p.busy(),true);
    assert.equal(p.error.textContent,'');
    p.seek.value = '184.5';
    fire(p.seek,'input');
    p.tick(200);
    assert.equal(p.downloads.length,2);
    p.downloads[1].finish();
    await settle();
    p.metadata();
    p.playing();
    assert.equal(p.audio.currentTime,184.5);
    assert.equal(p.busy(),false);
  }
});

test('a pause cancels the delayed retry and a persistent 503 cannot keep trying', async () => {
  for (const cancel of [true,false]) {
    const p = rangeFailure();
    p.downloads[0].finish(503);
    await settle();
    if (cancel) p.tap();
    p.tick(1200);
    if (!cancel) {
      p.downloads[1].finish(503);
      await settle();
      p.tick(2000);
      p.downloads[2].finish(503);
    }
    await settle();
    p.tick(120000);
    assert.equal(p.downloads.length,cancel ? 1 : 3);
    assert.equal(p.busy(),false);
    assert.equal(Boolean(p.error.textContent),!cancel);
    assert.equal(p.audio.paused,true);
    p.tap();
    p.metadata();
    p.playing();
    assert.equal(p.audio.currentTime,38.2);
    assert.equal(p.error.textContent,'');
  }
});

test('only a complete compact MP3 can become the local playable copy', async () => {
  for (const size of [64000,recordingBytes-1,recordingBytes,recordingBytes+1]) {
    const p = rangeFailure();
    p.downloads[0].finish(200,'audio/mp3',size);
    await settle();
    assert.equal(p.requests.length,size===recordingBytes ? 3 : 2);
    assert.equal(Boolean(p.error.textContent),size!==recordingBytes);
  }
});

// Exercise the actual asynchronous reader and video-independent audio buffer.
function copyStream(p, length = true) {
  const request = p.downloads.at(-1);
  let packets;
  const body = new ReadableStream({start(controller) { packets = controller; }});
  request.options.signal.addEventListener('abort',()=>packets.error(new Error('Aborted')));
  request.respond(new Response(body,{
    status:length?206:200,
    headers:{
      'Content-Type':'audio/mp3',
      ...(length ? {
        'Content-Length':String(recordingBytes),
        'Content-Range':'bytes 0-' + (recordingBytes - 1) + '/' + recordingBytes
      } : {})
    }
  }));
  return packets;
}

function mp3Decoder() {
  const buffer = Object.assign(new EventTarget(), {
    received:0, batches:0, complete:false, resets:0,
    abort() {
      if (this.source?.readyState==='ended') throw new Error('Cannot abort an ended source');
      this.resets++;
    },
    appendBuffer(bytes) {
      this.received += bytes.length;
      this.batches++;
      queueMicrotask(()=>fire(this,'updateend'));
    }
  });
  buffer.MediaSource = class extends EventTarget {
    static isTypeSupported(mime) { return mime === 'audio/mpeg'; }
    constructor() {
      super();
      queueMicrotask(()=>fire(this,'sourceopen'));
    }
    addSourceBuffer(mime) {
      assert.equal(mime,'audio/mpeg');
      this.readyState='open';buffer.source=this;
      return buffer;
    }
    endOfStream() { this.readyState='ended';buffer.complete = true; }
  };
  return buffer;
}

test('a slow ordinary transfer starts in batches and preserves paused seeks during download', async () => {
  const decoder = mp3Decoder();
  const p = rangeFailure(decoder.MediaSource);
  const packets = copyStream(p);
  for (let i=0; i<2; ++i) packets.enqueue(new Uint8Array(8192));
  await settle();
  assert.equal(decoder.batches,1);
  assert.equal(decoder.received,16384);
  assert.equal(decoder.appendWindowEnd,276.64);
  assert.equal(p.audio.src,'blob:local/true-nature');
  p.metadata();
  p.playing();
  p.tap();
  p.seek.value = '153.1';
  fire(p.seek,'input');
  fire(p.seek,'change');
  assert.equal(p.audio.currentTime,153.1);
  assert.equal(p.audio.paused,true);
  p.tick(10800);
  packets.enqueue(new Uint8Array(131072-16384));
  await settle();
  p.tick(10800);
  packets.enqueue(new Uint8Array(recordingBytes-131072));
  packets.close();
  await settle();
  assert.equal(decoder.received,recordingBytes);
  assert.equal(decoder.complete,true);
  assert.equal(p.audio.paused,true);
  assert.equal(p.error.textContent,'');
  p.tap();
  assert.equal(p.audio.currentTime,153.1);
  assert.equal(p.audio.paused,false);
  assert.equal(p.downloads.length,1);
});

test('a decoder failure mid-transfer falls back once at the last position', async () => {
  const decoder = mp3Decoder();
  const p = rangeFailure(decoder.MediaSource);
  const packets = copyStream(p);
  packets.enqueue(new Uint8Array(700000));
  await settle();
  p.metadata();
  p.playing();
  p.audio.currentTime = 41.1;
  p.fail();
  await settle();
  p.tick(1200);
  assert.equal(p.downloads.length,2);
  assert.deepEqual(p.revoked,['blob:local/true-nature']);
  p.downloads[1].finish();
  await settle();
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,41.1);
  assert.equal(p.downloads.length,2);
  assert.equal(p.error.textContent,'');
});

test('without MP3 MediaSource support an active transfer outlives the original deadline', async () => {
  const p = rangeFailure();
  const packets = copyStream(p);
  for (let i=0; i<3; ++i) {
    p.tick(7500);
    packets.enqueue(new Uint8Array(131072));
    await settle();
    assert.equal(p.busy(),true);
    assert.equal(p.requests.length,2);
  }
  packets.enqueue(new Uint8Array(recordingBytes-3*131072));
  packets.close();
  await settle();
  p.metadata();
  p.playing();
  assert.equal(p.downloads.length,1);
  assert.equal(p.audio.currentTime,38.2);
  assert.equal(p.audio.src,'blob:local/true-nature');
});

test('a short MP3 range can finish before the first progress tick and must retry from zero', () => {
  const p = player();
  p.tap();
  p.metadata();
  p.playing();
  p.tick(56);
  p.audio.currentTime = p.audio.duration;
  p.audio.paused = p.audio.ended = true;
  for (const event of ['timeupdate','pause','ended']) fire(p.audio,event);
  assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
  p.audio.ended = false;
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,0);
  assert.equal(p.label(),'Pause True Nature');
  assert.equal(p.error.textContent,'');
});

test('a truncated native response can report a false end instead of a media error', () => {
  for (const ending of ['truncated','normal','seek','hidden','delayed']) {
    const p = player();
    p.tap();
    p.metadata();
    p.playing();
    p.audio.currentTime = ending === 'normal' ? 276.1 : 3.8;
    fire(p.audio,'timeupdate');
    if (ending === 'seek') {
      p.seek.value = '276.6';
      fire(p.seek,'input');
      fire(p.audio,'seeking');
    }
    if (ending === 'hidden') p.visibility(true);
    if (ending === 'delayed') p.freeze(275000);
    p.audio.currentTime = p.audio.duration;
    p.audio.paused = p.audio.ended = true;
    fire(p.audio,'timeupdate');
    fire(p.audio,'pause');
    fire(p.audio,'ended');
    if (ending === 'truncated') {
      assert.deepEqual(p.requests.map(r=>r.src),[primary,backup]);
      p.audio.ended = false;
      p.metadata();
      p.playing();
      assert.equal(p.audio.currentTime,3.8);
      assert.equal(p.busy(),false);
    } else {
      assert.equal(p.requests.length,1,ending);
      assert.equal(p.label(),'Play True Nature');
    }
  }
});

test('a frozen tab cannot automatically retry a long-expired play gesture', async () => {
  const p = rangeFailure();
  p.downloads[0].finish(502);
  await settle();
  p.freeze(5000);
  p.tick(100);
  assert.equal(p.downloads.length,1);
  assert.equal(p.label(),'Play True Nature');
  assert.equal(p.audio.paused,true);
});

test('the lite MP3 has the exact constant-rate frame index used for seeks', () => {
  const bytes = require('node:fs').readFileSync(asset(lite));
  assert.equal(bytes.toString('ascii',103,107),'Info');
  const frames = bytes.readUInt32BE(111);
  assert.equal(307 + frames*240,bytes.length);
  assert.ok(Math.abs(frames * .024 - 276.64) < .05);
  for (let i=307; i<bytes.length; i+=240) {
    // MPEG-1 Layer III at 80 kbps/48 kHz without frame padding.
    assert.equal(bytes.readUIntBE(i,3),0xfffb64,'frame at byte ' + i);
  }
});

test('congested Wi-Fi and cellular estimates choose the smaller MP3 without downgrading a cached page', () => {
  assert.ok(recordingBytes < fileSize(primary) * .65);
  const slowResource = {name:'https://example.org/music-video/assets/coast-2904.avif',
    responseStart:1,responseEnd:99,encodedBodySize:16384,transferSize:16684};
  for (const options of [{downlink:.5}, {downlink:2}, {effectiveType:'slow-2g'}, {effectiveType:'3g'},
                        {resources:[slowResource]}, {resources:[{...slowResource,name:'/music-video/player.js'}]}]) {
    const p = player(options);
    p.tap();
    p.fail();
    assert.deepEqual(p.requests.map(r=>r.src),[lite,primary]);
    assert.equal(p.downloads.length,0);
  }
  for (const resources of [[], [{...slowResource,transferSize:0}], [{...slowResource,name:'/other.js'}],
                           [{...slowResource,responseStart:98}]]) {
    const p = player({resources,downlink:10});
    p.tap();
    assert.equal(p.audio.src,primary);
  }
});

test('ordinary retries can outlast a short gateway outage and skip an HTML login page', async () => {
  const p = rangeFailure();
  p.downloads[0].finish(503);
  await settle();
  p.tick(1000);
  p.downloads[1].finish(200,'text/html');
  await settle();
  p.tick(1999);
  assert.equal(p.downloads.length,2);
  assert.equal(p.error.textContent,'');
  p.tick(1);
  assert.deepEqual(p.downloads.map(r=>r.path),[lite,primary,lite]);
  p.downloads[2].finish();
  await settle();
  p.metadata();
  p.playing();
  assert.equal(p.audio.currentTime,38.2);
  assert.equal(p.busy(),false);
});

test('an ordinary response without Content-Length plays after 16 KiB and preserves a partial transfer', async () => {
  const decoder = mp3Decoder();
  const p = rangeFailure(decoder.MediaSource);
  const packets = copyStream(p,false);
  packets.enqueue(new Uint8Array(16384));
  await settle();
  assert.equal(decoder.received,16384);
  assert.equal(p.audio.src,'blob:local/true-nature');
  packets.enqueue(new Uint8Array(recordingBytes-16384));
  packets.close();
  await settle();
  assert.equal(decoder.received,recordingBytes);
  assert.equal(decoder.complete,true);
});

async function pacedPlayer(frame) {
  const decoder = mp3Decoder();
  const p = player({downlink:.5,ordinaryGet:true,MediaSource:decoder.MediaSource,frame});
  p.audio.buffered = {length:1,start:()=>0,end:()=>Math.max(0,decoder.received-307)/10000};
  fire(p.panel,'touchstart');
  assert.equal(p.audio.src,'');
  assert.equal(p.downloads.length,0);
  p.tap();
  assert.deepEqual(p.requests.map(r=>r.src),['blob:local/true-nature'],'play inside the first tap');
  await settle();
  assert.equal(p.downloads.length,1);
  assert.equal(p.downloads[0].options.headers.Range,'bytes=0-49151');
  return {...p,decoder};
}

function answerRange(p, body, contentRange, expectedStart = p.decoder.received) {
  const request = p.downloads.at(-1);
  assert.equal(request.path,lite);
  assert.equal(request.options.priority,'high');
  const [start,end] = request.options.headers.Range.slice(6).split('-').map(Number);
  assert.equal(start,expectedStart,'no gap or duplicate download');
  assert.ok(end < recordingBytes && end-start < 65536);
  request.respond(new Response(body || new Uint8Array(end-start+1), {
    status:206, headers:{'Content-Type':'audio/mpeg',
      'Content-Range':contentRange || 'bytes ' + start + '-' + end + '/' + recordingBytes}
  }));
}

test('a denied MP3 probe or MediaSource constructor keeps native play inside the tap', () => {
  for (const probe of [false,true]) {
    class MediaSource {
      static isTypeSupported() {
        if (probe) throw new DOMException('Unavailable','NotSupportedError');
        return true;
      }
      constructor() { throw new DOMException('Unavailable','NotSupportedError'); }
    }
    const p = player({downlink:.5,ordinaryGet:true,MediaSource});
    p.tap();
    assert.deepEqual(p.requests.map(r=>r.src),[lite]);
    assert.equal(p.downloads.length,0);
    p.metadata();
    p.playing();
    assert.equal(p.busy(),false);
  }
});

test('a silent MediaSource releases the tap to native playback, unless paused', async () => {
  class MediaSource extends EventTarget { static isTypeSupported() { return true; } }
  for (const cancel of [false,true]) {
    const p = player({loading:true,downlink:.5,ordinaryGet:true,MediaSource});
    p.tap();
    p.tick(1400);
    assert.equal(p.requests.length,1);
    if (cancel) p.tap();
    p.tick(800);
    await settle();
    assert.equal(p.downloads.length,0);
    assert.equal(p.revoked.length,1);
    assert.equal(p.requests.length,cancel ? 1 : 2);
    if (cancel) assert.equal(p.audio.paused,true);
    else assert.equal(p.audio.src,lite);
  }
});

test('a cached player on moderate Wi-Fi still leaves room for the opening picture', async () => {
  const p = player({downlink:6,ordinaryGet:true,MediaSource:mp3Decoder().MediaSource});
  assert.equal(p.audio.src,'');
  p.tap();
  assert.equal(p.audio.src,'blob:local/true-nature');
  await settle();
  assert.equal(p.downloads[0].path,primary);
  assert.equal(p.downloads[0].options.headers.Range,'bytes=0-65535');
  p.tap();
});

test('a growing first packet survives the fast timeout and builds a reserve on very slow links', async () => {
  const p = await pacedPlayer();
  let packets;
  answerRange(p,new ReadableStream({start(controller) { packets = controller; }}));
  packets.enqueue(new Uint8Array(2048));
  await settle();
  p.tick(3000);
  assert.equal(p.decoder.received,0);
  assert.equal(p.requests.length,1);
  packets.enqueue(new Uint8Array(6144));
  await settle();
  assert.equal(p.decoder.received,0);
  packets.enqueue(new Uint8Array(8192));
  await settle();
  assert.equal(p.decoder.received,16384);
  p.metadata();
  p.playing();
  assert.equal(p.busy(),false);
});

test('a decoder discarding negative timestamps reuses the opening once after metadata', async () => {
  for (const acceptsZero of [true,false]) {
    const p = await pacedPlayer();
    let packets;
    answerRange(p,new ReadableStream({start(controller) { packets=controller; }}));
    const append = p.decoder.appendBuffer.bind(p.decoder), batches = [];
    p.decoder.buffered = {length:0};
    p.decoder.appendBuffer = function(bytes) {
      batches.push([this.timestampOffset,bytes.length,bytes[0],bytes.at(-1)]);
      if (batches.length===2) p.metadata();
      if (this.timestampOffset<0 || !acceptsZero) queueMicrotask(()=>fire(this,'updateend'));
      else {
        this.buffered={length:1,start:()=>.000001};
        append(bytes);
      }
    };
    // The first packet is still in the parser until metadata arrives.
    packets.enqueue(new Uint8Array(8192).fill(1));
    await settle();
    assert.equal(batches.length,1);
    packets.enqueue(new Uint8Array(8192).fill(2));
    await settle();
    assert.deepEqual(batches,[[-1105/48000,8192,1,1],[-1105/48000,8192,2,2],[0,16384,1,2]]);
    if (!acceptsZero) {
      assert.deepEqual(p.requests.map(r=>r.src),['blob:local/true-nature',lite]);
      assert.equal(p.downloads[0].options.signal.aborted,true);
      continue;
    }
    p.playing();
    packets.enqueue(new Uint8Array(32768).fill(3));
    packets.close();
    await settle();
    assert.equal(p.decoder.received,49152);
    assert.equal(p.downloads.length,1);
    assert.equal(p.requests.length,1);
    assert.equal(p.busy(),false);
  }
});

test('video off skips or immediately releases film readiness, including the next audio range', async () => {
  for (const initial of [true,false]) {
    const frame = {dataset:{stream:'buffering',video:initial ? 'off' : 'on'}};
    const p = await pacedPlayer(frame);
    answerRange(p);
    await settle();
    if (!initial) {
      assert.equal(p.decoder.received,0);
      frame.dataset.video='off';
      frame.notify('data-video');
      await settle();
    }
    assert.equal(frame.notify,undefined);
    assert.equal(p.decoder.received,49152);
    p.metadata();
    p.playing();
    p.audio.currentTime=.75;
    fire(p.audio,'timeupdate');
    assert.equal(p.downloads.length,2);
    p.tap();
  }
});

test('the film readiness window includes time already spent waiting for the audio', async () => {
  const p = await pacedPlayer({dataset:{stream:'buffering'}});
  p.tick(1100);
  answerRange(p);
  await settle();
  p.tick(399);
  await settle();
  assert.equal(p.decoder.received,0);
  p.tick(1);
  await settle();
  assert.equal(p.decoder.received,49152);
});

test('a pause before the first seek packet cancels the old request and keeps the selected passage', async () => {
  const p = player({downlink:.5,ordinaryGet:true,MediaSource:mp3Decoder().MediaSource});
  p.seek.value='113';
  fire(p.seek,'input');
  await settle();
  p.tap();
  p.tap();
  assert.equal(p.downloads[0].options.signal.aborted,true);
  p.tick(16000);
  assert.equal(p.audio.paused,true);
  assert.equal(p.requests.length,1);
  p.tap();
  await settle();
  assert.equal(p.downloads.length,2);
  assert.equal(p.downloads[1].options.headers.Range,p.downloads[0].options.headers.Range);
});

test('first audio batch waits only for an active film and releases on ready, timeout, hide or pause', async () => {
  for (const outcome of ['ready','limit','hide','cancel','not requested']) {
    const frame = {dataset:{stream:outcome==='not requested'?'':'buffering'}};
    const p = await pacedPlayer(frame);
    let packets;
    answerRange(p,new ReadableStream({start(controller) { packets = controller; }}));
    packets.enqueue(new Uint8Array(16384));
    await settle();
    if (outcome !== 'not requested') {
      p.tick(1499);
      await settle();
      assert.equal(p.decoder.received,0);
      if (outcome === 'ready') { frame.dataset.buffered='ready'; frame.notify(); }
      if (outcome === 'limit') p.tick(1);
      if (outcome === 'hide') p.visibility(true);
      if (outcome === 'cancel') p.tap();
      await settle();
    }
    assert.equal(frame.notify,undefined);
    assert.equal(p.decoder.received,outcome==='cancel'?0:16384);
    if (outcome==='cancel') {
      assert.ok(p.downloads[0].options.signal.aborted);
      assert.equal(p.audio.paused,true);
      assert.equal(p.requests.length,1);
      assert.equal(p.error.textContent,'');
      p.tap();
      await settle();
      assert.equal(p.downloads.length,2);
    }
    p.tap();
  }
});

test('low bandwidth ranges pace the complete MP3 to the real clock, with no fetches during pause', async () => {
  const p = await pacedPlayer();
  answerRange(p);
  await settle();
  p.metadata();
  p.playing();
  assert.equal(p.downloads.length,1,'leave bandwidth free for the opening film');
  p.tap();
  p.tick(30000);
  assert.equal(p.downloads.length,1);
  assert.equal(p.audio.paused,true);
  p.tap();
  p.playing();
  let answered=1, reserve=0;
  for (let step=1; step<=552; ++step) {
    p.audio.currentTime = step/2;
    fire(p.audio,'timeupdate');
    p.tick(500);
    assert.ok(p.audio.buffered.end(0) >= p.audio.currentTime);
    if (p.downloads.length > answered) {
      assert.equal(p.downloads.length,++answered);
      const lead=p.audio.buffered.end(0)-p.audio.currentTime;
      assert.ok(lead<=(step<=12 ? 4.5 : 10.5));
      reserve=Math.max(reserve,lead);
      answerRange(p);
      await settle();
    }
  }
  assert.equal(p.decoder.received,recordingBytes);
  assert.equal(p.decoder.complete,true);
  assert.ok(reserve>=10,'the running player has a reserve for mobile handover');
  assert.equal(p.requests.length,2,'the only extra play came from the explicit resume');
  assert.equal(p.error.textContent,'');
});

test('a distant waveform seek stays paced with frame-aligned preroll and no download of intervening minutes', async () => {
  for (const paused of [true,false]) {
    const p = await pacedPlayer();
    answerRange(p);
    await settle();
    p.metadata();
    p.playing();
    if (paused) p.tap();
    p.seek.value='2.2';
    fire(p.seek,'input');
    assert.equal(p.audio.currentTime,2.2);
    assert.equal(p.audio.src,'blob:local/true-nature');
    const requested = p.downloads.length;
    assert.equal(requested,paused ? 1 : 2,'a playing seek inside the buffer may top up the next few seconds');
    p.seek.value='187.7';
    fire(p.seek,'input');
    fire(p.seek,'change');
    assert.equal(p.audio.src,'blob:local/true-nature');
    assert.equal(p.audio.paused,paused);
    assert.equal(p.audio.currentTime,187.7);
    assert.equal(p.downloads.length,requested + 1);
    assert.equal(p.downloads[requested-1].options.signal.aborted,true);
    assert.equal(p.decoder.resets,1);
    const frame = Math.floor(187.7/.024)-12;
    assert.equal(p.decoder.timestampOffset,frame*.024-1105/48000);
    assert.equal(p.decoder.appendWindowEnd,276.64);
    const start = 307 + frame*240;
    p.audio.buffered={length:1,start:()=>frame*.024,end:()=>frame*.024+4.9};
    answerRange(p,null,null,start);
    await settle();
    assert.equal(p.downloads.length,requested+1,'unnecessary requests would compete with film seeks');
    assert.deepEqual(p.revoked,[]);
  }
});

test('a seek back into an earlier buffered passage retargets its next MP3 range', async () => {
  const p = await pacedPlayer();
  answerRange(p);
  await settle();
  p.metadata();
  p.playing();
  const ranges = [[0,4.86]];
  p.audio.buffered = {
    get length() { return ranges.length; },
    start:i=>ranges[i][0], end:i=>ranges[i][1]
  };
  const seek = t => {
    p.seek.value=String(t);
    fire(p.seek,'input');
    fire(p.seek,'change');
  };
  const start = t => 307 + (Math.floor(t/.024)-12)*240;
  for (const t of [210,20]) {
    seek(t);
    ranges.push([t-.3,t+4.56]);
    ranges.sort((a,b)=>a[0]-b[0]);
    answerRange(p,null,null,start(t));
    await settle();
  }
  // 213 is still playable, but the next bytes for 20 cannot sustain it.
  seek(213);
  assert.equal(p.downloads.length,4);
  assert.equal(p.downloads[2].options.signal.aborted,true);
  assert.equal(p.downloads[3].options.headers.Range,'bytes='+start(213)+'-'+(start(213)+49151));
  assert.equal(p.requests.length,1);
  assert.equal(p.audio.currentTime,213);
  assert.equal(p.audio.paused,false);
});

test('returning to zero before metadata redirects a paused range even if the clock is already zero', async () => {
  const decoder = mp3Decoder();
  const p = player({saveData:true,ordinaryGet:true,MediaSource:decoder.MediaSource});
  for (const t of [210,0]) {
    p.seek.value=String(t);
    fire(p.seek,'input');
    fire(p.seek,'change');
    await settle();
  }
  answerRange({...p,decoder},null,null,307+(Math.floor(210/.024)-12)*240);
  await settle();
  p.metadata();
  assert.equal(p.downloads.length,2);
  assert.equal(p.downloads[0].options.signal.aborted,true);
  assert.equal(p.downloads[1].options.headers.Range,'bytes=0-49151');
  assert.equal(p.requests.length,0);
  assert.equal(p.audio.currentTime,0);
  assert.equal(p.audio.paused,true);
});

test('a seek before the first tap loads only the requested passage without starting playback', async () => {
  const decoder = mp3Decoder();
  const p = player({saveData:true,ordinaryGet:true,MediaSource:decoder.MediaSource});
  p.seek.value='89.5';
  fire(p.seek,'input');
  fire(p.seek,'change');
  await settle();
  const frame = Math.floor(89.5/.024)-12;
  assert.equal(decoder.timestampOffset,frame*.024-1105/48000);
  answerRange({...p,decoder},null,null,307 + frame*240);
  await settle();
  p.metadata();
  assert.equal(p.requests.length,0);
  assert.equal(p.downloads.length,1);
  assert.equal(p.audio.currentTime,89.5);
  assert.equal(p.audio.paused,true);
  p.tap();
  p.playing();
  assert.equal(p.audio.currentTime,89.5);
  assert.equal(p.audio.paused,false);
});

test('two failed paced transfers retain the clock and retry the first byte not already decoded', async () => {
  const p = await pacedPlayer();
  answerRange(p);
  await settle();
  p.metadata();
  p.playing();
  p.audio.currentTime=.6;
  fire(p.audio,'timeupdate');
  let packets;
  answerRange(p,new ReadableStream({start(controller) { packets=controller; }}));
  packets.enqueue(new Uint8Array(17003));
  await settle();
  packets.error(new TypeError('connection interrupted'));
  await settle();
  assert.equal(p.decoder.received,49152+17003);
  p.tick(300);
  p.audio.currentTime=2.1;
  fire(p.audio,'timeupdate');
  p.downloads.at(-1).finish(503);
  await settle();
  p.tick(1100);
  p.audio.currentTime=3.2;
  fire(p.audio,'timeupdate');
  assert.equal(p.downloads.length,4);
  answerRange(p);
  await settle();
  assert.equal(p.requests.length,1);
  assert.equal(p.audio.currentTime,3.2);
  assert.equal(p.audio.paused,false);
  assert.equal(p.error.textContent,'');
});

test('Wi-Fi switching preserves the paced decoder and refills immediately when online', async () => {
  const p = await pacedPlayer();
  answerRange(p);
  await settle();
  p.metadata();
  p.playing();
  p.network(false);
  for (let i=1; i<=6; ++i) {
    p.audio.currentTime=i/2;
    fire(p.audio,'timeupdate');
    p.tick(500);
  }
  assert.equal(p.downloads.length,1);
  p.network(true);
  assert.equal(p.downloads.length,2);
  answerRange(p);
  await settle();
  assert.equal(p.requests.length,1);
  assert.equal(p.audio.currentTime,3);
  assert.equal(p.audio.paused,false);
  assert.equal(p.error.textContent,'');
});

test('pause after the first samples stops a scheduled range retry until explicit resume', async () => {
  const p = await pacedPlayer();
  let packets;
  answerRange(p,new ReadableStream({start(controller) { packets=controller; }}));
  packets.enqueue(new Uint8Array(16384));
  await settle();
  p.metadata();
  p.playing();
  packets.error(new TypeError('connection interrupted'));
  await settle();
  p.tap();
  p.tick(30000);
  assert.equal(p.audio.paused,true);
  assert.equal(p.downloads.length,1);
  p.tap();
  assert.equal(p.downloads.length,2);
  assert.match(p.downloads[1].options.headers.Range,/^bytes=16384-/);
});

test('missing, wrong, short or stalled ranges recover natively and ignore stale responses', async () => {
  for (const outcome of ['unsupported','invalid','partial','timeout','error']) {
    const p = await pacedPlayer();
    if (outcome==='unsupported') p.downloads[0].finish(200);
    if (outcome==='invalid') answerRange(p,null,'bytes 0-199/200');
    if (outcome==='partial') answerRange(p,new Uint8Array(128));
    if (outcome==='timeout') { p.tick(2200); answerRange(p); }
    if (outcome==='error') p.fail();
    await settle();
    assert.equal(p.downloads[0].options.signal.aborted,true,outcome);
    assert.deepEqual(p.requests.map(r=>r.src),['blob:local/true-nature',lite],outcome);
    p.metadata();
    p.playing();
    assert.equal(p.busy(),false);
    assert.equal(p.error.textContent,'');
  }
});

test('backward seek after downloading the outro keeps the same paced decoder',async()=>{
  const p=await pacedPlayer();
  answerRange(p);
  await settle();
  p.metadata();
  p.playing();
  p.seek.value='274';
  fire(p.seek,'input');
  fire(p.seek,'change');
  const start=t=>307+(Math.floor(t/.024)-12)*240;
  p.audio.buffered={length:1,start:()=>273.7,end:()=>276.64};
  answerRange(p,null,null,start(274));
  await settle();
  assert.equal(p.decoder.source.readyState,'ended');
  assert.equal(p.decoder.complete,true);
  p.seek.value='57';
  fire(p.seek,'input');
  fire(p.seek,'change');
  await settle();
  assert.equal(p.audio.src,'blob:local/true-nature');
  assert.ok(p.downloads.at(-1).options.headers.Range.startsWith('bytes='+start(57)+'-'));
  assert.deepEqual(p.revoked,[]);
  assert.equal(p.audio.currentTime,57);
});

test('the 128 kbps recording has a verified index and paced ranges on measured Wi-Fi',async()=>{
  const file=require('node:fs').readFileSync(asset(primary));
  assert.equal(file.toString('ascii',103,107),'Info');
  assert.equal(451+file.readUInt32BE(111)*384,file.length);
  for(let i=451;i<file.length;i+=384) assert.equal(file.readUIntBE(i,3),0xfffb94);
  const decoder=mp3Decoder();
  const p=player({resources:[{name:'/music-video/player.js',responseStart:1,responseEnd:90,
    encodedBodySize:64000,transferSize:64300}],ordinaryGet:true,MediaSource:decoder.MediaSource});
  p.tap();
  await settle();
  const receive=async start=>{
    const req=p.downloads.at(-1);
    assert.equal(req.path,primary);
    assert.equal(req.options.headers.Range,'bytes='+start+'-'+(start+65535));
    req.respond(new Response(file.subarray(start,start+65536),{status:206,headers:{
      'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+(start+65535)+'/'+file.length
    }}));
    await settle();
  };
  p.audio.buffered={length:1,start:()=>0,end:()=>4.06};
  await receive(0);
  p.metadata();
  p.playing();
  p.seek.value='114.25';
  fire(p.seek,'input');
  const frame=Math.floor(114.25/.024)-12;
  p.audio.buffered={length:1,start:()=>frame*.024,end:()=>frame*.024+6};
  await receive(451+frame*384);
  assert.equal(p.audio.currentTime,114.25);
  assert.equal(p.requests.length,1);
  assert.ok(!p.audio.paused);
});

test('the first recording range leaves room for the second keyframe before refilling',async()=>{
  const p=await pacedPlayer({dataset:{stream:'buffering',buffered:'ready'}});
  await answerRange(p);
  await settle();
  p.metadata();
  p.playing();
  p.audio.currentTime=.75;
  fire(p.audio,'timeupdate');
  assert.equal(p.downloads.length,1);
  p.audio.currentTime=2.1;
  fire(p.audio,'timeupdate');
  assert.equal(p.downloads[1].options.headers.Range,'bytes=49152-114687');
  p.tap();
});
