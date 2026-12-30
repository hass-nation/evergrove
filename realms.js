// Realm identity and geography are fixed. Only changing state enters the save.
const nations=[
 {name:'Amberfall',x:22,y:65,color:'#eb8835',gift:'wood'},
 {name:'Bluehaven',x:535,y:55,color:'#5184ce',gift:'food'}
]
const species=['Rabbit','Deer','Fox']
const chronicle=$('#council')
const body=$('#records')
const range=(n,a,b)=>Math.max(a,Math.min(b,n))
function validExpansion(d){
 if(!validLand(d))return false
 if(d.realms===undefined&&d.animals===undefined)return true
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9
 return Array.isArray(d.realms)&&d.realms.length===2&&d.realms.every(r=>
 ['Neutral','Trade','Alliance','War'].includes(r.status)&&
 [r.people,r.food,r.trust,r.elapsed,r.us,r.them,r.guard].every(count)&&r.people<=24)&&
 Array.isArray(d.animals)&&d.animals.length<=48&&d.animals.every(a=>
 species.includes(a.kind)&&[a.x,a.y,a.gx,a.gy].every(v=>Number.isFinite(v)&&Math.abs(v)<1000))&&
 d.folk.every((p,i)=>Array.isArray(p.parents)&&[0,2].includes(p.parents.length)&&
 p.parents.every(j=>count(j)&&j<i)&&count(p.born))
}
world.realms??=nations.map((_,i)=>({people:8+i*2,food:35,trust:20,status:'Neutral',elapsed:0,us:0,them:0,guard:0}))
world.animals??=[]
const folk=world.folk
function roots(i,seen=new Set()){
 if(seen.has(i))return seen
 seen.add(i)
 for(let j of folk[i].parents)roots(j,seen)
 return seen
}
function assignFamily(i){
 const p=folk[i]
 p.parents=[]
 if(i<4)return
 const candidates=folk.slice(0,i).map((_,j)=>j).filter(j=>j<4||day()-folk[j].born>=2)
 for(let j of candidates.reverse()){
 let kin=roots(j)
 let partner=candidates.find(k=>k!==j&&![...roots(k)].some(n=>kin.has(n))&&Math.floor(k/2)===Math.floor(j/2))
 if(partner!==undefined&&folk.filter(q=>q.parents?.includes(j)).length<2){
 p.parents=[Math.min(j,partner),Math.max(j,partner)];return
 }
 }
}
folk.forEach((p,i)=>{
 if(!Number.isInteger(p.born))p.born=day()
 if(!Array.isArray(p.parents)){
 if(i>=4&&i<8)p.parents=i%2?[2,3]:[0,1]
 else assignFamily(i)
 }
})
function animal(kind,x,y){
 if(world.animals.length<48)world.animals.push({kind,x,y,gx:x,gy:y})
}
if(!world.animals.length){
 for(let i=0;i<12;i++)animal(species[i%6===5?2:i%2],125+i*26,110+i%3*24)
}
function wildlife(dt){
 const herd=world.animals
 for(let a of herd){
 let speed=6
 if(Math.hypot(a.gx-a.x,a.gy-a.y)<1){
 a.gx=range(a.x+Math.random()*80-40,110,430)
 a.gy=range(a.y+Math.random()*60-30,80,Math.min(188,river(a.gx)-22))
 }
 if(a.kind==='Fox'){
 let prey=herd.find(b=>b.kind==='Rabbit'&&Math.hypot(b.x-a.x,b.y-a.y)<32)
 if(prey){
 a.gx=prey.x;a.gy=prey.y;speed=10
 if(Math.hypot(a.x-prey.x,a.y-prey.y)<3&&herd.filter(b=>b.kind==='Rabbit').length>2)herd.splice(herd.indexOf(prey),1)
 }
 }
 let d=Math.hypot(a.gx-a.x,a.gy-a.y)||1
 let step=Math.min(1,speed*dt/d)
 a.x+=(a.gx-a.x)*step;a.y+=(a.gy-a.y)*step
 }
}
function peace(i,reason){
 let r=world.realms[i]
 r.status='Neutral';r.trust=0;r.guard=0;r.elapsed=0
 note(nations[i].name+' · '+reason)
}
function affairs(previousTime,dt){
 wildlife(dt)
 if(Math.floor(previousTime)===Math.floor(t))return
 if(Math.floor(t)%45===0&&season()!==3&&world.animals.length<24){
 let a=world.animals.find(a=>a.kind===(Math.floor(t/45)%3?'Rabbit':'Deer'))
 if(a)animal(a.kind,a.x,a.y)
 }
 empireTick()
 world.realms.forEach((r,i)=>{
 if(!alive(i))return
 let n=nations[i]
 r.elapsed++
 if(r.elapsed%15===0){
 r.food+=season()===3?1:5
 if(r.food>=55&&r.people<24&&r.status!=='War'){r.people++;r.food-=25}
 if(['Trade','Alliance'].includes(r.status)){
 let amount=r.status==='Alliance'?12:6
 world[n.gift]+=amount;r.trust=Math.min(100,r.trust+5)
 }
 }
 if(r.status!=='War'||r.elapsed%5)return
 let allies=world.realms.filter(q=>q.status==='Alliance').length
 let power=world.people+allies*5+r.guard+2*(towns(home).length-1)
 r.them=Math.max(0,r.them-Math.ceil(power/3+Math.random()*3))
 r.us=Math.max(0,r.us-Math.ceil((r.people+2*(towns(i).length-1))/3+Math.random()*3))
 if(!r.us||!r.them){
 let win=r.us>0
 if(win){world.food+=20;world.wood+=20;r.food=Math.max(0,r.food-20)}
 else{world.food=Math.max(0,world.food-20);world.wood=Math.max(0,world.wood-20)}
 peace(i,win?'Victory! +20 food and wood':'Defeat · lost up to 20 food and wood')
 capture(win?home:i,win?i:home)
 }
 })
}
function treaty(i,act){
 let r=world.realms[i],n=nations[i]
 if(act==='Visit'){focusAt(n.x,n.y);return}
 if(!alive(home)||!alive(i))return
 if(act==='Gift'&&world.food>=10&&r.status!=='War'){
 world.food-=10;r.food+=10;r.trust=Math.min(100,r.trust+20)
 }else if(act==='Trade'&&r.status==='Neutral'&&r.trust>=40)r.status='Trade'
 else if(act==='Alliance'&&r.status==='Trade'&&r.trust>=70)r.status='Alliance'
 else if(act==='Declare war'&&r.status!=='War'){
 if(!confirm('End treaties and attack '+n.name+'? Defeat costs a province and up to 20 food and wood. Your capital falls last.'))return
 Object.assign(r,{status:'War',us:30,them:30,elapsed:0,trust:0,guard:0})
 }else if(act==='Reinforce'&&r.status==='War'&&world.wood>=15){
 world.wood-=15;r.guard+=5
 }else if(act==='Truce'&&r.status==='War'){peace(i,'Truce signed');save();renderCouncil();return}
 else return
 note(n.name+' · '+act);save();renderCouncil()
}
function drawAnimal(x,y,i){
 let a=world.animals[i],rabbit=a.kind==='Rabbit',fox=a.kind==='Fox'
 let coat=rabbit?'#ffefd3':fox?'#dd6426':'#b5723e',h=rabbit?4:fox?6:9
 c.save();c.translate(x,y);if(a.gx<x)c.scale(-1,1)
 shadow(0,0,4)
 for(let j of [-3,2])rect(j,-h,2,h+(Math.sin(t*8+j)>0?1:0),'#573c30')
 rect(-4,-h-2,8,4,coat);rect(2,-h-5,5,5,coat)
 rect(5,-h-4,1,1,'#301f22');rect(6,-h-2,2,1,'#573c30')
 rect(2,-h-(rabbit?9:7),2,rabbit?5:3,coat)
 if(!fox&&!rabbit){rect(1,-h-9,1,5,'#71482b');rect(-1,-h-8,3,1,'#71482b')}
 if(fox)rect(-9,-h-3,6,3,coat)
 rect(fox?-10:-5,-h-3,2,3,'#fff4da');c.restore()
}
function claimed(x,y){return nations.findIndex(n=>Math.abs(x-n.x)<79&&Math.abs(y-n.y)<60)}
function drawRealms(){
 nations.forEach((n,i)=>{
 const r=world.realms[i],{x,y}=n
 for(let j=0;j<Math.ceil(r.people/4);j++)house(x-44+j%3*44,y-11+Math.floor(j/3)*44,1)
 house(x+65,y+11,2)
 for(let j=0;j<Math.min(9,r.people);j++)person(Math.round(x+Math.sin(t*.3+j)*48),Math.round(y+9+Math.cos(t*.45+j*3)*10),i+1)
 rect(x-1,y-59,2,59,'#684531');rect(x+1,y-59,18,11,flags[land[capitals[i]].owner])
 c.fillStyle='#213e36';c.fillRect(x-45,y-80,90,16)
 c.fillStyle='#fff6d5';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(n.name,x,y-69)
 })
}
function drawConvoys(){
 nations.forEach(({x,y,color},i)=>{
 const r=world.realms[i]
 if(['Trade','Alliance','War'].includes(r.status)){
 let fight=r.status==='War'
 for(let j=0;j<(fight?6:1);j++){
 let f=fight?(j<3?.42:.58)+.06*Math.sin(t+j):(t%15)/15
 let a=Math.round(x+(270-x)*f),b=Math.round(y+(150-y)*f+j*4)
 person(a,b,j<3?i+1:0)
 rect(a-4,b-10,9,4,j<3?color:'#ffe67d')
 if(fight)rect(a+5,b-16,2,13,'#e6e6df')
 else rect(a-8,b-9,6,7,'#9a5428')
 }
 }
 })
}
let tab=0,selected=4
function focusAt(x,y){
 follow=null;cx=x;cy=y;chronicle.close()
}
function node(tag,text,parent=body){
 let el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function action(parent,label,fn,disabled=false){
 let btn=node('button',label,parent);btn.onclick=fn;btn.disabled=disabled
 return btn
}
function council(i=0){
 tab=i
 if(!chronicle.open)chronicle.showModal()
 renderCouncil()
}
function renderCouncil(){
 body.replaceChildren()
 Array.from($('#tabs').children).forEach((b,i)=>b.classList.toggle('on',i===tab))
 if(tab===3)return atlas()
 if(tab===0){
 if(!alive(home)){node("p","Evergrove is occupied. Open Borders to reclaim your capital.");action(body,"Borders",()=>council(3));return}
 node('p','Evergrove   ·   '+world.people+' citizens   ·   '+world.food+' food   ·   '+world.wood+' wood')
 nations.forEach((n,i)=>{
 let r=world.realms[i],card=node('section','')
 card.style.borderLeftColor=n.color
 if(!alive(i)){
 node('h3',n.name+' · ruled by '+titles[land[capitals[i]].owner],card)
 action(card,'Visit',()=>focusAt(n.x,n.y));return
 }
 node('h3',n.name+' · '+r.status+' · '+held(i).length+' provinces',card)
 node('div',r.people+' citizens  ·  '+r.food+' food  ·  '+r.trust+' trust',card)
 const add=(name,label=name,disabled=false)=>action(card,label,()=>treaty(i,name),disabled)
 if(r.status==='War'){
 node('p','Army strength   '+r.us+' / 30   vs   '+r.them+' / 30   ·   Reinforcements +'+r.guard,card)
 node('progress','',card).max=30;card.lastChild.value=r.us
 node('p','Rounds every 5s. The winner takes one province and 20 wood and food. Capitals fall last.',card)
 add('Reinforce','Reinforce · 15 wood',world.wood<15);add('Truce')
 }else{
 node('p',r.status==='Neutral'?'At 40 trust trade brings 6 '+n.gift+' every 15s.':r.status==='Trade'?'Trading '+n.gift+'. At 70 trust an alliance doubles deliveries and adds 5 military power.':'Ally • +5 military power and 12 '+n.gift+' every 15s.',card)
 add('Gift','Gift 10 food · +20 trust',world.food<10||r.trust===100)
 if(r.status==='Neutral')add('Trade','Trade',r.trust<40)
 if(r.status==='Trade')add('Alliance','Alliance',r.trust<70)
 add('Declare war')
 }
 add('Visit')
 })
 action(body,'Return to Evergrove',()=>focusAt(270,150))
 }else if(tab===1){
 selected=range(selected,0,folk.length-1)
 let p=folk[selected]
 let picker=node('select','');picker.setAttribute('aria-label','Citizen')
 folk.forEach((q,i)=>{let opt=node('option',q.name,picker);opt.value=i})
 picker.selectedIndex=selected;picker.onchange=()=>{selected=picker.selectedIndex;renderCouncil()}
 const relatives=(label,ids)=>{
 let line=node('section','');node('b',label,line)
 if(!ids.length)node('span','   None recorded',line)
 for(let j of ids)action(line,folk[j].name,()=>{selected=j;renderCouncil()})
 }
 relatives('Grandparents',Array.from(new Set(p.parents.flatMap(j=>folk[j].parents))))
 relatives('Parents',p.parents)
 node('h3',p.name+' · '+p.job+' · Day '+p.born)
 relatives('Children',folk.flatMap((q,j)=>q.parents.includes(selected)?[j]:[]))
 relatives('Siblings',folk.flatMap((q,j)=>j!==selected&&q.parents.some(k=>p.parents.includes(k))?[j]:[]))
 action(body,'Follow '+p.name,()=>{focusAt(p.x,p.y);follow=p})
 node('p','Select a relative to explore another generation. New households form as the village grows.')
 }else{
 node('p','Foxes chase rabbits. Deer and rabbits breed outside winter. Release an animal for 5 food.')
 for(let kind of species){
 let animals=world.animals.filter(a=>a.kind===kind)
 let card=node('section','')
 node('h3',kind+' · '+animals.length,card)
 action(card,'Locate',()=>focusAt(animals[0].x,animals[0].y),!animals.length)
 action(card,'Release · 5 food',()=>{
 if(world.food<5||world.animals.length>=48)return
 world.food-=5;animal(kind,270,149);note(kind+' released');save();renderCouncil()
 },world.food<5||world.animals.length>=48)
 }
 }
}
$('#openCouncil').onclick=()=>{
 if(follow){selected=folk.indexOf(follow);council(1)}else council()
}
;['Realms','Family tree','Animals'].forEach((label,i)=>action($('#tabs'),label,()=>council(i)))
setInterval(()=>{
 if(chronicle.open&&tab===0&&rate&&!body.matches(':active')&&!body.contains(document.activeElement))renderCouncil()
},1500)
