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

function session({reduced=false,connection,decode,context,print}={}){
  let clock=0, now=0, delay=0, callback=null, displaying=null, observe;
  const downloads=[], song=Object.assign(new EventTarget(),{currentTime:0,paused:true});

  let surface,render,raf=0;
  const frame=Object.assign(new EventTarget(),{
    dataset:{frames:root+'frames/'},classList:new Set(),
    querySelector:()=>print,append(image){if(image!==surface)displaying=image;}
  });
  frame.classList.contains=frame.classList.has;
  frame.classList.toggle=(name,enabled)=>enabled?frame.classList.add(name):frame.classList.delete(name);
  const home={hidden:false};
  const doc=Object.assign(new EventTarget(),{getElementById:()=>home});
  doc.createElement=name=>{
    assert.equal(name,'canvas');
    return surface={getContext:()=>context,setAttribute(){},remove(){surface=null;}};
  };
  const host={querySelector:q=>q==='.coast-frame'?frame:null};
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
    ...(context===undefined?{}:{
      requestAnimationFrame(cb){assert.ok(!render);render=cb;return ++raf;},
      cancelAnimationFrame(){render=null;}
    }),
    performance:{now:()=>now},
    setTimeout(fn,ms){assert.equal(callback,null);callback=fn;delay=ms;return ++clock;},
    clearTimeout(id){if(id===clock)callback=null;}
  });
  return {song,home,frame,downloads,window,doc,
    get current(){return displaying?.url;},
    get surface(){return surface;},
    get running(){return Boolean(render);},
    sample(t){song.currentTime=t;const cb=render;render=null;cb?.();},
    video(flag){frame.dataset.video=flag?'on':'off';frame.dispatchEvent(new Event('naturevideochange'));},
    get rippling(){return frame.classList.contains('rippling');},
    get phase(){return frame.dataset.phase;},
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
  s.frame.dataset.video='on';s.frame.dispatchEvent(new Event('naturevideochange'));
  assert.equal(s.rippling,false);
  s.fire();s.arrive();assert.match(s.current,/1312\.webp$/);
  assert.equal(s.rippling,true);
  s.song.ended=true;s.song.dispatchEvent(new Event('ended'));
  assert.equal(s.current,undefined);
  assert.equal(s.rippling,false);
});

test('no temporary lights or birds appear while the first movie frame is loading',()=>{
  const s=session();
  s.play();assert.equal(s.rippling,false);
  assert.equal(s.delay,1800);
  s.state('buffering');
  for(let i=0;i<=60;i++){
    s.tick(i/60);
    if(i===6){s.pause();assert.equal(s.rippling,false);s.play();}
    assert.equal(s.rippling,false);
    assert.equal(s.phase,undefined);
  }
  s.film(true);s.fire();
  assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
  assert.equal(s.downloads.length,0);
});

test('standby motion follows decoded cues, never cue zero or a pending seek',async()=>{
  let resolve;
  const s=session({decode:()=>new Promise(done=>{resolve=done;})});
  const decode=async()=>{s.arrive();resolve();await Promise.resolve();};
  s.state('stills');s.play();
  await decode();assert.match(s.current,/stills\/0\.avif$/);
  for(const t of [.7,1,4.19,4.2]){
    s.tick(t);assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
  }
  s.arrive();assert.equal(s.rippling,false);
  resolve();await Promise.resolve();
  assert.match(s.current,/stills\/420\.avif$/);
  assert.equal(s.rippling,true);assert.equal(s.phase,'dawn');
  s.tick(27.05);await decode();assert.equal(s.phase,'dawn');
  s.tick(27.06);assert.equal(s.phase,'dawn');
  await decode();assert.equal(s.phase,'gulls');
  s.seek(.5);assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
  await decode();assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
  s.seek(50);await decode();assert.equal(s.phase,'sea');
  s.seek(.25);await decode();assert.equal(s.phase,undefined);assert.equal(s.rippling,false);
});

test('only a visible playing recovery print can keep its effects',()=>{
  const s=session();
  s.play();s.tick(5);s.fire();s.arrive();assert.equal(s.rippling,true);
  s.pause();assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
  s.play();assert.equal(s.rippling,true);
  s.film(true);assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
  s.film(false);assert.equal(s.rippling,false);
  s.fire();s.arrive();assert.equal(s.rippling,true);
  s.doc.hidden=true;s.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(s.rippling,false);assert.equal(s.phase,undefined);assert.equal(s.delay,0);
  s.doc.hidden=false;s.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(s.rippling,false);
  s.fire();s.arrive();assert.equal(s.rippling,true);
  s.window.dispatchEvent(new Event('pagehide'));
  assert.equal(s.rippling,false);assert.equal(s.phase,undefined);
});

