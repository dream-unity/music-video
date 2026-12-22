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

test('Play never cancels the full print or lowers its priority on a congested link',()=>{
  const c=printPage({connection:{downlink:.5}});
  const url=c.image.currentSrc;
  assert.equal(c.image.fetchPriority,'high');
  c.feature.dispatchEvent(new Event('play'));
  c.tick(250);
  assert.equal(c.image.currentSrc,url);
  c.image.dispatchEvent(new Event('load'));
  assert.ok(c.printed());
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
