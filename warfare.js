// Each campaign stores its soldiers, fort damage and projectiles in the world save.
let tracking=false
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const ranks=i=>world.battle?.units.filter(u=>u.side===i&&u.hp>0)||[]
const maxHP=u=>u.bow?13:23
const fortress=k=>{
 const [x,y]=point(k)
 if(k===17)return {x:x+25,y:y-4}
 if(Math.floor(k/7)===3)return {x:x+20,y:y+43}
 return {x:x+24,y:y-18}
}
const targetOf=(a,b)=>{
 const frontier=held(b).filter(k=>k!==capitals[b])
 const [x,y]=point(capitals[a])
 const score=k=>{
 let [px,py]=point(k)
 return (touches(k,a)?0:2000)+Math.hypot(px-x,py-y)
 }
 return frontier.sort((m,n)=>score(m)-score(n))[0]??capitals[b]
}
function validCampaign(d){
 if(d.land&&!d.land.every(l=>[l.wall,l.keep].every(h=>h===undefined||Number.isFinite(h)&&h>=0&&h<=160)))return false
 let b=d.battle
 if(b==null)return true
 const num=n=>Number.isFinite(n)&&Math.abs(n)<1e6
 const xy=u=>num(u.x)&&num(u.y)
 return d.land&&[0,1,2].includes(b.a)&&[0,1,2].includes(b.b)&&b.a!==b.b&&
 [b.a,b.b].every(i=>d.land[b.targets[i]]?.owner===i)&&num(b.cool)&&
 Array.isArray(b.units)&&b.units.length<=100&&b.units.every(u=>xy(u)&&[b.a,b.b].includes(u.side)&&num(u.hp)&&num(u.cd)&&typeof u.bow==='boolean')&&
 Array.isArray(b.shots)&&b.shots.length<=150&&b.shots.every(s=>xy(s)&&num(s.flight)&&num(s.age)&&num(s.damage)&&Number.isInteger(s.to)&&b.units[s.to])
}
function muster(side,count,extra=false){
 const b=world.battle
 const [x,y]=point(capitals[side])
 const dir=point(capitals[side===b.a?b.b:b.a])[0]>x?1:-1
 for(let j=0;j<count;j++){
 const bow=j%3===2||(extra&&j===1)
 let u={side,bow,x:x+dir*(bow?-15:5+Math.floor(j/4)*6),y:y+16+(j%4)*8+(bow?Math.floor(j/4)*2:0),cd:j*.08,dir}
 u.hp=maxHP(u);b.units.push(u)
 }
}
function campaign(a,b){
 if(world.battle||!alive(a)||!alive(b))return
 const fight=world.battle={a,b,units:[],shots:[],targets:{},cool:0,phase:'March'}
 for(const i of [a,b]){
 const target=targetOf(i===a?b:a,i)
 fight.targets[i]=target
 const allies=i===home?world.realms.filter(r=>r.status==='Alliance').length:0
 const population=i===home?world.people:world.realms[i].people
 muster(i,Math.min(18,5+Math.floor(population/4)+allies*2+towns(i).length-1))
 }
 note(titles[a]+' and '+titles[b]+' mobilized')
 save()
}
function showBattle(){
 const b=world.battle
 if(!b)return
 const troops=b.units.filter(u=>u.hp>0)
 if(!troops.length)return
 focusAt(troops.reduce((s,u)=>s+u.x,0)/troops.length,troops.reduce((s,u)=>s+u.y,0)/troops.length)
 tracking=true
}
function endCampaign(winner,loser,taken){
 tracking=false
 world.battle=null
 if([winner,loser].includes(home)){
 const i=winner===home?loser:winner
 peace(i,taken?'Campaign ended':'Attack repelled • borders held')
 if(taken){
 const n=winner===home?20:-20
 world.wood=Math.max(0,world.wood+n);world.food=Math.max(0,world.food+n)
 }
 }
 if(taken)capture(winner,loser)
 else note('The armies withdrew • borders held')
 if(chronicle.open)renderCouncil()
 save()
}
function arrow(b,from,to,damage){
 b.shots.push({x:from.x,y:from.y-9,to:b.units.indexOf(to),damage,flight:Math.max(.18,distance(from,to)/90),age:0})
}
function trackBattle(){
 if(!tracking||!world.battle)return
 const troops=world.battle.units.filter(u=>u.hp>0)
 if(!troops.length)return
 cx=troops.reduce((s,u)=>s+u.x,0)/troops.length
 cy=troops.reduce((s,u)=>s+u.y,0)/troops.length
}
function walk(u,target,dt){
 const dx=target.x-u.x,dy=target.y-u.y
 const step=Math.min(1,dt*(u.bow?15:18)/Math.max(.01,Math.hypot(dx,dy)))
 u.x+=dx*step;u.y+=dy*step
 u.dir=dx<0?-1:1
}
function battleStep(dt){
 let b=world.battle
 if(!b)return
 b.shots=b.shots.filter(s=>{
 s.age+=dt
 if(s.age<s.flight)return true
 b.units[s.to].hp-=s.damage;return false
 })
 const armies={[b.a]:ranks(b.a),[b.b]:ranks(b.b)}
 if(!armies[b.a].length&&!armies[b.b].length)return endCampaign(b.a,b.b,false)
 b.phase='March'
 // Queue hits so that both sides can strike during the same simulation step.
 const hits=[]
 for(const side of [b.a,b.b]){
 const enemy=side===b.a?b.b:b.a
 const team=armies[side],opponents=armies[enemy]
 if(!team.length)continue
 const k=b.targets[enemy],fort=land[k],gate=fortress(k)
 if(!opponents.length){
 b.cool-=dt
 if(fort.keep&&b.cool<=0){
 let victim=team.find(u=>distance(u,gate)<85)
 if(victim){arrow(b,{x:gate.x,y:gate.y-18},victim,4);b.cool=1.4}
 }
 }
 for(const [j,u] of team.entries()){
 u.cd-=dt
 const target=opponents.length?opponents.reduce((v,w)=>distance(u,v)<distance(u,w)?v:w):gate
 const d=distance(u,target)
 const defended=fort.wall||fort.keep
 if(!opponents.length&&!defended&&d<=9)return endCampaign(side,enemy,true)
 if(!opponents.length&&defended&&d<85)b.phase=fort.wall?'Siege · wall':'Siege · castle'
 if(d>(opponents.length?(u.bow?63:10):defended?(u.bow?48:12):8)){
 let dest=target
 if(!opponents.length&&!u.crossed&&south(u.x,u.y)!==south(target.x,target.y)){
 if(Math.abs(u.x-275)<=11)u.crossed=true
 const sign=south(target.x,target.y)?1:-1
 dest={x:275,y:river(275)+sign*24}
 if(!u.crossed)dest.y=river(275)-sign*23
 }
 walk(u,dest,dt)
 continue
 }
 u.dir=target.x<u.x?-1:1
 if(opponents.length)b.phase='Battle'
 if(u.cd>0)continue
 u.cd=u.bow?1.7:1.1
 if(opponents.length){
 if(u.bow)arrow(b,u,target,4)
 else hits.push(target)
 }else{
 const part=fort.wall?'wall':'keep'
 fort[part]=Math.max(0,fort[part]-(u.bow?1:5))
 }
 }
 // Keep marching units separated without changing which target they pursue.
 for(let j=0;j<team.length;j++)for(let m=0;m<j;m++){
 let u=team[j],v=team[m],d=distance(u,v)
 if(d>=9)continue
 const n=Math.min(dt*8,(9-d)/2)
 let dx=d?(u.x-v.x)/d:0,dy=d?(u.y-v.y)/d:1
 u.x+=dx*n;u.y+=dy*n;v.x-=dx*n;v.y-=dy*n
 }
 }
 for(let u of hits)u.hp-=5
}
function warfare(dt){
 if(!world.battle){
 let i=world.realms.findIndex(r=>r.status==='War')
 if(i>=0)campaign(home,i)
 }
 while(dt>0&&world.battle){
 const part=Math.min(.08,dt)
 battleStep(part);dt-=part
 }
}
function buildDefense(k,type){
 const price=type==='keep'?40:20
 if(land[k].owner!==home||world.wood<price||land[k][type]||world.battle&&Object.values(world.battle.targets).includes(k))return
 world.wood-=price;land[k][type]=type==='keep'?120:80
 note(place(k)+' • '+(type==='keep'?'castle raised':'walls completed'))
 save();renderCouncil()
}
function defenseMenu(k){
 const v=land[k]
 if(v.keep||v.wall)node('p','Castle '+(v.keep||0)+' / 120  ·  Wall '+(v.wall||0)+' / 80')
 if(v.owner!==home)return
 if(world.battle&&Object.values(world.battle.targets).includes(k)){node('p','This front is locked during combat.');return}
 if(!v.wall)action(body,'Walls · 20 wood',()=>buildDefense(k,'wall'),world.wood<20)
 if(!v.keep)action(body,'Castle · 40 wood',()=>buildDefense(k,'keep'),world.wood<40)
}
function armyPanel(i,card){
 const b=world.battle
 if(!b||![b.a,b.b].includes(i)){node('p','Waiting for the current campaign to end.',card);return}
 const soldiers=ranks(home)
 node('p',b.phase+' · '+soldiers.length+' vs '+ranks(i).length+' · '+soldiers.filter(u=>u.bow).length+' friendly archers',card)
 node('p','Provinces at stake · '+place(b.targets[home])+' and '+place(b.targets[i]),card)
 action(card,'Watch battle',showBattle)
 action(card,'Archers · 10 wood',()=>{
 if(world.battle!==b||world.wood<10||!ranks(home).length||b.units.length>98)return
 world.wood-=10;muster(home,2)
 for(const u of b.units.slice(-2)){u.bow=true;u.hp=maxHP(u)}
 note('Two archers joined the march');save();renderCouncil()
 },world.wood<10||!soldiers.length||b.units.length>98)
}
function tower(x,y,h){
 rect(x-6,y-h,13,h,'#424451');rect(x-5,y-h,9,h-1,'#a7a9ad')
 for(let i=4;i<h;i+=5)rect(x-5,y-i,9,1,'#777987')
 for(let j=-6;j<7;j+=5)rect(x+j,y-h-3,3,5,'#d4d1bd')
 rect(x-1,y-h+4,2,5,'#2e3240')
}
function drawDefense(k){
 const v=land[k],{x,y}=fortress(k)
 if(v.keep){
 shadow(x,y,22)
 rect(x-14,y-20,29,21,'#696b77')
 tower(x,y,33);tower(x-13,y,25);tower(x+13,y,25)
 rect(x-4,y-11,9,12,'#3c3031');rect(x,y-51,2,16,'#493536');rect(x+2,y-51,13,8,flags[v.owner])
 }
 if(v.wall){
 rect(x-29,y+1,59,10,'#444550')
 rect(x-28,y+1,56,7,'#96989b')
 for(let j=-28;j<=28;j+=5)rect(x+j,y-2,3,4,'#d4d1bd')
 tower(x-25,y+10,14);tower(x+25,y+10,14)
 rect(x-4,y+2,9,9,'#684238')
 }
 if(v.keep||v.wall){
 rect(x-16,y+13,32,3,'#362d29');rect(x-16,y+13,32*((v.keep||0)+(v.wall||0))/((v.keep?120:0)+(v.wall?80:0)),2,flags[v.owner])
 }
}
function drawMilitary(){
 land.forEach((v,k)=>{if(v.wall||v.keep)drawDefense(k)})
 const b=world.battle,btn=$('#battle')
 btn.hidden=!b
 if(!b)return
 const label=b.phase+' · '+titles[b.a]+' '+ranks(b.a).length+' / '+titles[b.b]+' '+ranks(b.b).length
 if(btn.textContent!==label)btn.textContent=label
 for(const u of b.units){
 if(u.hp<=0)continue
 const x=Math.round(u.x),y=Math.round(u.y),d=u.dir
 shadow(x,y,5)
 rect(x-3,y-4,2,5,'#3e3540');rect(x+1,y-4,2,4,'#3e3540')
 rect(x-4,y-10,9,8,'#302f37');rect(x-3,y-9,7,6,flags[u.side])
 rect(x-3,y-14,7,4,'#efb781');rect(x-4,y-16,9,4,u.bow?'#673d25':'#a7b5ba')
 rect(x-2,y-18,4,2,flags[u.side])
 if(u.bow){
 rect(x+d*6,y-12,1,10,'#55362b');rect(x+d*7,y-10,1,6,'#f9d587')
 }else{
 rect(x+d*5,y-9,4,6,flags[u.side]);rect(x+d*5,y-15,2,7,'#fffbe0')
 if(u.cd>.9)rect(x+(d<0?-12:6),y-9,7,2,'#fff')
 }
 rect(x-5,y-22,11,2,'#532a28');rect(x-5,y-22,11*u.hp/maxHP(u),2,flags[u.side])
 }
 for(const s of b.shots){
 const u=b.units[s.to],f=s.age/s.flight
 const x=s.x+(u.x-s.x)*f,y=s.y+(u.y-8-s.y)*f-44*f*(1-f)
 rect(x-2,y,5,1,'#382919');rect(x,y-1,2,2,'#fff6bb')
 }
}
$('#battle').onclick=showBattle
if(!world.fortified){
 for(const k of [8,12]){land[k].keep=120;land[k].wall=80}
 for(const k of [9,11])if(land[k].owner<2)land[k].wall=80
 world.fortified=true
}
save()
requestAnimationFrame(frame)
