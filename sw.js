const scope=self.registration.scope;
const prefix=scope+'::ritmo-app-cache-';
const cacheId=prefix+'197d1fb9d02cab24';
const files=(["index.html", "app.webmanifest", "192.png", "512.png", "media/06d1a75f1371b0a370f4f447.webp", "media/225600463d6ea49c3abc53f2.webp", "media/6efec81867b5a7089c84985a.webp", "media/25b27ff7a250b39e749ae9da.webp", "media/a6c4716773b25949e1e9132d.webp", "media/858d9d53de6ca996619c77f6.webp", "media/e96625ae7f4657135e4252c0.webp", "media/eb18e6cb9107bfec8dadd1f8.webp", "media/46b5bb346be315945ff4b133.webp", "media/9a778d4fa34a1507a8dbb158.webp", "media/281b0af9c90582f07b77b5f6.webp", "media/b1702719cc159730f64a85f9.webp", "media/362dc59de295515a45e30468.webp", "media/4fff4ab472720895ddc04155.webp", "media/c2fad7c6300a12067a215310.webp", "media/5b3ecfd5cd8443a25543fc0b.webp", "media/91b6ca5c471a337324e7dd35.webp", "media/b800c956c2f51042bb0d0d55.webp", "media/e7a014700c52888c7c04611a.webp", "media/a024593f793a78b76004b340.webp", "media/8d7f7fca51d5cb568912472f.webp", "media/2ed2baf16a9a10f2149c9130.webp", "media/5fbdf25b3667d8ccaee8b12b.webp", "media/98fab0019801e36b4707e4a9.webp", "media/e3d89d6b92538f27363423a4.webp", "media/d2e7b0e18b5457ec773f66e7.webp", "media/b3ca302f7d30dd92466884f2.webp", "media/26c48cf7c488d83ae9913615.webp", "media/b8015b7a1c41004ef61336ae.webp", "media/805b07a359f3568b627f3faa.webp", "media/4254a19100d2a2b27633afe4.webp", "media/f21499942e18cbcbc46a54da.webp", "media/fa9c57fffdd8523c95e7f1f8.webp", "media/314088fd0d409e2443a68b91.webp", "media/e0e1dc64c3c5a7e60493271b.webp", "media/aa455aa36e703951b29a5242.webp", "media/fed88c6fed9f381b66d966f1.webp", "media/04ccbb08eb44c40f206e4418.webp", "media/7cf3885dee071cba2337e7f2.webp", "media/05d1705178651610bf44cb92.webp", "media/4bd1efbe114512eb7ced6e2e.webp", "media/f5d75d081b6c995aebe21939.webp", "media/e325c71c02b614764469d1c0.webp", "media/74ae52fb3661a9e1fcb02666.webp", "media/454ef9247dd232df4cd24d75.webp", "media/fffd5f2ebaf9f7dd25223304.webp", "media/c4f49b933b417855f2b26740.webp", "media/03b8e436274dbb240cae8ff5.webp", "media/660af85ccf956ed873fed5a5.webp", "media/3b89ea3d3f49a9405699e338.webp", "media/be3fdd0ab39b66af3fd1f8fa.webp", "media/6e8e5e889f1d7e0f25c3633a.webp", "media/a663ab57c01f48ed95a4d47c.webp", "media/29796702d63a6d105f87ac33.webp", "media/f87149dfad2e1ddff2e4b153.webp", "media/208c0fb4929ef2ab3a26854b.webp", "media/e524ae071488994bea6f425d.webp", "media/1feecd774bf17e4e0d730102.webp", "media/6db030465f3acefcd559b644.webp", "media/186eab01fd9d9dc608900722.webp", "media/0515f4943f2ef6cfd1b96334.webp", "media/0864b284ece66423e82e0fe5.webp", "media/f9eb4298f9b47c97e021231f.webp", "media/53f87c022814965c67fc3bfa.webp", "media/0cb0f2cee653fd3e1cf965c3.webp", "media/4b00d4d76d2c39617475398b.webp", "media/71baf5034dc246929552de6a.webp", "media/1d64d4a7da7c9cb25400e100.webp", "media/554bf6a85152f6539def91ef.webp", "media/8fdd543b4bc69f34944dd31a.webp", "media/30c41e299505f60e8164fb99.webp", "media/b797b244c9c86f4133b81087.webp", "media/6c6b52d79dd532dde1dcd50a.webp", "media/013367be9471f7d2fd9621a2.webp", "media/7a204f18feb33d7b7988f72d.webp", "media/6e70164b03fba2b382251b84.webp", "media/ad1d8e61a30a39da6952fa38.webp", "media/3081b40797514d36d94e54d6.webp", "media/978ae45f463555af44e41d48.webp", "media/6298f7c76e43360339166778.webp", "media/18810632cd5e95ad11406058.webp", "media/f0582480814269f8dbd56f85.webp", "media/d1a449463f069da43acb19c0.webp", "media/79f961a3e66b6f664e6b92f4.webp", "media/bc1ac0e95ccd530c8ed3baea.webp", "media/57efc1020383cff96e41ee3d.webp", "media/7d70881fa0ff6c2923705a6c.webp", "media/0c8567bf4357708d7af247b1.webp", "media/30e98427bbd834aedb6cbd91.webp", "media/6d985af1cf50649322db81d1.webp", "media/06950dc7d79966258f100d28.webp", "media/4e4525f6bade9ccfafcc5fba.webp", "media/442c7d7338bbbaff71ef1828.webp", "media/eaef17c6fd2c352f03a165fc.webp", "media/dcb645733e10ec2484d49317.webp", "media/048dcd297477b05f045d6093.webp", "media/b6a93da47fdb2583bf842152.webp", "media/9d66f85be8dcc24378508736.webp", "media/cfbf38ee03c3dde6d2730f6f.webp", "media/99fa876a3d4a27fb4187fe74.webp", "media/11652032a7a7c701e52d5282.webp", "media/69cc6a60052f72fe3bb67f82.webp", "media/c9f0dd6dbe6ded7c8a857b27.webp", "media/0fbb5d25ad10e480999e9cea.webp", "media/5a92103aa20e1259435038dc.webp", "media/db28053a478be060cdbc5c6a.webp"]).map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheId).then(cache=>cache.addAll(files)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==cacheId)await caches.delete(key);
      if(/^ritmo-app-cache-[a-f0-9]+$/.test(key)){
        const legacy=await caches.open(key);
        const entries=await legacy.keys();
        if(entries.some(e=>e.url===files[0])&&entries.every(e=>e.url.startsWith(scope)))await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||!url.href.startsWith(scope))return;
  url.search='';url.hash='';
  const key=url.href===scope?files[0]:url.href;
  if(files.includes(key)){
    event.respondWith(caches.open(cacheId).then(cache=>cache.match(key)).then(hit=>hit||fetch(event.request)));
  }
});
