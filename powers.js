world.events??=[]
world.features??=[]
const miracles=['Forest','Mountain','Pond','Settler','Herd','Healing','Harvest','Wildfire','Quake','Flood','Volcano','Twister','Dragon','Portal']
let spell=null
function miracle(x,y){
 if(!spell)return false
 const k=province(x,y)
 if(land[k]?.owner!==home){say('Select your own province');return true}
 const kind=spell;spell=null
 if(kind==='Settler'){
 if(world.people>=Math.min(80,beds())){say('Build a cottage first');return true}
 arrive();assignFamily(world.people);population(folk[world.people],world.people);world.people++
 }else if(kind==='Herd')animal('Deer',x,y)
 else if(kind==='Healing')change('health',100)
 else if(kind==='Harvest')world.food+=40
 else if(kind==='Forest'){
 for(let j=0;j<5;j++){
 let a=x+Math.round(Math.cos(j*1.25)*18),b=y+Math.round(Math.sin(j*1.25)*14)
 if(!wet(a,b)&&land[province(a,b)]?.owner===home)world.sites.push([a,b,3])
 }
 }else if(['Mountain','Pond','Portal'].includes(kind)){
 world.features.push({kind,x,y});terrain=null
 }else{
 world.events.push({kind,x,y,life:12})
 }
 record(kind+' in '+place(k));save();return true
}
systems.push({tap:miracle,cancel(){spell=null},tick(n){
 for(const e of world.events){
 e.life--
 if(e.kind==='Twister')e.x+=5
 if(e.kind==='Dragon')e.y+=Math.sin(n)*6
 for(let w of works)if(Math.hypot(w.x-e.x,w.y-e.y)<40)w.wait=10
 for(let p of folk)if(Math.hypot(p.x-e.x,p.y-e.y)<36)p.health=Math.max(5,p.health-4)
 if(e.kind==='Wildfire')world.sites=world.sites.filter(([x,y,k])=>k!==3||Math.hypot(x-e.x,y-e.y)>40)
 if(e.kind==='Flood')world.food=Math.max(0,world.food-1)
 if(e.kind==='Quake'||e.kind==='Volcano')strikeFort(land[province(e.x,e.y)],4)
 }
 world.events=world.events.filter(e=>e.life>0)
 const gates=world.features.filter(f=>f.kind==='Portal').slice(-2)
 if(gates.length===2)for(let p of folk)if(!p.teleport||p.teleport<t){
 const i=gates.findIndex(g=>distance(g,p)<14)
 if(i>=0){p.x=gates[1-i].x;p.y=gates[1-i].y;p.teleport=t+15;p.goal=null}
 }
},draw(){
 for(let {x,y,kind} of world.features){
 if(kind==='Portal'){oval(x,y-12,10,15,'#ce95ff');oval(x,y-12,7,12,'#6542af')}
 if(kind==='Mountain')for(let i=0;i<27;i++)rect(x-27+i,y-i,54-2*i,1,i>20?'#fffce4':'#778384')
 if(kind==='Pond')oval(x,y,21,13,'#58b8cc')
 }
 for(let e of world.events){
 const {x,y,kind}=e
 if(kind==='Dragon'){
 oval(x,y-12,16,6,'#a73422')
 for(let d of [-1,1])for(let i=0;i<18;i++)rect(x+d*i,y-15-i*(1+Math.sin(t*6)),4,15-i*.5,'#e44b32')
 }
 for(let i=0;i<48;i++){
 let r=i%20,a=t*3+i*2
 rect(x+Math.cos(a)*r,y+Math.sin(a)*r-(kind==='Twister'?r*2:0),4,5,kind==='Flood'?'#8ee1ff':kind==='Twister'||kind==='Quake'?'#bbb8ad':i%2?'#ff6633':'#ffda57')
 }
 }
}})
chapter('Powers',()=>{
 node('h3','Shape your provinces')
 node('p','Choose a power and tap the map. Disasters can hurt villagers and interrupt production for repairs. Pair two portals to transport villagers.')
 for(const power of miracles)action(body,power,()=>{resetTools();spell=power;chronicle.close();say('Place '+power+' • Inspect cancels')})
 for(const name of ['Clear','Rain','Snow','Drought'])action(body,name,()=>{world.weather=name;save();renderCouncil()},world.weather===name)
})
