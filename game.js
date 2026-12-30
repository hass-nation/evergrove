let c
const $=s=>document.querySelector(s), canvas=$('canvas')
c=canvas.getContext('2d')
const saved=()=>{try{return JSON.parse(localStorage.evergrove1)}catch{}}
const initial=()=>({theme:0,time:0,wood:80,food:45,people:8,sites:[
 [205,126,1],[262,115,1],[321,135,1],[230,191,1],[330,185,1],
 [174,186,2],[215,89,2],[380,191,2],[377,132,4]]})
const world=saved()||initial()
world.seed??=42
world.log??=['Settlers founded Evergrove']
world.weather??='Clear'
world.removed??=[]
world.folk??=[]
world.seed=Math.max(1,world.seed)
let replacing=false;function save(){if(replacing)return;try{localStorage.evergrove1=JSON.stringify(world)}catch{$('aside').textContent='Storage unavailable • session only'}}
const theme=$('header select')
theme.selectedIndex=world.theme
theme.onchange=()=>{document.body.dataset.theme=world.theme=theme.selectedIndex;save()}
theme.onchange()
let mode=0,rate=1,W,H,t=world.time
let zoom=1,cx=270,cy=150
function resize(){
 let scale=Math.min(innerWidth/390,innerHeight/295,Math.max(2,innerWidth/640))
 W=canvas.width=Math.round(innerWidth/scale/zoom)
 H=canvas.height=Math.round(innerHeight/scale/zoom)

}
onresize=resize;resize()
let frameCount=0
let previous=performance.now(),entities=[],follow=null,left,topY
function frame(now){
 requestAnimationFrame(frame)
 if(now-previous<(world.quiet?32:15))return
 let dt=Math.min(.15,(now-previous)/1000)*rate
 frameCount++;previous=now
 if(!terrain)landscape()
 if(dt&&!document.querySelector('dialog[open]'))simulate(dt)
 trackBattle()
 if(follow){cx=follow.x;cy=follow.y}
 left=Math.round(cx-W/2);topY=Math.round(cy-H/2)
 c.setTransform(1,0,0,1,-left,-topY)
 rect(left,topY,W,H,'#315b48')
 c.drawImage(terrain,-230,-210)
 for(let i=0;i<70;i++){
 let x=-230+(i*97+t*6)%1000
 if(Math.abs(x-275)>15)rect(x,river(x)+Math.sin(i)*9,4,1,'#b2f9e1')
 }
 drawRealms()
 entities=[...world.animals.map((a,i)=>[Math.round(a.x),Math.round(a.y),5,i]),...forest,...world.sites,...world.folk.map((p,i)=>[Math.round(p.x),Math.round(p.y),0,i])]
 .filter(([x,y])=>x>left-24&&x<left+W+24&&y>topY-8&&y<topY+H+55).sort((a,b)=>a[1]-b[1])
 for(let [x,y,k,i] of entities){
 if(k===3)tree(x,y,season()===2?2:i||0)
 else if(k===5)drawAnimal(x,y,i)
 else if(k)house(x,y,k)
 else person(x,y,i)
 }
 drawBorders()
 drawConvoys()
 drawMilitary()
 for(const sys of systems)sys.draw?.()
 let night=Math.max(0,-Math.cos(t*Math.PI/30))*.46
 rect(left,topY,W,H,['#0000','#ffbe3918','#ed643520','#def6ff60'][season()])
 rect(left,topY,W,H,'rgba(20,24,72,'+night+')')
 if(night>.15)for(let [x,y] of sites(1))for(let a of [-9,7])rect(x+a,y-12,3,4,'#ffdf82')
 if(['Rain','Snow'].includes(world.weather)||season()===3)for(let j=0;j<145;j++)
 rect(left+(j*173+t*9)%W,topY+(j*77+t*(season()===3||world.weather==='Snow'?15:112))%H,1,season()===3?1:5,'#ffffffaa')
 beauty()
 reveal()
 paintMap()
 let label=seasons[season()]+' · Day '+day()+'   People '+world.people+'/'+beds()+'   Wood '+world.wood+'   Food '+world.food
 if($('#stats').textContent!==label)$('#stats').textContent=label
 if(follow)say(follow.name+' · '+follow.job+' · '+follow.action+' · '+follow.energy+'% energy')
}
function buttons(id,items,active,fn){
 items.forEach((item,i)=>{
 let el=document.createElement('button')
 el.innerHTML=item
 el.classList.toggle('on',i===active)
 el.onclick=()=>{for(let b of $(id).children)b.classList.toggle('on',b===el);fn(i)}
 $(id).append(el)
 })
}
const hints=['Tap a villager to follow • drag to pan','Cottage • 20 wood • room for two','Farm • 10 wood • grows food','Plant a tree • 2 food','Meteor • tap to destroy nearby structures','Bless a field • tap wheat for +25 food']
buttons('#tools',['Inspect','Build','Farm','Plant','Meteor','Bless'],0,i=>{follow=null;systems.forEach(sys=>sys.cancel?.());mode=i;say(hints[i])})
buttons('#speed',['Ⅱ','1×','2×','5×'],1,i=>rate=[0,1,2,5][i])
function tap(x,y){
 if(document.body.classList.contains("cinema"))return
 if(commandTap(x,y))return
 if(systems.some(sys=>sys.tap?.(x,y)))return
 tracking=false
 follow=null
 let district=province(x,y)
 if(world.fog&&!world.seen.includes(district))return say("Unexplored province")
 if(inTown(x,y)){pick=district;council(3);return}
 if(mode&&land[district]?.owner!==home){say('Open Borders to claim this province first');return}
 if(!mode&&land[district]?.owner<home){pick=district;council(3);return}
 if(claimed(x,y)>=0){if(!mode)council();else say("Foreign territory • open Council");return}
 if(!mode){
 let hit=entities.slice().reverse().find(([a,b,k])=>Math.abs(a-x)<(k?16:7)&&y<=b+3&&y>b-[18,32,24,33,52,18][k])
 if(!hit)return say(hints[0])
 let [,,k,i]=hit
 if(k===5)return say(world.animals[i].kind+" · wild animal")
 if(!k){follow=world.folk[i];return}
 return say(['','Cottage • 2 beds','Wheat field • rain boosts harvests','Woodland tree','Windmill • village landmark'][k])
 }
 if(mode===4){
 let near=([a,b])=>land[province(a,b)]?.owner===home&&Math.hypot(x-a,y+8-b)<24
 let victims=[...world.sites,...forest].filter(near)
 if(!victims.length)return say('Aim at a building or tree')
 if(!confirm('Remove '+victims.length+' nearby buildings or trees?'))return
 for(let [a,b] of forest.filter(near))world.removed.push(a+','+b)
 forest=forest.filter(s=>!near(s));world.sites=world.sites.filter(s=>!near(s))
 note('A meteor struck the valley');save();return
 }
 if(mode===5){
 if(!sites(2).some(([a,b])=>Math.abs(a-x)<20&&Math.abs(y+10-b)<15))return say(hints[5])
 world.food+=25;note('Blessed harvest • +25 food');save();return
 }
 if(works.some(w=>Math.hypot(w.x-x,w.y-y)<28)||wet(x,y)||x< -205||x>745||y< -165||y>495||Math.abs(y-river(x))<26||[...forest,...world.sites].some(([a,b])=>Math.abs(a-x)<33&&Math.abs(b-y)<27))return say('Choose an open patch of grass')
 let cost=[0,20,10,0][mode]
 if(world.wood<cost||mode===3&&world.food<2)return say('Need more resources')
 world.wood-=cost
 if(mode===3)world.food-=2
 world.sites.push([x,y,mode]);note(['','Cottage built','Wheat planted','Tree planted'][mode]);save()
}
let drag
canvas.onpointerdown=e=>{if(dragStart(e))return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx,cy}}
canvas.onpointermove=e=>{if(box){box.b=screenPoint(e);return}
 if(!drag)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)<5&&!drag.moved)return
 drag.moved=true;follow=null;tracking=false
 cx=Math.max(-90,Math.min(630,drag.cx-dx*W/innerWidth))
 cy=Math.max(-70,Math.min(370,drag.cy-dy*H/innerHeight))
}
canvas.onpointerup=e=>{if(box){finishBox(e);return}
 if(drag&&!drag.moved)tap(Math.round(e.clientX*W/innerWidth)+left,Math.round(e.clientY*H/innerHeight)+topY)
 drag=null
}
canvas.onpointercancel=()=>{drag=null;box=null}
function magnify(f){zoom=Math.min(3,Math.max(.85,zoom*f));resize()}
canvas.onwheel=e=>magnify(e.deltaY>0?.9:1.1)
$('#home').onclick=()=>{tracking=false;follow=null;cx=270;cy=150;zoom=1;resize();say(hints[0])}
$('#plus').onclick=()=>magnify(1.2)
$('#minus').onclick=()=>magnify(1/1.2)
$('#rain').onclick=()=>{
 world.weather=world.weather==='Rain'?'Clear':'Rain'
 note(world.weather==='Rain'?'Rain • richer harvests':'Clear skies');save()
}
$('#journal').onclick=()=>{
 $('#entries').textContent=world.log.join('\n')
 $('#summary').textContent='Seed '+world.seed+' · '+world.weather+' · Year '+(1+Math.floor(t/720))
 $('dialog').showModal()
}
$('#new').onclick=()=>{
 if(!confirm('Replace this saved village with a new world?'))return
 let fresh=initial();fresh.seed=1+Math.floor(Math.random()*999999);fresh.size=Number($('#size').value);fresh.count=Number($('#count').value);fresh.challenge=$('#challenge').value;fresh.theme=world.theme;fresh.shape=$('#shape').value;fresh.fog=$('#fog').checked;fresh.seed=range(Math.floor(Number($('#seedValue').value)||fresh.seed),1,999999)
 try{snapshot('Evergrove Backup');localStorage.evergrove1=JSON.stringify(fresh);replacing=true;location.reload()}catch{say('Storage unavailable')}
}
$('#export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(world)],{type:'application/json'}))
 a.download='evergrove-'+world.seed+'-day-'+day()+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
$('#import').onchange=async e=>{
 try{
 const file=e.target.files[0]
 if(!file||file.size>2000000)throw Error()
 const data=JSON.parse(await file.text())
 const valid=n=>Number.isFinite(n)&&Math.abs(n)<1e9
 const pair=a=>Array.isArray(a)&&valid(a[0])&&valid(a[1])
 if(!validExtras(data)||!validExpansion(data)||![data.time,data.wood,data.food,data.seed].every(n=>valid(n)&&n>=0)||
 ![0,1,2].includes(data.theme)||!['Rain','Clear','Snow','Drought'].includes(data.weather)||
 !Array.isArray(data.sites)||data.sites.length>2000||!data.sites.every(a=>pair(a)&&[1,2,3,4].includes(a[2]))||
 !Array.isArray(data.log)||!data.log.every(s=>typeof s==='string')||
 !Array.isArray(data.removed)||!data.removed.every(s=>typeof s==='string')||
 !Array.isArray(data.folk)||data.folk.length!==data.people||data.people>80||data.people<1||
 !data.folk.every(p=>[p.x,p.y,p.energy,p.wait].every(valid)&&(!p.goal||pair(p.goal))&&typeof p.name==='string'&&typeof p.job==='string'&&typeof p.action==='string'))throw Error()
 if(confirm('Replace the current village with this backup?')){
 localStorage.evergrove1=JSON.stringify(data);replacing=true;location.reload()
 }
 }catch{alert('Could not load this save. Choose an Evergrove village backup.')}
 e.target.value=''
}
addEventListener('pagehide',save)
