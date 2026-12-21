'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {source}=require('./player-source.cjs');

const lines=JSON.parse(source.match(/const lines = (\[\[.*\]\]);/)[1]);
const interludes=JSON.parse(source.match(/const interludes = (\[.*?\]);/)[1]);
const stages=interludes.concat(lines.filter(row=>row[1]).map(row=>row[0])).sort((a,b)=>a-b);
const root=source.match(/const filmRoot = 'music-video\/(.*?)';/)[1];
const size=data=>{
  const vp8=data.indexOf('VP8 ');
  assert.ok(vp8>0);
  return [data.readUInt16LE(vp8+14)&16383,data.readUInt16LE(vp8+16)&16383];
};

test('the first paint has an embedded independent preview even if external images stall',()=>{
  const preview=Buffer.from(source.match(/first paint \*\/ url\(data:image\/webp;base64,([^)]+)/)[1],'base64');
  assert.deepEqual(size(preview),[242,90]);
  assert.ok(preview.length<3000);
  assert.match(source,/\.coast-hero:not\(\.nature-theatre\) \.coast-scene\s*\{[^}]*safe-area-inset-left[^}]*safe-area-inset-right/);
});

test('there is a complete 1080-line print for every lyric, the impact and contact',()=>{
  assert.equal(stages.length,80);
  assert.equal(new Set(stages).size,stages.length);
  assert.ok(stages.includes(143.1)&&stages.includes(267));
  const directory=path.resolve(__dirname,'..',root,'frames');
  assert.equal(fs.readdirSync(directory).length,stages.length);
  let bytes=0;
  for(const t of stages){
    const file=fs.readFileSync(path.join(directory,Math.round(t*100)+'.webp'));
    assert.deepEqual(size(file),[2904,1080]);
    bytes+=file.length;
  }
  assert.ok(bytes<40*1024*1024,'Check the total web release size');
});

test('every cue has a full 2904 by 1080 AVIF within the weak-link budget',()=>{
  const directory=path.resolve(__dirname,'..',root,'stills');
  assert.equal(fs.readdirSync(directory).length,stages.length);
  for(const t of stages){
    const name=Math.round(t*100)+'.avif';
    const file=fs.readFileSync(path.join(directory,name));
    const ispe=file.indexOf('ispe');
    assert.equal(file.toString('ascii',4,12),'ftypavif',name);
    assert.ok(ispe>0,name);
    assert.deepEqual([file.readUInt32BE(ispe+8),file.readUInt32BE(ispe+12)],[2904,1080],name);
    assert.ok(file.length<=90000,name+' exceeds 90 kB');
  }
});

function session({reduced=false,connection,decode}={}){
  let clock=0, now=0, delay=0, callback=null, displaying=null, observe;
  const downloads=[], song=Object.assign(new EventTarget(),{currentTime:0,paused:true});
  const choice=Object.assign(new EventTarget(),{checked:false});
  const frame={dataset:{frames:root+'frames/'},classList:new Set(),append(image){displaying=image;}};
  frame.classList.contains=frame.classList.has;
  frame.classList.toggle=(name,enabled)=>enabled?frame.classList.add(name):frame.classList.delete(name);
  const home={hidden:false};
  const doc=Object.assign(new EventTarget(),{getElementById:()=>home});
  const host={querySelector:q=>q==='.coast-frame'?frame:choice};
  class Image {
    constructor(){this.decode=decode;}
    set src(value){downloads.push(this);this.url=value;}
    removeAttribute(){this.cancelled=true;}
    remove(){if(displaying===this)displaying=null;}
  }
  const motion=Object.assign(new EventTarget(),{matches:reduced});
  const window=Object.assign(new EventTarget(),{matchMedia:()=>motion,navigator:{connection}});
  class MutationObserver{
    constructor(f){observe=f;}
    observe(){}
  }
  const sequence=source.slice(source.indexOf('  function mountSequence(song)'),source.indexOf('  function mountViewing()'));
  vm.runInNewContext(sequence+'\nmountSequence(song)',{
    Image,MutationObserver,document:doc,host,song,lines,interludes,window,
    performance:{now:()=>now},
    setTimeout(fn,ms){assert.equal(callback,null);callback=fn;delay=ms;return ++clock;},
    clearTimeout(id){if(id===clock)callback=null;}
  });
  return {song,home,choice,downloads,window,doc,
    get current(){return displaying?.url;},
    get rippling(){return frame.classList.contains('rippling');},
    get delay(){return callback?delay:0;},
    play(){song.paused=false;song.dispatchEvent(new Event('play'));song.dispatchEvent(new Event('playing'));},
    pause(){song.paused=true;song.dispatchEvent(new Event('pause'));},
    seek(t){song.currentTime=t;song.seeking=true;song.dispatchEvent(new Event('seeking'));
      song.seeking=false;song.dispatchEvent(new Event('seeked'));},
    state(stream){if(stream)frame.dataset.stream=stream;else delete frame.dataset.stream;observe();},
    pass(ms){now+=ms;},
    tick(t){song.currentTime=t;song.dispatchEvent(new Event('timeupdate'));},
    film(flag){if(flag)frame.classList.add('filming');else frame.classList.delete('filming');observe();},
    fire(){const f=callback;callback=null;if(f)now+=delay;f?.();},
    arrive(){downloads.at(-1).onload?.();},
    fail(){downloads.at(-1).onerror?.();}
  };
}

