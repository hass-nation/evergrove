const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage();p.setDefaultTimeout(4500)
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
if(!process.argv[2])await p.route('**/*',r=>{let f=new URL(r.request().url()).pathname.split('/').pop()||'index.html';return r.fulfill({path:f})})
await p.goto(process.argv[2]||'http://localhost/evergrove/')
await p.click('#play')
await p.waitForSelector('#stats:not(:empty)')
await p.click('#mini')
await p.click('#home')
await p.click('#openCouncil')
await p.click('#council form button')
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(250)
assert.equal(await p.evaluate(()=>document.body.scrollWidth),390)

console.log(await p.evaluate(()=>[world.people,world.time,document.scripts.length]))
await p.click('#openCouncil')
const chapterCount=await p.locator('#tabs button').count()
for(let i=0;i<chapterCount;i++)await p.locator('#tabs button').nth(i).click()
await p.locator('#tabs button').first().click()
p.on('dialog',d=>d.accept())
await p.locator('button:has-text("Declare war")').first().click()
await p.locator('button:has-text("Command army")').first().click()
await p.selectOption('[aria-label="Squad"]','Cavalry')
await p.mouse.click(180,400,{button:'right'})
assert(await p.evaluate(()=>ranks(war(0),home).some(u=>u.manual)))
await p.evaluate(()=>{
 for(let i=0;i<1200;i++)simulate(.1)
 save()
})
console.log(await p.evaluate(()=>[validCampaign(world),folk.length,world.time,world.reports.length]))

assert.deepEqual(errors,[])
}finally{await b.close()}
})()


