// Keep a cached page playable while the new service worker is installing.
// Run after installing a verified streaming release. Publish only current
// pictures at these compatibility addresses. No prior frames are copied.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const player=fs.readFileSync(path.join(root,'player.js'),'utf8');
const current=player.match(/const filmRoot = 'music-video\/assets\/film\/([a-f0-9]{12})\//)[1];
const film=path.join(root,'assets/film');
const worker=path.join(root,'continuity.js');
const code=fs.readFileSync(worker,'utf8');
const prior=code.match(/film\\\/\(([0-9a-f|]+)\)/)[1].split('|');
assert(!prior.includes(current));
assert(prior.length===3 && prior.every(s=>s.length===12));
fs.writeFileSync(worker,code.replace(/const active = '[a-f0-9]{12}';/,"const active = '"+current+"';"));
for(const old of prior) {
  const compatible=old!=='9a76a60ea801';
  const source=path.join(film,current);
  const entry=path.join(film,old);
  fs.mkdirSync(entry,{recursive:true});
  // Some native HLS clients use their own HTTP stack outside the worker.
  // Keep their playlists small and point them directly to the active cut.
  const master=fs.readFileSync(path.join(source,'adaptive.m3u8'),'utf8');
  fs.writeFileSync(path.join(entry,'adaptive.m3u8'),master.replace(/^(wide|small|lean|flow)\//gm,'../'+current+'/$1/'));
  for(const tier of ['small','wide']) {
    const from=path.join(source,tier);
    const to=path.join(entry,tier);
    fs.mkdirSync(to,{recursive:true});
    const prefix='../../'+current+'/'+tier+'/';
    const playlist=fs.readFileSync(path.join(from,'index.m3u8'),'utf8');
    fs.writeFileSync(path.join(to,'index.m3u8'),playlist.replace('URI="start.mp4"','URI="'+prefix+'start.mp4"')
      .replace(/^(\d+\.m4s)/gm,prefix+'$1'));
    const init=fs.readFileSync(path.join(from,'start.mp4'));
    // A preload can race activation. Cover 26 seconds for the previous
    // release, and the first 8 seconds for earlier builds. The service
    // worker remaps the rest. Prepend a fresh clock to 24 fps requests.
    const keep=old===prior[0]?5:2;
    for(const name of ['00.m4s','01.m4s','02.m4s','03.m4s','04.m4s'].slice(0,keep)) {
      const bytes=fs.readFileSync(path.join(from,name));
      fs.writeFileSync(path.join(to,name),compatible ? bytes : Buffer.concat([init,bytes]));
    }
  }
}
