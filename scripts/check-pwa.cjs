const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const dist=path.join(__dirname,'../dist');
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'manifest.webmanifest')));
const base='https://example.com/jay-table/';
assert.equal(new URL(manifest.scope,base).href,base);
assert.equal(new URL(manifest.start_url,base).href,base+'today.html');
assert.equal(new URL(manifest.id,base).href,base);
assert.equal(manifest.display,'standalone');
for(const size of [192,512]){
 const icon=manifest.icons.find(i=>i.sizes===`${size}x${size}`);assert(icon);
 const png=fs.readFileSync(path.join(dist,icon.src));assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);
}
for(const file of ['index.html','today.html','install.html']){
 const html=fs.readFileSync(path.join(dist,file),'utf8');
 assert(html.includes('rel="manifest"'));assert(html.includes('apple-touch-icon'));assert(html.includes('pwa.js?v=2'));
 const preview=html.match(/class="install-intro"><img src="([^"]+)"/);
 assert.equal(preview?.[1],manifest.icons.find(icon=>icon.sizes==='192x192').src);
 assert(!/Notification\.requestPermission|pushManager/.test(fs.readFileSync(path.join(dist,'pwa.js'),'utf8')));
}
const handlers={}, stores=new Map();let online=true,claims=0,failPut=false;
const key=r=>typeof r==='string'?r:r.url;
const caches={
 async open(name){if(!stores.has(name))stores.set(name,new Map());const map=stores.get(name);return {
  async addAll(urls){for(const url of urls){assert.equal(url.cache,'reload');const file=new URL(url.url).pathname.replace('/jay-table/','');map.set(url.url,new Response(fs.readFileSync(path.join(dist,file))));}},
  async match(req){return map.get(key(req))?.clone();},
  async put(req,res){if(failPut)throw Error('quota');map.set(key(req),res.clone());}
 };},
 async keys(){return [...stores.keys()];},async delete(name){return stores.delete(name);}
};
const network=async req=>{if(!online)throw Error('offline');const res=new Response('network:'+key(req));Object.defineProperty(res,'type',{value:'basic'});return res;};
const worker=fs.readFileSync(path.join(dist,'sw.js'),'utf8');
const shown=[],opened=[];
vm.runInNewContext(worker.replace(/const firebaseConfig = .*?;/,'const firebaseConfig = {};'),{
 URL,Request,fetch:network,caches,importScripts:()=>{},firebase:{initializeApp:()=>{},messaging:()=>{}},
 self:{skipWaiting:async()=>{assert([...stores.values()][0].has(base+'install.html'));},location:{href:base+'sw.js'},clients:{claim:async()=>claims++,matchAll:async()=>[],openWindow:async url=>opened.push(url)},
 registration:{showNotification:async(title,options)=>shown.push({title,options})},addEventListener:(name,fn)=>handlers[name]=fn}
});
const lifecycle=async name=>{let work;handlers[name]({waitUntil:p=>work=p});await work;};
const request=(file,mode='cors',destination='',method='GET')=>{let result;handlers.fetch({request:{url:new URL(file,base).href,method,mode,destination},respondWith:p=>result=p});return result;};
(async()=>{
 await lifecycle('install');assert.equal(stores.size,1);
 const core=[...stores.values()][0];assert(core.has(base+'today.html'));assert(core.has(base+'menu.js'));
 assert(![...core.keys()].some(k=>k.includes('/foods/')),'do not download the entire food catalog at install');
 stores.set('another-app-cache',new Map());stores.set('jay-table-old',new Map());
 await lifecycle('activate');assert.equal(claims,1);assert(stores.has('another-app-cache'));assert(!stores.has('jay-table-old'));
 online=false;
 for(const route of ['./','index.html','today.html?share=1','install.html'])assert((await(await request(route,'navigate')).text()).includes('재이의 밥상'));
 assert((await(await request('menu.js')).text()).includes('MENUS'));
 assert.equal(request('missing.js'),undefined,'do not return HTML for missing scripts');
 assert.equal(request('../other-site/','navigate'),undefined);assert.equal(request('https://other.example/','navigate'),undefined);assert.equal(request('./','navigate','','POST'),undefined);
 online=true;await request('assets/foods/food-001.png','cors','image');online=false;
 assert((await(await request('assets/foods/food-001.png','cors','image')).text()).includes('network:'));
 await assert.rejects(request('assets/foods/food-002.png','cors','image'),/offline/);
 online=true;failPut=true;assert.equal((await request('assets/foods/food-003.png','cors','image')).status,200);
 let work, intercepted=false;
 handlers.push({data:{json:()=>({data:{kind:'jay-balsang',title:'🍳 엄마, 오늘 아침 챙겨줘!',body:'아침 든든히 먹고 갈래!\n🍱 치즈달걀찜 · 🥣 호박수제비국',tag:'jay-morning'}})},
  waitUntil:p=>work=p,stopImmediatePropagation:()=>intercepted=true});
 await work;
 assert(intercepted);
 assert.equal(shown[0].title,'🍳 엄마, 오늘 아침 챙겨줘!');
 assert.equal(shown[0].options.body,'아침 든든히 먹고 갈래!\n🍱 치즈달걀찜 · 🥣 호박수제비국');
 assert.equal(shown[0].options.tag,'jay-morning');
 handlers.notificationclick({notification:{data:shown[0].options.data,close:()=>{}},waitUntil:p=>work=p,stopImmediatePropagation:()=>{}});
 await work;assert.deepEqual(opened,[base+'today.html']);
 console.log('Passed: PWA install/offline behavior and visible push notification with a scoped click target.');
})().catch(error=>{console.error(error);process.exitCode=1;});
