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
 let dest=rest&&p.home?targets[p.home-1]:targets[(i+Math.floor(t/10))%targets.length]
 p.action=rest?'Resting':!dest?'Foraging':p.job==='Farmer'?'Harvesting':'Gathering wood'
 if(!rest&&!['Farmer','Forester'].includes(p.job)){
 const station=activeWorks().find(w=>w.type===['','','Mine','Warehouse','Smithy','Market','Barracks','Clinic','School','Dock','Ranch','Library'][professions.indexOf(p.job)])
 p.action='Working';dest=station?[station.x,station.y]:[260+i%6*6,150]
 }
 p.goal=dest?[dest[0]+i%5-2,dest[1]+4]:[180+(i*13+Math.floor(t))%170,150]
 p.path=(south(p.x,p.y)!==south(...p.goal)||wet((p.x+p.goal[0])/2,(p.y+p.goal[1])/2))?route(p.x,p.y,...p.goal):[]
 p.stage=0
}
function simulate(dt){
 const before=t
 t+=dt
 world.time=t
 rebelStep(dt)
 seaStep(dt)
 affairs(before,dt)
 tickSystems(before)
 if(seasonAt(before)!==season())note(seasons[season()]+' has arrived')
 world.folk.forEach((p,i)=>{
 if(!alive(home)){p.action="Under occupation";p.goal=null;return}
 if(p.age<18){p.action="Studying";p.skill+=dt/30;return}
 if(p.wait>0){p.wait-=dt;return}
 if(!p.goal||land[province(...p.goal)]?.owner<home)choose(p,i)
 if(p.path?.length){const [a,b]=p.path[0],d=Math.hypot(a-p.x,b-p.y);if(d<=dt*15)p.path.shift();else{p.x+=(a-p.x)*dt*15/d;p.y+=(b-p.y)*dt*15/d}return}
 let [x,y]=p.goal
 if(!p.stage&&south(p.x,p.y)!==south(x,y))p.stage=1
 if(p.stage){
 let side=south(x,y)?1:-1
 x=275;y=river(275)+(p.stage===1?-side:side)*22
 }
 let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),step=dt*(1+level("Transportation")*.12)*(p.health>40?15:9)*(works.some(w=>w.type==="Road"&&Math.hypot(w.x-p.x,w.y-p.y)<22)?2:1)
 if(d>step){
 p.x+=dx*step/d;p.y+=dy*step/d
 if(!p.stage&&Math.abs(p.x-275)>11&&Math.abs(y-river(x))>16){
 let bank=river(p.x)
 p.y=south(x,y)?Math.max(bank+16,p.y):Math.min(bank-16,p.y)
 }
 return
 }
 if(p.stage){p.stage=p.stage===1?2:0;return}
 if(p.action==='Resting'){p.energy=100;if(p.pack){p.pack--;p.hunger=Math.max(0,p.hunger-3)}}
 else{
 p.energy-=p.trait==="Patient"?9:12;p.skill++;p.pack=Math.min(5,p.pack+1)
 if(p.action==='Working')p.skill++
 else if(p.action==='Gathering wood')world.wood+=2
 else world.food+=p.action==='Foraging'?1:Math.max(1,level("Agriculture")+Math.min(5,sites(2).length)+(world.weather==='Rain'?2:world.weather==='Drought'?-2:0)-(season()===3?2:0))
 }
 p.wait=3;p.goal=null
 })
 if(Math.floor(t/12)!==Math.floor(before/12)){
 world.food=Math.max(0,world.food-world.people)
 if(world.food>=25&&world.people<beds()&&world.people<80){
 arrive();assignFamily(world.people);population(folk[world.people],world.people);world.people++;world.food-=15;note(world.people===20?'Milestone • 20 villagers!':world.folk.at(-1).name+' moved in')
 }else if(!world.food)note('Food is low • plant wheat or call rain')
 }
 if(Math.floor(t/5)!==Math.floor(before/5))save()
}
function seasonAt(n){return Math.floor(n/180)%4}