test('healthy video never downloads the alternate sequence, even after a pause',()=>{
  const s=session();
  s.play();s.tick(.32);s.film(true);s.fire();
  for(const t of stages)s.tick(t);
  s.song.paused=true;s.song.dispatchEvent(new Event('pause'));s.play();s.fire();
  assert.equal(s.downloads.length,0);
});
test('a prolonged video failure keeps the lyric scene in sync, including after a seek',()=>{
  const s=session();
  s.play();s.tick(6);s.fire();s.arrive();
  assert.match(s.current,/420\.webp$/);
  s.tick(19.9);
  s.tick(210);s.arrive();
  assert.match(s.current,/420\.webp$/);
  s.arrive();assert.match(s.current,/20918\.webp$/);
  s.tick(267);s.arrive();assert.match(s.current,/26700\.webp$/);
  s.film(true);assert.equal(s.current,undefined);
  s.film(false);s.fire();s.film(true);
  assert.equal(s.downloads.at(-1).cancelled,true);
});
test('the alternate sequence respects motion preferences and ends on the still',()=>{
  const s=session({reduced:true});
  s.play();s.tick(16);s.fire();assert.equal(s.downloads.length,0);
  assert.equal(s.rippling,false);
  s.choice.checked=true;s.choice.dispatchEvent(new Event('change'));
  assert.equal(s.rippling,true);
  s.fire();s.arrive();assert.match(s.current,/1312\.webp$/);
  s.song.ended=true;s.song.dispatchEvent(new Event('ended'));
  assert.equal(s.current,undefined);
  assert.equal(s.rippling,false);
});

test('water and mist run immediately over still art, never on the live film or hidden page',()=>{
  const s=session();
  s.play();assert.equal(s.rippling,true);
  assert.equal(s.delay,4500);
  s.tick(.1);s.pause();assert.equal(s.rippling,false);
  s.play();s.film(true);assert.equal(s.rippling,false);
  s.film(false);assert.equal(s.rippling,true);
  s.doc.hidden=true;s.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(s.rippling,false);assert.equal(s.delay,0);
  s.doc.hidden=false;s.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(s.rippling,true);
  s.window.dispatchEvent(new Event('pagehide'));
  assert.equal(s.rippling,false);
  assert.equal(s.downloads.length,0);
});

test('a progressing film gets priority and can reclaim bandwidth after a soft failure',()=>{
  const s=session();
  s.play();s.state('buffering');s.tick(8.9);
  assert.equal(s.delay,16000);assert.equal(s.downloads.length,0);
  s.state(null);s.arrive();
  assert.match(s.current,/870\.webp$/);
  s.tick(13.14);s.state('buffering');
  assert.equal(s.downloads.at(-1).cancelled,true);
  assert.match(s.current,/870\.webp$/);
  assert.equal(s.delay,16000);
  s.film(true);s.fire();
  assert.equal(s.current,undefined);assert.equal(s.downloads.length,2);
});

test('a buffering flag cannot leave a stalled decoder on the cover indefinitely',()=>{
  const s=session();
  s.play();s.state('buffering');s.tick(16.5);s.fire();s.arrive();
  assert.match(s.current,/stills\/1312\.avif$/);
  assert.equal(s.delay,0);
});

test('very slow delivery skips missed scenes, preloads one ahead and never displays early',()=>{
  const s=session();
  s.state('stills');s.play();
  assert.equal(s.downloads.length,1);
  assert.match(s.downloads[0].url,/stills\/0\.avif$/);
  s.pass(9200);s.tick(9.2);s.arrive();
  assert.equal(s.current,undefined);
  assert.match(s.downloads[1].url,/stills\/1685\.avif$/);
  s.pass(6000);s.tick(15.2);s.arrive();
  s.tick(16.84);
  assert.equal(s.current,undefined);
  assert.equal(s.downloads.length,2);
  s.tick(16.85);
  assert.match(s.current,/1685\.avif$/);
  assert.equal(s.downloads.length,3);
  s.pass(6700);s.tick(23.55);s.arrive();
  assert.match(s.current,/1990\.avif$/);
});

test('a late cue can paint across one boundary and a real scrub cancels it even during decode',async()=>{
  let resolve;
  const s=session({decode:()=>new Promise(done=>{resolve=done;})});
  s.state('stills');s.play();
  s.pass(4400);s.tick(4.4);s.arrive();resolve();await Promise.resolve();
  assert.match(s.current,/stills\/0\.avif$/);
  s.arrive();const late=resolve;
  s.seek(211);assert.equal(s.downloads.at(-2).cancelled,true);
  assert.equal(s.current,undefined);
  late();await Promise.resolve();
  assert.equal(s.current,undefined);
  s.arrive();resolve();await Promise.resolve();
  assert.match(s.current,/stills\/20918\.avif$/);
});