test('a progressing film gets priority and can reclaim bandwidth after a soft failure',()=>{
  const s=session();
  s.play();s.state('buffering');s.tick(8.9);
  assert.equal(s.delay,3200);assert.equal(s.downloads.length,0);
  s.state(null);s.arrive();
  assert.match(s.current,/870\.webp$/);
  s.tick(13.14);s.state('buffering');
  assert.equal(s.downloads.at(-1).cancelled,true);
  assert.match(s.current,/870\.webp$/);
  assert.equal(s.delay,3200);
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

const outgoing='c5edf6a42778';
const legacy24='9a76a60ea801';
const retired=[outgoing,'e01fb26f3e11','b2fa161b098f','5205d83962ea',legacy24];
const active=root.split('/film/')[1].split('/')[0];
const base=path.join(__dirname,'..');
const worker=path.join(base,'continuity.js');
const origin='https://example.org';
const prefix=origin+'/music-video/assets/film/';
const asset=(...parts)=>fs.readFileSync(path.join(base,'assets','film',...parts));

test('native playlists select the current cut and older players get their required startup groups',()=>{
  if (!fs.existsSync(worker)) return; // Isolated pre-publication stage
  assert.ok(fs.readFileSync(worker,'utf8').includes("const active = '"+active+"'"));
  assert.ok(!retired.includes(active));
  for(const old of retired) {
    const master=asset(old,'adaptive.m3u8').toString();
    for(const size of ['wide','small','flow','lean']) {
      assert.ok(master.includes('../'+active+'/'+size+'/index.m3u8'));
      const playlist=asset(old,size,'index.m3u8').toString();
      assert.ok(playlist.includes('../../'+active+'/'+size+'/start.mp4'));
      assert.equal(playlist.split('../../'+active+'/'+size+'/').length-1,48);
      if(!retired.slice(0,2).includes(old) && (size==='flow' || size==='lean'))continue;
      for(const part of ['00','01','02','03','04'].slice(0,old===outgoing?5:2)) {
        const bytes=asset(active,size,part+'.m4s');
        const expected=old===legacy24 ? Buffer.concat([asset(active,size,'start.mp4'),bytes]) : bytes;
        assert.ok(asset(old,size,part+'.m4s').equals(expected));
      }
    }
  }
});

// Execute the worker without a network or a browser. Real Request objects
// enforce the same request-header cloning and guards as the player.
function bridge(fetch=async request=>request) {
  let onFetch;
  const self={location:{origin},addEventListener(name,fn){if(name==='fetch')onFetch=fn;}};
  vm.runInNewContext(fs.readFileSync(worker,'utf8'),{self,URL,Request,Response,Headers,ReadableStream,fetch});
  return async (url,options)=>{
    let result;
    onFetch({request:new Request(url,options),respondWith(reply){result=reply;}});
    return result;
  };
}

test('an already open page maps its current lyrics and both adjusted chorus cues in both formats',async()=>{
  if(!fs.existsSync(worker))return;
  const route=bridge();
  for(const old of retired) {
    for(const [from,to] of [['0','0'],['1990','1990'],['6986','7004'],['16212','16195'],['26700','26700']]) {
      for(const [dir,ext] of [['frames','webp'],['stills','avif']]){
        const request=await route(prefix+old+'/'+dir+'/'+from+'.'+ext);
        assert.equal(request.url,prefix+active+'/'+dir+'/'+to+'.'+ext);
        assert.ok(stages.some(t=>Math.round(t*100)===Number(to)));
      }
    }
  }
  for(const suffix of ['frames/other.webp','frames/1.png','frames/999999.webp','frames/123.webp.jpg',
    'frames/0.avif','stills/0.webp','wide/47.m4s','lean/99.m4s','unknown/00.m4s']) {
    assert.equal(await route(prefix+outgoing+'/'+suffix),undefined);
  }
  for(const revision of [active,'aaaaaaaaaaaa']) {
    assert.equal(await route(prefix+revision+'/frames/0.webp'),undefined);
    assert.equal(await route(prefix+revision+'/wide/00.m4s'),undefined);
  }
  const oldFrame=prefix+outgoing+'/frames/0.webp';
  assert.equal(await route(oldFrame,{method:'POST'}),undefined);
  assert.equal(await route(oldFrame.replace('example.org','external.org')),undefined);
});

test('a retired seek never applies old byte offsets to a different encode',async()=>{
  if(!fs.existsSync(worker))return;
  const route=bridge();
  for(const size of ['wide','small','lean','flow']) {
    for(const old of retired.slice(0,-1)) {
      const url=prefix+old+'/'+size+'/46.m4s';
      const request=await route(url,{headers:{Range:'bytes=75849-','If-Range':'"old"'}});
      assert.equal(request.url,prefix+active+'/'+size+'/46.m4s');
      assert.ok(!request.headers.has('range')&&!request.headers.has('if-range'));
      const playlist=await route(prefix+old+'/'+size+'/index.m3u8?v=2');
      assert.equal(playlist.url,prefix+active+'/'+size+'/index.m3u8?v=2');
    }
  }
});

test('the 24 fps player gets the new sequence header even on a cold seek',async()=>{
  if(!fs.existsSync(worker))return;
  const header=asset(active,'small','start.mp4'), data=asset(active,'small','00.m4s');
  const route=bridge(async request=>{
    assert.ok(request.href || !request.headers.has('range'));
    const url=request.href||request.url;
    assert.ok(url.startsWith(prefix+active+'/small/'));
    const bytes=url.endsWith('start.mp4') ? header : data;
    return new Response(bytes,{headers:{'Content-Length':String(bytes.length)}});
  });
  const response=await route(prefix+legacy24+'/small/00.m4s',{headers:{Range:'bytes=1054-'}});
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(+response.headers.get('content-length'),header.length+data.length);
  assert.ok(Buffer.from(await response.arrayBuffer()).equals(Buffer.concat([header,data])));
});

test('native recovery is a self-contained fast-start MP4 with the same 66 onsets',()=>{
  const release=root.split('/').filter(Boolean).at(-1);
  const track='stream/true-nature-'+release+'.mp4';
  const dir=path.resolve(__dirname,'..');
  const read=file=>fs.readFileSync(path.join(dir,file),'utf8');
  const page=read('index.html');
  assert.ok(page.includes('src="'+track+'"') && page.includes('href="'+track+'"'));
  assert.ok(source.includes('music-video/'+track) && read('legacy.js').includes('music-video/'+track));
  assert.match(page,/<video controls playsinline preload="metadata"/);
  assert.doesNotMatch(page,/<script|autoplay/);
  const file=fs.readFileSync(path.join(dir,track));
  assert.equal(file.toString('ascii',4,8),'ftyp');
  const header=file.subarray(file.indexOf('moov'),file.indexOf('mdat'));
  for(const tag of ['avc1','mp4a','pasp'])assert.ok(header.includes(tag));
  const avc=header.indexOf('avc1');
  assert.deepEqual([header.readUInt16BE(avc+28),header.readUInt16BE(avc+30)],[1920,1080]);
  assert.ok(file.length<12500000,'keep the progressive copy below 12.5 MB');
  const cues=read('stream/lyrics.vtt').trim().split(/\n\n/).slice(1);
  const stamp=s=>s.split(':').reduce((n,part)=>n*60+Number(part),0);
  const sung=lines.filter(([,words])=>words);
  assert.equal(cues.length,66);
  let last=0;
  cues.forEach((cue,i)=>{
    const [n,time,text]=cue.split('\n'), [from,to]=time.split(' --> ').map(stamp);
    assert.equal(Number(n),i+1);
    assert.equal(text,sung[i][1]);
    assert.ok(from>=last && to>from && Math.abs(from-sung[i][0])<.001);
    last=to;
  });
  assert.ok(Math.abs(last-8300/30)<.001);
});

test('old lean byte ranges cannot start inside a re-encoded frame',async()=>{
  if(!fs.existsSync(worker))return;
  const route=bridge();
  const before=prefix+active+'/lean/01.m4s';
  const request=await route(before,{headers:{Range:'bytes=74977-','If-Range':'"old"'}});
  assert.equal(request.url,before+'?v=3');
  assert.ok(!request.headers.has('range') && !request.headers.has('if-range'));
  assert.equal(await route(before+'?v=3',{headers:{Range:'bytes=77655-'}}),undefined);
  assert.equal(await route(prefix+active+'/lean/03.m4s'),undefined);
});


test('the inline shoreline animates from the song clock and releases its full-size surface',()=>{
  const calls=[];
  const context=new Proxy({}, {get:(_,key)=>(...args)=>calls.push([key,...args])});
  const s=session({context,print:{complete:true,naturalWidth:2904},connection:{downlink:8}});
  s.state('stills');s.play();
  assert.equal(s.downloads.length,0);
  s.sample(.08);
  assert.deepEqual([s.surface.width,s.surface.height],[2904,1080]);
  const count=calls.length;
  s.sample(.08);
  assert.equal(calls.length,count,'do not redraw a stuck song');
  s.sample(.4);
  assert.ok(calls.length>count && calls.some(([op])=>op==='bezierCurveTo'));
  assert.ok(!calls.some(([op])=>['arc','ellipse','fill'].includes(op)),'no glow or bird');
  s.tick(3.5);s.arrive();
  assert.equal(s.current,undefined);
  s.tick(4.25);
  assert.match(s.current,/frames\/420\.webp$/);
  s.sample(4.25);
  assert.ok(calls.some(([op])=>op==='arc'));
  s.sample(31);
  assert.ok(calls.some(([op])=>op==='ellipse'));
  s.pause();
  assert.equal(s.running,false);
  s.play();s.sample(31.1);
  s.video(false);
  assert.equal(s.running,false);
  assert.equal(s.surface,null);
  assert.equal(s.current,undefined);
  assert.equal(s.song.paused,false);
  s.video(true);s.sample(32);
  assert.ok(s.surface);
  s.film(true);
  assert.equal(s.running,false);
  assert.equal(s.surface,null);
});

test('no rendering context still leaves the CSS recovery sequence functional',()=>{
  const s=session({context:null});
  s.state('stills');s.play();s.sample(.6);
  assert.equal(s.running,false);
  assert.equal(s.surface,null);
  s.seek(116);s.arrive();
  assert.equal(s.rippling,true);
  s.video(false);
  assert.equal(s.rippling,false);
});
