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

function session({reduced=false}={}){
  let clock=0, callback, displaying=null, observe;
  const downloads=[], song=Object.assign(new EventTarget(),{currentTime:0,paused:true});
  const choice=Object.assign(new EventTarget(),{checked:false});
  const frame={dataset:{frames:root+'frames/'},classList:new Set(),append(image){displaying=image;}};
  frame.classList.contains=frame.classList.has;
  const home={hidden:false};
  const doc=Object.assign(new EventTarget(),{getElementById:()=>home});
  const host={querySelector:q=>q==='.coast-frame'?frame:choice};
  class Image {
    set src(value){downloads.push(this);this.url=value;}
    removeAttribute(){this.cancelled=true;}
    remove(){if(displaying===this)displaying=null;}
  }
  const motion=Object.assign(new EventTarget(),{matches:reduced});
  const window=Object.assign(new EventTarget(),{matchMedia:()=>motion});
  class MutationObserver{
    constructor(f){observe=f;}
    observe(){}
  }
  const sequence=source.slice(source.indexOf('  function mountSequence(song)'),source.indexOf('  function mountViewing()'));
  vm.runInNewContext(sequence+'\nmountSequence(song)',{
    Image,MutationObserver,document:doc,host,song,lines,interludes,window,
    setTimeout(fn,delay){assert.equal(delay,4500);callback=fn;return ++clock;},
    clearTimeout(id){if(id===clock)callback=null;}
  });
  return {song,home,choice,downloads,get current(){return displaying?.url;},
    play(){song.paused=false;song.dispatchEvent(new Event('playing'));},
    tick(t){song.currentTime=t;song.dispatchEvent(new Event('timeupdate'));},
    film(flag){if(flag)frame.classList.add('filming');else frame.classList.delete('filming');observe();},
    fire(){const f=callback;callback=null;f?.();},
    arrive(){downloads.at(-1).onload?.();}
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
  s.choice.checked=true;s.choice.dispatchEvent(new Event('change'));
  s.fire();s.arrive();assert.match(s.current,/1312\.webp$/);
  s.song.ended=true;s.song.dispatchEvent(new Event('ended'));
  assert.equal(s.current,undefined);
});

test('retired player routes serve only the new cut while the worker updates', () => {
  const base=path.join(__dirname,'..');
  const worker=path.join(base,'continuity.js');
  if (!fs.existsSync(worker)) return; // Isolated pre-publication stage
  const active=root.split('/film/')[1].split('/')[0];
  assert.ok(fs.readFileSync(worker,'utf8').includes("const active = '"+active+"'"));
  const asset=(...parts)=>fs.readFileSync(path.join(base,'assets','film',...parts));
  for (const old of ['5205d83962ea','9a76a60ea801']) {
    for (const size of ['wide','small']) {
      const playlist=asset(old,size,'index.m3u8').toString();
      assert.ok(playlist.includes('../../'+active+'/'+size+'/start.mp4'));
      assert.equal(playlist.split('../../'+active+'/'+size+'/').length-1,48);
      for (const part of ['00','01','02','03','04']) {
        const bytes=asset(active,size,part+'.m4s');
        const expected=old==='9a76a60ea801'
          ? Buffer.concat([asset(active,size,'start.mp4'),bytes]) : bytes;
        assert.ok(asset(old,size,part+'.m4s').equals(expected));
      }
    }
  }
});
