'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {gzipSync}=require('node:zlib');
const {source}=require('./player-source.cjs');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const parts=source.split('// BEGIN SHORE SOURCES')[1].split('// END SHORE SOURCES')[0];
const {lines,shoreCue}=vm.runInNewContext(parts+'\n;({lines,shoreCue})');

test('one static print, one song and no other media timeline on either page',()=>{
  for (const code of [source,read('index.html'),read('legacy.js'),read('continuity.js')]) {
    assert.doesNotMatch(code,/<video\b|createElement\(['"]video|\.m4s\b|\.mp4\b|\.m3u8\b|assets\/film|coast-veil|coast-cue/);
  }
  assert.equal(source.match(/<audio\b/g).length,1);
  assert.ok(gzipSync(source).length<35000);
  assert.doesNotMatch(parts,/\b(fetch|XMLHttpRequest|WebSocket|setInterval|setTimeout|performance|Date|requestAnimationFrame)\b/);
  assert.ok(!fs.existsSync(path.join(__dirname,'..','assets/film')));
  const standalone=read('index.html');
  assert.match(standalone,/<base href="\.\.\/">/);
  const hash=require('node:crypto').createHash('sha256').update(source).digest('hex').slice(0,12);
  assert.ok(standalone.includes('music-video/player.js?v='+hash));
  const audio=fs.readFileSync(path.join(__dirname,'..','stream/true-nature.m4a'));
  assert.ok(audio.indexOf('moov')>0 && audio.indexOf('moov')<audio.indexOf('mdat'));
  const header=audio.subarray(0,audio.indexOf('mdat'));
  assert.ok(header.includes('mp4a') && !header.includes('vide') && !header.includes('avc1'));
});

test('all 66 sung captions keep their lyric onsets and text',()=>{
  const cues=read('stream/lyrics.vtt').trim().split(/\n\n/).slice(1);
  const stamp=s=>s.split(':').reduce((n,part)=>n*60+Number(part),0);
  const sung=lines.filter(([,words])=>words);
  assert.equal(sung.length,66);
  assert.equal(cues.length,66);
  let last=0;
  cues.forEach((cue,i)=>{
    const [n,time,text]=cue.split('\n'), [from,to]=time.split(' --> ').map(stamp);
    assert.equal(Number(n),i+1);
    assert.equal(text,sung[i][1]);
    assert.ok(from>=last && to>from && Math.abs(from-sung[i][0])<.001);
    const end=lines[lines.indexOf(sung[i])+1]?.[0]??276.67;
    assert.ok(Math.abs(end-to)<.01);
    last=to;
  });
  assert.ok(Math.abs(last-276.67)<.01);
});

test('first second is quiet and the same song time produces the same drawing after scrubbing',()=>{
  for (let frame=0;frame<=60;frame++)
    assert.ok(Object.values(shoreCue(frame/60)).every(x=>x===0));
  const atGulls=shoreCue(27.06);
  assert.ok(atGulls.flight>.5);
  assert.ok(shoreCue(13.12).swell>0);
  shoreCue(271.5);
  assert.deepEqual(shoreCue(27.06),atGulls);
});

function scene({reduced=false,canvas=true}={}) {
  const element=props=>Object.assign(new EventTarget(),props);
  const song=element({currentTime:0,paused:true,seeking:false,readyState:4,ended:false});
  const toggle=element({setAttribute(k,v){this[k]=v;}});
  const image=element({currentSrc:'shore.avif',complete:true,naturalWidth:2904,parentElement:{classList:{contains:()=>true}}});
  const queue=new Map(), paints=[];
  let id=0;
  const context={setTransform(){},clearRect(){},drawImage(){}};
  const frame=element({dataset:{},clientWidth:1536,querySelector:()=>image,append(n){n.parentNode=this;this.layer=n;}});
  const doc=element({hidden:false,documentElement:{classList:{contains:()=>false}},getElementById:()=>null,
    createElement(){return {style:{},setAttribute(){},append(){},remove(){this.parentNode.layer=null;},getContext:()=>canvas?context:null};}});
  const win=element({matchMedia:()=>element({matches:reduced}),devicePixelRatio:2});
  const host={querySelector:s=>s==='.coast-frame'?frame:toggle};
  const start=source.indexOf('  function mountShore(');
  const setup=source.slice(start,source.indexOf('  function mountViewing()',start));
  vm.runInNewContext(setup+';mountShore(song)',{
    host,song,document:doc,window:win,console:{warn(){}},shoreCue,
    createWater:()=>({sea:(c,t)=>paints.push(t),falls(){}}),createGulls:()=>({patches:[],draw(){}}),
    requestAnimationFrame(cb){queue.set(++id,cb);return id;},cancelAnimationFrame(key){queue.delete(key);}
  });
  const fire=(el,name)=>el.dispatchEvent(new Event(name));
  function step(ms) {
    assert.ok(queue.size<=1);
    const fns=[...queue.values()];queue.clear();
    fns.forEach(fn=>fn(ms));
  }
  return {song,queue,paints,step,toggle,frame,doc,fire};
}

test('a paused seek redraws once, hiding the page suspends work, and resuming uses the song time',()=>{
  const {song,step,fire,paints,toggle,frame,queue,doc}=scene();
  assert.equal(queue.size,0);
  song.paused=false; song.currentTime=.1; fire(song,'playing'); step(100);
  assert.equal(paints.at(-1),.1);
  song.paused=true;fire(song,'pause');step(190);
  song.currentTime=117.8;fire(song,'seeked');step(220);
  assert.equal(paints.at(-1),117.8);assert.equal(queue.size,0);
  song.paused=false;fire(song,'playing');step(230);
  doc.hidden=true;fire(doc,'visibilitychange');assert.equal(queue.size,0);
  song.currentTime=231.4;doc.hidden=false;fire(doc,'visibilitychange');step(300);
  assert.equal(paints.at(-1),231.4);
  fire(toggle,'click');assert.equal(queue.size,0);assert.equal(frame.layer,null);
  song.currentTime=252.1;fire(toggle,'click');step(400);
  assert.equal(paints.at(-1),252.1);assert.equal(song.paused,false);
  song.ended=true;fire(song,'ended');assert.equal(queue.size,0);assert.equal(frame.layer,null);
});

test('reduced motion and unavailable canvas leave the original print and song available',()=>{
  for(const canvas of [true,false]) {
    const {song,toggle,frame,step,fire,queue}=scene({reduced:true,canvas});
    song.paused=false;song.currentTime=.71;fire(song,'playing');step(100);
    assert.equal(queue.size,0);assert.equal(frame.dataset.video,'off');
    fire(toggle,'click');step(200);
    assert.equal(frame.dataset.video,canvas?'on':'off');
    assert.equal(!!frame.layer,canvas);
    assert.equal(song.paused,false);
  }
});
