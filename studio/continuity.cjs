// Keep a cached page playable while the new service worker is installing.
// Run in the staged release after moving the previous full film tree out.
// Only current media is served, including at compatibility addresses.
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
assert(prior.length===5 && new Set(prior).size===5 && prior.every(s=>s.length===12));
const source=path.join(film,current);
const master=fs.readFileSync(path.join(source,'adaptive.m3u8'),'utf8');
for (const old of prior) {
  assert(!fs.existsSync(path.join(film,old,'wide','46.m4s')), 'Move old full releases out before building compatibility files');
}
for(const old of prior) {
  const entry=path.join(film,old);
  fs.mkdirSync(entry,{recursive:true});
  // Native HLS may fetch outside the worker. Point both master and direct
  // playlists at the active generation, including the lean recovery URL.
  fs.writeFileSync(path.join(entry,'adaptive.m3u8'),master.replace(/^(wide|small|lean|flow)\//gm,'../'+current+'/$1/'));
  for(const tier of ['small','wide','lean','flow']) {
    const from=path.join(source,tier);
    const to=path.join(entry,tier);
    fs.mkdirSync(to,{recursive:true});
    const prefix='../../'+current+'/'+tier+'/';
    const playlist=fs.readFileSync(path.join(from,'index.m3u8'),'utf8');
    fs.writeFileSync(path.join(to,'index.m3u8'),playlist.replace('URI="start.mp4"','URI="'+prefix+'start.mp4"')
      .replace(/^(\d+\.m4s)/gm,prefix+'$1'));
    // The two latest players request lean/flow through MSE. Cover the latest
    // first 26 seconds and the older players' first 8 seconds before the
    // worker claims them. Unmodified groups share Git objects with active.
    if(!prior.slice(0,2).includes(old) && (tier==='lean' || tier==='flow')) continue;
    const init=old==='9a76a60ea801' ? fs.readFileSync(path.join(from,'start.mp4')) : null;
    const keep=old===prior[0]?5:2;
    for(const name of ['00.m4s','01.m4s','02.m4s','03.m4s','04.m4s'].slice(0,keep)) {
      const src=path.join(from,name), dest=path.join(to,name);
      if(init) fs.writeFileSync(dest,Buffer.concat([init,fs.readFileSync(src)]));
      else fs.copyFileSync(src,dest,fs.constants.COPYFILE_FICLONE);
    }
  }
}
fs.writeFileSync(worker,code.replace(/const active = '[a-f0-9]{12}';/,"const active = '"+current+"';"));
