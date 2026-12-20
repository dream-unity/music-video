'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {execFileSync:run} = require('node:child_process');
const lines = fs.readFileSync('timings/lyrics.tsv','utf8').trim().split('\n').map(v=>v.split('\t'));
const words = fs.readFileSync('timings/words.tsv','utf8').trim().split('\n');
assert.equal(lines.length,66);
assert.equal(words.length,278);
function inspect(file,width) {
  const probe=(...args)=>JSON.parse(run('ffprobe',['-v','error',...args,'-of','json',file],{maxBuffer:6e6}));
  const {streams,chapters}=probe('-show_streams','-show_chapters');
  const [video,audio,subs]=streams;
  assert.equal(video.width,width);
  assert.equal(+video.nb_frames,6640);
  assert.equal(video.codec_name,'h264');
  assert.equal(video.avg_frame_rate,'24/1');
  assert.equal(+video.start_time,0);
  assert.equal(+audio.start_time,0);
  assert.equal(audio.codec_name,'aac');
  assert(Math.abs(+video.duration-audio.duration)<1/24);
  assert.equal(subs.codec_name,'mov_text');
  assert.equal(chapters.length,17);
  const packets=probe('-select_streams','v:0','-show_packets','-show_entries','packet=pts_time,flags').packets;
  packets.sort((a,b)=>a.pts_time-b.pts_time);
  let lastKey=-1;
  packets.forEach(({pts_time,flags},i)=>{
    assert(Math.abs(i/24-pts_time)<.00001);
    if(flags.includes('K')) lastKey=i;
    assert(lastKey>=0 && i-lastKey<48);
  });
  const sub=run('ffmpeg',['-v','error','-i',file,'-map','0:s:0','-f','srt','-'],{encoding:'utf8'});
  let rows=sub.trim().split(/\r?\n\r?\n/);
  assert.equal(rows.length,lines.length);
  rows.forEach((row,i)=>{
     let [id,range,text]=row.split(/\r?\n/);
     assert.equal(text,lines[i][2]);
     let [h,m,s,ms]=range.split(' ')[0].split(/[:,]/).map(Number);
     assert(Math.abs(h*3600+m*60+s+ms/1000-lines[i][1])<.002);
  });
  console.log(file,'has 6,640 consecutive frames, aligned audio, 17 chapters, 66 captions');
}
inspect('draft/True-Nature-The-Living-Shore.mp4',1920);
inspect('draft/parts/review.mp4',1152);
const page=fs.readFileSync('draft/True-Nature-Review.html','utf8');
const src=page.split('id="media">data:video/mp4;base64,')[1].split('<')[0];
assert(fs.readFileSync('draft/parts/review.mp4').equals(Buffer.from(src,'base64')));
console.log('Verified embedded review movie against the source bytes.');
