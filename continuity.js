// When an updated worker claims an open page, that page may still hold the
// preceding player's URLs. Only bridge these three retired cuts. Never cache
// media or intercept the active film, a different application, or navigation.
(() => {
  const active = 'e01fb26f3e11';
  const retired = /^\/music-video\/assets\/film\/(b2fa161b098f|5205d83962ea|9a76a60ea801)\/(adaptive\.m3u8|frames\/(?:0|[1-9]\d{0,4})\.webp|(?:wide|small)\/(?:index\.m3u8|start\.mp4|init\.mp4|(?:[0-3]\d|4[0-6])\.m4s))$/;
  const root = '/music-video/assets/film/' + active + '/';
  self.addEventListener('fetch', event => {
    const request=event.request;
    if (request.method!=='GET' || request.mode==='navigate')return;
    const url=new URL(request.url);
    if(url.origin!==self.location.origin)return;
    const match=retired.exec(url.pathname);
    if(!match)return;
    const [,revision,part]=match;
    url.pathname=root+part;
    // Native HLS loads its own start.mp4. The two earlier 30 fps players
    // carry compatible initialisation data for the 1080-line renditions.
    if(revision!=='9a76a60ea801' || !part.endsWith('.m4s') ||
       request.destination || request.headers.has('range')) {
      event.respondWith(fetch(new Request(url.href,request)));
      return;
    }
    // The older 24 fps MSE player embeds a different sequence header in
    // the page. Switch it to the new clock before each independent segment,
    // even when the user seeks before any earlier bytes are appended.
    event.respondWith(appendHeader(request,url));
  });
  async function appendHeader(request,url) {
    const [init,data]=await Promise.all([
      fetch(new URL('start.mp4',url),{cache:'force-cache',signal:request.signal}),
      fetch(new Request(url.href,request))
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
