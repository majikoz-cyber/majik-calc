var CACHE='majik-v5';
var ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./prices.json'];
var FONT_HOSTS=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function save(req,res){if(res.ok||res.type==='opaque'){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy)})}return res}
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin===location.origin){
    // network first, so updates and fresh prices arrive; cache when offline
    e.respondWith(fetch(req,{cache:'no-cache'}).then(function(res){return save(req,res)}).catch(function(){
      return caches.match(req,{ignoreSearch:true}).then(function(hit){return hit||(req.mode==='navigate'?caches.match('./index.html'):Response.error())});
    }));
  }else if(FONT_HOSTS.indexOf(url.hostname)>-1){
    e.respondWith(caches.match(req).then(function(hit){return hit||fetch(req).then(function(res){return save(req,res)})}));
  }
});
