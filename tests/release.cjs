const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[];p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('dialog',d=>d.accept())
 if(!process.argv[2])await p.route('**/*',r=>{let f=new URL(r.request().url()).pathname.split('/').pop()||'index.html';return r.fulfill({path:f})})
 await p.goto(process.argv[2]||'http://localhost/evergrove/')
 await p.click('#guide')
 await p.click('button:has-text("Place cottage")')
 await p.mouse.click(640,370)
 console.log(await p.innerText('aside'))
 await p.click('#menu')
 await p.click('#saves')
 await p.locator('#slots button').first().click()
 await p.locator('#slots button').nth(1).click()
 await p.click('#play')
 await p.waitForSelector('#stats:not(:empty)')
 const metrics=await p.evaluate(async()=>{
 const initial=frameCount,start=performance.now()
 let frames=0
 while(performance.now()-start<2000){await new Promise(requestAnimationFrame);frames++}
 return [(frameCount-initial)*1000/(performance.now()-start),world.people,world.sites.length]
 })
 console.log('Headless rendered fps, citizens, sites',metrics)
 await p.click('#home')
 await p.click('#openCouncil')
 for(let i=0;i<await p.locator('#tabs button').count();i++)await p.locator('#tabs button').nth(i).click()
 await p.click('#council form button')
 await p.evaluate(()=>{
 if(!validExtras(world))throw Error('invalid save')
 stores.science=1000
 council(8)
 })
 await p.locator('#records button:has-text("Agriculture")').first().click()
 await p.click('#council form button')
 await p.evaluate(()=>{
 if(level('Agriculture')!==1)throw Error('research')
 blueprint='Quarry';tap(300,160)
 if(!works.length)throw Error('construction')
 spell='Wildfire';tap(300,160)
 if(!world.events.length)throw Error('spell')
 for(let i=0;i<400;i++)simulate(.1)
 if(works[0].wait||world.events.length||stores.stone<=25)throw Error('production')
 })
 await p.evaluate(()=>{
 works.push({type:'Dock',x:300,y:160,wait:0,level:1})
 world.wood=100
 council(12)
 })
 await p.locator('#records button:has-text("Launch")').click()
 await p.click('#council form button')
 await p.evaluate(()=>{
 if(fleet.length!==1)throw Error('launch')
 campaign(home,0);world.realms[0].status='War';launch(0)
 for(let j=0;j<120;j++)seaStep(.1)
 if(fleet.every(s=>s.hp===45))throw Error('naval battle')
 world.food=0
 for(let i=0;i<8;i++){world.food=0;for(const sys of systems)sys.tick?.(10)}
 if(ranks(war(0),home).length)throw Error('surrender')
 })

 await p.click('#menu')
 await p.click('#setup')
 await p.fill('#seedValue','543')
 await p.selectOption('#shape','Islands')
 await p.selectOption('#count','2');await p.selectOption('#size','20');await p.check('#fog')
 await p.click('#create')
 await p.click('#play')
 await p.waitForSelector('#stats:not(:empty)')
 assert.equal(await p.evaluate(()=>validLand(world)&&!alive(1)&&world.size===20&&world.fog&&world.seed===543&&world.shape==='Islands'),true)
 await p.evaluate(()=>uprising(16))
 await p.click('#openCouncil')
 await p.locator('button:has-text("Negotiate")').click()
 await p.click('#council form button')
 assert.equal(await p.evaluate(()=>court.revolt===null&&world.tax===0),true)
 await p.evaluate(()=>{
 uprising(16)
 court.revolt.deadline=t
 for(let j=0;j<1000&&court.revolt;j++)rebelStep(.08)
 if(court.revolt||!validLand(world))throw Error('Revolt stuck')
 })
 console.log('Rebellion and tax negotiation passed')

 if(process.argv[2]){
 await p.evaluate(()=>navigator.serviceWorker.ready)
 await p.context().setOffline(true);await p.reload()
 await p.click('#play');await p.waitForSelector('#stats:not(:empty)')
 console.log('Offline reload passed')
 }
 assert.deepEqual(errors,[])
 console.log('Release test passed')
 }finally{await b.close()}
})()
