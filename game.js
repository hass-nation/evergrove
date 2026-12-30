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
const theme=$('select')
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
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,w,h,color){
 for(let j=-h;j<=h;j++){
  let d=Math.round(w*Math.sqrt(1-j*j/h/h))
  rect(x-d,y+j,d*2+1,1,color)
 }
}
let seed=42
const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
const river=x=>221+21*Math.sin(x/60)+9*Math.sin(x/25)+Math.min(1,Math.abs(x-270)/240)*18*Math.sin(x/34+world.seed)
const road=y=>277+12*Math.sin(y/34)
const shadow=(x,y,r)=>oval(x,y,r,4,'#34593155')
function tree(x,y,k){
 if(world.theme===1){
 shadow(x,y,10);rect(x-2,y-16,4,17,'#976c48')
 oval(x,y-21,11,14,k===2?'#f69450':'#24896e')
 oval(x-2,y-24,9,11,k===2?'#ffca61':'#62c77d')
 oval(x-5,y-29,4,4,'#c0eb94')
 return
 }
 if(world.theme===2){
 shadow(x,y,10);rect(x-2,y-13,4,13,'#4c3444')
 for(let i=0;i<3;i++)for(let j=0;j<16;j++){
 let w=12-i*2-Math.floor(j*.6)
 if(w<1)continue
 rect(x-w,y-7-i*9-j,w*2,1,'#21334b')
 rect(x-w,y-7-i*9-j,w,1,k===2?'#ab5776':'#426674')
 }
 return
 }
 shadow(x,y,11);rect(x-2,y-12,5,13,'#654531');rect(x-1,y-10,2,10,'#ad713b')
 const colors=[['#225940','#34834b','#62a643','#a5cd51'],['#1a5145','#237254','#439358','#78b650'],['#854132','#ba5527','#e68539','#ffbd48']][k%3]
 for(let j=0;j<3;j++){
 let r=12-j*2,b=y-11-j*7
 oval(x,b,r,7,colors[0]);oval(x,b-2,r-1,7,colors[1])
 oval(x-2,b-4,r-4,5,colors[2]);oval(x-4,b-6,3,2,colors[3])
 }
}
function house(x,y,k){
 shadow(x,y,20)
 if(k===2){
 rect(x-18,y-19,37,21,'#774829')
 for(let j=0;j<4;j++)for(let a=-16;a<=16;a+=3){
 let b=y-17+j*5
 rect(x+a,b-4,2,6,'#db8f2e');rect(x+a,b-5,2,3,'#ffe276')
 }
 return
 }
 if(k===1&&world.theme===1){
 rect(x-15,y-21,30,21,'#fff8d4');rect(x-17,y-24,34,5,'#317e83')
 rect(x-11,y-16,11,10,'#5dbecb');rect(x+4,y-15,7,15,'#976846')
 rect(x-17,y-25,34,2,'#9de0d4');return
 }
 if(k===1&&world.theme===2){
 rect(x-13,y-24,26,24,'#6b586e')
 for(let i=0;i<24;i++){
 let w=16-Math.floor(i*.66)
 rect(x-w,y-23-i,w*2,1,'#392c53')
 rect(x-w,y-23-i,2,1,'#b89765')
 }
 rect(x-3,y-14,6,14,'#291e35')
 for(let a of [-10,6])rect(x+a,y-18,4,8,'#ffcb65')
 rect(x-1,y-49,3,5,'#ffdb72');return
 }
 let h=k===4?34:18
 rect(x-14,y-h,29,h,'#663e2d');rect(x-12,y-h,24,h-3,'#f5ce88')
 rect(x+8,y-h-11,5,12,'#835444')
 for(let j=0;j<3;j++)oval(x+10+Math.sin(t+j)*2,y-h-12-(t*4+j*5)%15,2,2,'#fffbe7aa')
 rect(x-17,y-h,35,3,'#603732')
 for(let j=0;j<14;j++){
 let r=17-j
 rect(x-r,y-h-j,r*2,1,'#76332a')
 rect(x-r+1,y-h-j,r*2-3,1,j%4===0?'#ab422b':'#de6033')
 rect(x-r+1,y-h-j,3,1,'#ffab51')
 }
 rect(x-4,y-13,8,13,'#75432c');rect(x+1,y-7,1,2,'#ffdf74')
 for(let a of [-10,6]){
 rect(x+a,y-13,5,7,'#533b32');rect(x+a+1,y-12,3,4,'#ffeb78')
 rect(x+a-1,y-6,7,2,'#a55b37')
 }
 if(k===4)for(let j=0;j<4;j++){
 let a=t*.55+j*Math.PI/2
 for(let i=0;i<24;i++)rect(x+i*Math.cos(a)-1,y-h+i*Math.sin(a),i<8?2:5,i<8?2:5,i%5?'#fff0be':'#a8774b')
 }
}
let terrain,forest=[]
function landscape(){
 terrain=document.createElement('canvas')
 terrain.width=1000;terrain.height=720
 const W=1000,H=720,screen=c;c=terrain.getContext("2d");c.translate(230,210)
 seed=world.seed;forest=[]
 let l=270-W/2,b=150-H/2
 rect(l-1,b-1,W+3,H+3,'#99c85e')
 for(let i=0;i<W*H/90;i++)oval(l+rnd(W),b+rnd(H),4+rnd(15),2+rnd(5),['#a9d066','#8fc05b','#95c35a'][rnd(3)])
 for(let i=0;i<W*H/22;i++){
 let x=l+rnd(W),y=b+rnd(H)
 rect(x,y,2,1,['#79ae51','#bfde72','#86b551'][rnd(3)])
 if(!rnd(16)){rect(x,y,1,3,'#528c42');rect(x-1,y,3,1,['#fff9dc','#ffb492','#ffe570'][rnd(3)])}
 }
 for(let x=Math.floor(l)-1;x<l+W+2;x++){
 let y=river(x)
 rect(x,y-18,1,37,'#63944a');rect(x,y-16,1,33,'#eac47a')
 rect(x,y-14,1,29,'#86e3cc');rect(x,y-12,1,24,'#42b7bc');rect(x,y-10,1,17,'#359eb3')
 if(!rnd(4))rect(x-6,y+rnd(17)-9,5,1,'#a3efdc')
 if(x>105&&x<430)oval(x,152+6*Math.sin(x/20),4,5+rnd(2),'#e8c07c')
 }
 for(let y=60;y<324;y++)if(Math.abs(y-river(road(y)))>14)oval(road(y),y,6,3,'#e8c07c')
 for(let y=river(275)-21;y<river(275)+22;y+=4){
 rect(265,y,22,4,'#71432e');rect(266,y,20,3,'#cf884a');rect(266,y,20,1,'#f6bf72')
 for(let x of [264,285])rect(x,y-4,3,7,'#855031')
 }
 for(let y=b;y<b+H+35;y+=11)for(let x=l;x<l+W;x+=14){
 let a=Math.round(x+rnd(12)),d=Math.round(y+rnd(10))
 if(Math.abs(d-river(a))<20||Math.abs(a-road(d))<18||Math.abs(d-152)<10)continue
 if(((a-270)/160)**2+((d-145)/95)**2>1+rnd(5)/10 && rnd(5))forest.push([a,d,3,rnd(9)?rnd(2):2])
 }
 forest=forest.filter(([x,y])=>claimed(x,y)===-1&&!inTown(x,y)&&!world.removed.includes(x+','+y)&&!world.sites.some(([a,b])=>Math.abs(a-x)<27&&Math.abs(b-y)<24))
 c=screen
}
const names='Rowan Mira Finn Ivy Ash Luna Theo Willow Robin Hazel Kai Sage'.split(' ')
function person(x,y,i){
 shadow(x,y,4)
 rect(x-2,y-3,2,4,'#543a2c');rect(x+1,y-3,2,3+Math.round(Math.sin(t*9+i)),'#543a2c')
 rect(x-3,y-8,7,6,['#a44338','#396ea0','#864591','#247154'][i%4])
 rect(x-3,y-14,7,6,'#ffc488');rect(x+1,y-12,1,2,'#382626')
 rect(x-4,y-16,9,4,'#743e27');rect(x-4,y-13,3,4,'#743e27')
 if(i%2){rect(x-5,y-15,11,2,'#ffdd7d');rect(x-3,y-18,7,3,'#ebab40')}
}
const say=s=>$('aside').textContent=s
const day=()=>1+Math.floor(t/60)
const season=()=>Math.floor(t/180)%4
const seasons=['Spring','Summer','Autumn','Winter']
const sites=k=>world.sites.filter(s=>s[2]===k&&land[province(s[0],s[1])]?.owner===home)
const beds=()=>sites(1).length*2
function note(s){
 world.log.unshift('Day '+day()+' · '+s)
 world.log.length=Math.min(world.log.length,60)
 say(s)
}
function arrive(){
 let i=world.folk.length
 world.folk.push({x:267+i%7*4,y:150+i%4*3,name:names[i%12]+' '+(i+1),born:day(),job:i%2?'Forester':'Farmer',energy:100,wait:0,action:'Arriving'})
}
while(world.folk.length<world.people)arrive()
const south=(x,y)=>y>river(x)
function choose(p,i){
 const rest=p.energy<22
 let targets=rest?sites(1):p.job==='Farmer'?sites(2):sites(3)
 if(!targets.length&&!rest&&p.job==='Forester')targets=forest.filter(([x,y])=>land[province(x,y)]?.owner===home&&Math.hypot(x-270,y-150)<160&&y<river(x)-20)
 let dest=targets[(i+Math.floor(t/10))%targets.length]
 p.action=rest?'Resting':!dest?'Foraging':p.job==='Farmer'?'Harvesting':'Gathering wood'
 p.goal=dest?[dest[0]+i%5-2,dest[1]+4]:[180+(i*13+Math.floor(t))%170,150]
 p.stage=0
}
function simulate(dt){
 const before=t
 t+=dt
 world.time=t
 affairs(before,dt)
 if(seasonAt(before)!==season())note(seasons[season()]+' has arrived')
 world.folk.forEach((p,i)=>{
 if(!alive(home)){p.action="Under occupation";p.goal=null;return}
 if(p.wait>0){p.wait-=dt;return}
 if(!p.goal||land[province(...p.goal)]?.owner<home)choose(p,i)
 let [x,y]=p.goal
 if(!p.stage&&south(p.x,p.y)!==south(x,y))p.stage=1
 if(p.stage){
 let side=south(x,y)?1:-1
 x=275;y=river(275)+(p.stage===1?-side:side)*22
 }
 let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),step=dt*15
 if(d>step){
 p.x+=dx*step/d;p.y+=dy*step/d
 if(!p.stage&&Math.abs(p.x-275)>11&&Math.abs(y-river(x))>16){
 let bank=river(p.x)
 p.y=south(x,y)?Math.max(bank+16,p.y):Math.min(bank-16,p.y)
 }
 return
 }
 if(p.stage){p.stage=p.stage===1?2:0;return}
 if(p.action==='Resting')p.energy=100
 else{
 p.energy-=12
 if(p.action==='Gathering wood')world.wood+=2
 else world.food+=p.action==='Foraging'?1:Math.max(1,Math.min(5,sites(2).length)+(world.weather==='Rain'?2:0)-(season()===3?2:0))
 }
 p.wait=3;p.goal=null
 })
 if(Math.floor(t/12)!==Math.floor(before/12)){
 world.food=Math.max(0,world.food-world.people)
 if(world.food>=25&&world.people<beds()&&world.people<80){
 arrive();assignFamily(world.people);world.people++;world.food-=15;note(world.people===20?'Milestone • 20 villagers!':world.folk.at(-1).name+' moved in')
 }else if(!world.food)note('Food is low • plant wheat or call rain')
 }
 if(Math.floor(t/5)!==Math.floor(before/5))save()
}
function seasonAt(n){return Math.floor(n/180)%4}
let previous=performance.now(),entities=[],follow=null,left,topY
function frame(now){
 requestAnimationFrame(frame)
 if(now-previous<32)return
 let dt=Math.min(.15,(now-previous)/1000)*rate
 previous=now
 if(!terrain)landscape()
 if(dt)simulate(dt)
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
 let night=Math.max(0,-Math.cos(t*Math.PI/30))*.46
 rect(left,topY,W,H,['#0000','#ffbe3918','#ed643520','#def6ff60'][season()])
 rect(left,topY,W,H,'rgba(20,24,72,'+night+')')
 if(night>.15)for(let [x,y] of sites(1))for(let a of [-9,7])rect(x+a,y-12,3,4,'#ffdf82')
 if(world.weather==='Rain'||season()===3)for(let j=0;j<145;j++)
 rect(left+(j*173+t*9)%W,topY+(j*77+t*(season()===3?15:112))%H,1,season()===3?1:5,'#ffffffaa')
 let label=seasons[season()]+' · Day '+day()+'   👥 '+world.people+'/'+beds()+'   🪵 '+world.wood+'   🌾 '+world.food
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
buttons('#tools',['<i>⌖</i>Inspect','<i>🏡</i>Build','<i>🌾</i>Farm','<i>🌳</i>Plant','<i>☄</i>Meteor','<i>✦</i>Bless'],0,i=>{follow=null;mode=i;say(hints[i])})
buttons('#speed',['Ⅱ','1×','2×','5×'],1,i=>rate=[0,1,2,5][i])
function tap(x,y){
 if(commandTap(x,y))return
 tracking=false
 follow=null
 let district=province(x,y)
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
 if(x< -205||x>745||y< -165||y>495||Math.abs(y-river(x))<26||[...forest,...world.sites].some(([a,b])=>Math.abs(a-x)<33&&Math.abs(b-y)<27))return say('Choose an open patch of grass')
 let cost=[0,20,10,0][mode]
 if(world.wood<cost||mode===3&&world.food<2)return say('Need more resources')
 world.wood-=cost
 if(mode===3)world.food-=2
 world.sites.push([x,y,mode]);note(['','Cottage built','Wheat planted','Tree planted'][mode]);save()
}
let drag
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx,cy}}
canvas.onpointermove=e=>{
 if(!drag)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)<5&&!drag.moved)return
 drag.moved=true;follow=null;tracking=false
 cx=Math.max(-90,Math.min(630,drag.cx-dx*W/innerWidth))
 cy=Math.max(-70,Math.min(370,drag.cy-dy*H/innerHeight))
}
canvas.onpointerup=e=>{
 if(drag&&!drag.moved)tap(Math.round(e.clientX*W/innerWidth)+left,Math.round(e.clientY*H/innerHeight)+topY)
 drag=null
}
canvas.onpointercancel=()=>drag=null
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
 let fresh=initial();fresh.seed=1+Math.floor(Math.random()*999999);fresh.theme=world.theme
 try{localStorage.evergrove1=JSON.stringify(fresh);replacing=true;location.reload()}catch{say('Storage unavailable')}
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
 if(!validExpansion(data)||![data.time,data.wood,data.food,data.seed].every(n=>valid(n)&&n>=0)||
 ![0,1,2].includes(data.theme)||!['Rain','Clear'].includes(data.weather)||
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
