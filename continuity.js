// An already open page may retain the preceding player's embedded decoder
// configuration and seek offsets. Bridge only its same-origin film paths.
// The active player, navigation, audio and other applications pass through.
(() => {
  const active = '6e3253c8bd87';
  const retired = /^\/music-video\/assets\/film\/(c5edf6a42778|e01fb26f3e11|b2fa161b098f|5205d83962ea|9a76a60ea801)\/(adaptive\.m3u8|frames\/(?:0|[1-9]\d{0,4})\.webp|stills\/(?:0|[1-9]\d{0,4})\.avif|(?:wide|small|flow|lean)\/(?:index\.m3u8|start\.mp4|init\.mp4|(?:[0-3]\d|4[0-6])\.m4s))$/;
  const root = '/music-video/assets/film/' + active + '/';
  // The host also bridges cached, pre-split pages to this release.
  self.trueNatureFilmRoot = root;
  self.trueNatureWithHeader = appendHeader;
  // The same two backing vocals now enter a fraction of a second earlier
  // or later. Old tabs address their recovery pictures by the old onsets.
  const cues = {'6986':'7004','16212':'16195'};
  self.addEventListener('fetch', event => {
    const request=event.request;
    if (request.method!=='GET' || request.mode==='navigate')return;
    const url=new URL(request.url);
    if(url.origin!==self.location.origin)return;
    // A tab from the previous build may request byte offsets from the
    // old 2–14 second groups. Only the new URLs have matching offsets.
    if (url.pathname.startsWith(root) && !url.search &&
        /^lean\/0[012]\.m4s$/.test(url.pathname.slice(root.length))) {
      url.search='?v=3';
      const updated=new Request(url.href,request);
      updated.headers.delete('range');
      updated.headers.delete('if-range');
      event.respondWith(fetch(updated));
      return;
    }
    const match=retired.exec(url.pathname);
    if(!match || match[1]===active)return;
    const [,revision,part]=match;
    url.pathname=root+part.replace(/\/(6986|16212)\./,(_,cue)=>'/'+cues[cue]+'.');
    const mapped=new Request(url.href,request);
    if(part.endsWith('.m4s')) {
      // A byte position in a retired encoding can land inside a new frame.
      // All MSE players accept a complete 200 response for their group.
      mapped.headers.delete('range');
      mapped.headers.delete('if-range');
      if(revision==='9a76a60ea801' && !request.destination) {
        // The 24 fps player embedded an incompatible clock. Send the new
        // header before the group, even on a seek without prior media.
        event.respondWith(appendHeader(mapped,url));
        return;
      }
    }
    event.respondWith(fetch(mapped));
  });
  async function appendHeader(request,url) {
    const [init,data]=await Promise.all([
      fetch(new URL('start.mp4',url),{cache:'force-cache',signal:request.signal}),
      fetch(request)
    ]);
    if(!init.ok || data.status!==200 || !data.body)return init.ok?data:init;
    const header=new Uint8Array(await init.arrayBuffer());
    const reader=data.body.getReader();
    const stream=new ReadableStream({
      start(controller){controller.enqueue(header);},
      async pull(controller){
        const {value,done}=await reader.read();
        if(done)controller.close();
        else controller.enqueue(value);
      },
      cancel(reason){return reader.cancel(reason);}
    });
    const headers=new Headers({'Content-Type':'video/mp4','Cache-Control':'no-store'});
    const length=Number(data.headers.get('content-length'));
    if(length>0)headers.set('Content-Length',String(length+header.byteLength));
    return new Response(stream,{headers});
  }
})();