test('WebP recovers on unsupported AVIF and retries after temporary failure without spinning',()=>{
  const s=session({connection:{downlink:.5}});
  s.play();s.tick(5);s.fire();
  assert.match(s.downloads[0].url,/stills\/420\.avif$/);
  s.fail();assert.match(s.downloads[1].url,/frames\/420\.webp$/);
  s.fail();s.tick(5.3);assert.equal(s.downloads.length,2);
  s.pass(2001);s.tick(7.1);s.arrive();assert.match(s.current,/420\.webp$/);
  s.tick(9);assert.match(s.downloads.at(-1).url,/870\.webp$/);
  s.window.dispatchEvent(new Event('offline'));
  assert.equal(s.downloads.at(-1).cancelled,true);
  s.tick(21);assert.equal(s.downloads.length,4);
  s.window.dispatchEvent(new Event('online'));s.arrive();
  assert.match(s.current,/1990\.avif$/);
});

test('legacy WebP starts with a reachable cue on a 250 kbit/s connection',()=>{
  const s=session({connection:{downlink:.25}});
  s.state('stills');s.play();s.fail();
  assert.match(s.downloads.at(-1).url,/frames\/1312\.webp$/);
  s.pass(12800);s.tick(12.8);s.arrive();
  assert.equal(s.current,undefined);
  s.tick(13.12);assert.match(s.current,/1312\.webp$/);
  s.pause();s.seek(9.2);s.arrive();
  assert.match(s.current,/870\.webp$/);
});

test('a missing connection estimate never delays the first WebP on a fast link',()=>{
  const s=session();
  s.state('stills');s.play();s.fail();s.arrive();
  assert.match(s.current,/frames\/0\.webp$/);
  s.tick(4.21);s.arrive();assert.match(s.current,/420\.webp$/);
});

test('a stalled image request expires without creating overlapping transfers',()=>{
  const s=session();
  s.state('stills');s.play();
  s.pass(29000);s.tick(29);
  assert.equal(s.downloads.length,1);
  s.pass(1200);s.tick(30.2);
  assert.equal(s.downloads[0].cancelled,true);
  assert.equal(s.downloads.length,2);
  s.arrive();assert.match(s.current,/2706\.avif$/);
});

test('retired player routes serve only the new cut while the worker updates', () => {
  const base=path.join(__dirname,'..');
  const worker=path.join(base,'continuity.js');
  if (!fs.existsSync(worker)) return; // Isolated pre-publication stage
  const active=root.split('/film/')[1].split('/')[0];
  assert.ok(fs.readFileSync(worker,'utf8').includes("const active = '"+active+"'"));
  const asset=(...parts)=>fs.readFileSync(path.join(base,'assets','film',...parts));
  for (const old of ['b2fa161b098f','5205d83962ea','9a76a60ea801']) {
    for (const size of ['wide','small']) {
      const playlist=asset(old,size,'index.m3u8').toString();
      assert.ok(playlist.includes('../../'+active+'/'+size+'/start.mp4'));
      assert.equal(playlist.split('../../'+active+'/'+size+'/').length-1,48);
      for (const part of ['00','01','02','03','04'].slice(0,old==='b2fa161b098f'?5:2)) {
        const bytes=asset(active,size,part+'.m4s');
        const expected=old==='9a76a60ea801'
          ? Buffer.concat([asset(active,size,'start.mp4'),bytes]) : bytes;
        assert.ok(asset(old,size,part+'.m4s').equals(expected));
      }
    }
  }
});

test('an already open page can request the current opening and lyric prints after an upgrade',async()=>{
  const pathToWorker=path.join(__dirname,'..','continuity.js');
  if(!fs.existsSync(pathToWorker))return;
  const origin='https://example.org';
  let resolve;
  const self={location:{origin},addEventListener(name,fn){if(name==='fetch')resolve=fn;}};
  vm.runInNewContext(fs.readFileSync(pathToWorker,'utf8'),{self,URL,Request,fetch:async request=>request.url});
  const prefix=origin+'/music-video/assets/film/';
  const route=async url=>{
    let result;
    resolve({request:new Request(url),respondWith(reply){result=reply;}});
    return result;
  };
  for(const cue of ['0','1990','21656','26700']) {
    assert.equal(await route(prefix+'b2fa161b098f/frames/'+cue+'.webp'),origin+'/music-video/'+root+'frames/'+cue+'.webp');
  }
  for(const suffix of ['frames/other.webp','frames/1.png','frames/999999.webp','frames/123.webp.jpg']) {
    assert.equal(await route(prefix+'b2fa161b098f/'+suffix),undefined);
  }
  assert.equal(await route(origin+'/music-video/'+root+'frames/0.webp'),undefined);
  assert.equal(await route(prefix.replace('example.org','external.org')+'b2fa161b098f/frames/0.webp'),undefined);
});
