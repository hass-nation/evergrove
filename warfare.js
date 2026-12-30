// Each campaign stores its soldiers, fort damage and projectiles in the world save.
let tracking=false
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const fronts=world.fronts??(world.battle?[world.battle]:[])
world.fronts=fronts
delete world.battle
const hasSide=(b,i)=>b.a===i||b.b===i
const war=(i,j=home)=>fronts.find(b=>hasSide(b,i)&&hasSide(b,j))
const locked=k=>court.revolt?.k===k||fronts.some(b=>Object.values(b.targets).includes(k))
const ranks=(b,i)=>b?.units.filter(u=>u.side===i&&u.hp>0)||[]
const maxHP=u=>u.role==="Heavy infantry"?42:u.role==="Ram"?45:u.engine?30:u.horse?34:u.bow?13:23
const forms=['Line','Wedge','Column']
let selectedFront=fronts.find(b=>hasSide(b,home))||fronts[0],placing=false
function normalize(b){
 b.form??='Line'
 b.order??='Attack'
 return b
}
fronts.forEach(normalize)
function dismiss(b){
 if(!b||!fronts.includes(b))return
 lastLayout=''
 fronts.splice(fronts.indexOf(b),1)
 if(selectedFront===b){
 selectedFront=fronts.find(f=>hasSide(f,home))||fronts[0]
 tracking=false;placing=false
 }
}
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
 return (locked(k)?5000:0)+(touches(k,a)?0:2000)+Math.hypot(px-x,py-y)
 }
 return frontier.sort((m,n)=>score(m)-score(n))[0]??capitals[b]
}
function validCampaign(d){
 if(d.land&&!d.land.every(l=>[l.wall,l.keep].every(h=>h===undefined||Number.isFinite(h)&&h>=0&&h<=160)))return false
 const list=d.fronts??(d.battle?[d.battle]:[])
 if(!Array.isArray(list)||list.length>3||new Set(list.map(b=>[b.a,b.b].sort().join())).size!==list.length)return false
 return list.every(b=>{
 const num=n=>Number.isFinite(n)&&Math.abs(n)<1e6
 const xy=u=>num(u.x)&&num(u.y)
 return (!b.form||forms.includes(b.form))&&(!b.order||["Attack","Move","Hold","Retreat"].includes(b.order))&&(!b.goal||xy(b.goal))&&d.land&&[0,1,2].includes(b.a)&&[0,1,2].includes(b.b)&&b.a!==b.b&&
 [b.a,b.b].every(i=>d.land[b.targets[i]]?.owner===i)&&num(b.cool)&&
 Array.isArray(b.units)&&b.units.length<=100&&b.units.every(u=>xy(u)&&[b.a,b.b].includes(u.side)&&num(u.hp)&&num(u.cd)&&typeof u.bow==='boolean')&&
 Array.isArray(b.shots)&&b.shots.length<=150&&b.shots.every(s=>xy(s)&&num(s.flight)&&num(s.age)&&num(s.damage)&&Number.isInteger(s.to)&&(b.units[s.to]||s.to===-1&&xy(s.aim)&&Object.values(b.targets).includes(s.k)))
 })
}
function muster(b,side,count,extra=false){
 const [x,y]=point(capitals[side])
 const dir=point(capitals[side===b.a?b.b:b.a])[0]>x?1:-1
 for(let j=0;j<count;j++){
 const bow=j%3===2||(extra&&j===1)
 let u={side,bow,x:x+dir*(bow?-15:5+Math.floor(j/4)*6),y:y+16+(j%4)*8+(bow?Math.floor(j/4)*2:0),cd:j*.08,dir}
 if(!extra&&count>=5){
 if(j===0){u.horse=true;u.bow=false}
 if(j===count-1){u.engine=true;u.bow=false;u.x=x-dir*27}
 }
 u.hp=maxHP(u);b.units.push(u)
 }
}
function campaign(a,b){
 if(war(a,b)||!alive(a)||!alive(b))return
 const fight=normalize({a,b,units:[],shots:[],targets:{},cool:0,phase:'March'})
 fronts.push(fight)
 if(!selectedFront||hasSide(fight,home)&&!hasSide(selectedFront,home))selectedFront=fight
 for(const i of [a,b]){
 const target=targetOf(i===a?b:a,i)
 fight.targets[i]=target
 const allies=i===home?world.realms.filter(r=>r.status==='Alliance').length:0
 const population=i===home?world.people:world.realms[i].people
 muster(fight,i,Math.min(18,5+(i===home?Math.min(3,stores.guard||0):0)+Math.floor(population/4)+allies*2+towns(i).length-1))
 }
 note(titles[a]+' and '+titles[b]+' mobilized')
 save()
}
function showBattle(b){
 selectedFront=b;placing=false;updateCommands()
 if(!b)return
 const troops=b.units.filter(u=>u.hp>0)
 if(!troops.length)return
 focusAt(troops.reduce((s,u)=>s+u.x,0)/troops.length,troops.reduce((s,u)=>s+u.y,0)/troops.length)
 tracking=true
}
function endCampaign(b,winner,loser,taken){
 militaryLog(b,winner,loser,taken)
 dismiss(b)
 if([winner,loser].includes(home)){
 const i=winner===home?loser:winner
 peace(i,taken?'Campaign ended':'Attack repelled • borders held')
 if(taken){
 const n=winner===home?20:-20
 world.wood=Math.max(0,world.wood+n);world.food=Math.max(0,world.food+n)
 }
 }
 if(taken)capture(winner,loser,b.targets[loser])
 else note('The armies withdrew • borders held')
 if(chronicle.open)renderCouncil()
 save()
}
function arrow(b,from,to,damage){
 b.shots.push({x:from.x,y:from.y-9,to:b.units.indexOf(to),damage,flight:Math.max(.18,distance(from,to)/90),age:0})
}
function trackBattle(){
 if(!tracking||!selectedFront)return
 const troops=selectedFront.units.filter(u=>u.hp>0)
 if(!troops.length)return
 cx=troops.reduce((s,u)=>s+u.x,0)/troops.length
 cy=troops.reduce((s,u)=>s+u.y,0)/troops.length
}
function walk(u,target,dt){
 const dx=target.x-u.x,dy=target.y-u.y
 const step=Math.min(1,dt*(u.role==="Scouts"?29:u.role==="Ram"?9:u.engine?10:u.horse?32:u.bow?15:18)/Math.max(.01,Math.hypot(dx,dy)))
 u.x+=dx*step;u.y+=dy*step
 u.dir=dx<0?-1:1
}
function slot(b,team,j){
 const n=team.length
 const dir=point(capitals[b.a===home?b.b:b.a])[0]>270?1:-1
 if(b.form==='Column')return {x:-dir*(Math.floor((j%16)/2)-Math.floor(Math.min(n,16)/4))*13,y:(j%2?7:-7)+Math.floor(j/16)*27}
 if(b.form==='Wedge'){
 const wing=Math.ceil((j%9)/2)
 return {x:-dir*(wing*11+Math.floor(j/9)*16),y:wing*(j%2?10:-10)}
 }
 return {x:-dir*Math.floor(j/8)*14,y:(j%8-(Math.min(n,8)-1)/2)*12}
}
function march(u,dest,dt){
 if(south(u.x,u.y)!==south(dest.x,dest.y)){
 const sign=south(dest.x,dest.y)?1:-1
 if(Math.abs(u.x-275)>10)dest={x:275,y:river(275)-sign*22}
 else dest={x:275,y:river(275)+sign*22}
 }
 walk(u,dest,dt)
}
function strikeFort(fort,damage){
 const part=fort.wall?'wall':'keep'
 fort[part]=Math.max(0,(fort[part]||0)-damage)
}
function battleStep(b,dt){
 b.shots=b.shots.filter(s=>{
 s.age+=dt
 if(s.age<s.flight)return true
 if(s.to===-1){if(Object.values(b.targets).includes(s.k))strikeFort(land[s.k],s.damage)}
 else{
 const victim=b.units[s.to]
 victim.hp-=s.damage
 if(s.stone)for(const u of b.units)if(u!==victim&&u.side===victim.side&&distance(u,victim)<17)u.hp-=4
 }
 return false
 })
 const armies={[b.a]:ranks(b,b.a),[b.b]:ranks(b,b.b)}
 if(!armies[b.a].length&&!armies[b.b].length)return endCampaign(b,b.a,b.b,false)
 b.phase='March'
 const hits=[]
 for(const side of [b.a,b.b]){
 const enemy=side===b.a?b.b:b.a
 const team=armies[side],opponents=armies[enemy]
 if(!team.length)continue
 const k=b.targets[enemy],fort=land[k],gate=fortress(k)
 const our=side===home
 const ordered=our&&b.goal&&b.order!=='Attack'
 if(!opponents.length){
 b.cool-=dt
 if(fort.keep&&b.cool<=0){
 const victim=team.find(u=>distance(u,gate)<85)
 if(victim){arrow(b,{x:gate.x,y:gate.y-18},victim,4);b.cool=1.4}
 }
 }
 team.sort((u,v)=>Number(!!u.engine)*4+Number(u.bow)*2-Number(!!u.horse)-(Number(!!v.engine)*4+Number(v.bow)*2-Number(!!v.horse)))
 const center={x:team.reduce((s,u)=>s+u.x,0)/team.length,y:team.reduce((s,u)=>s+u.y,0)/team.length}
 let settled=true
 for(const [j,u] of team.entries()){
 u.cd-=dt
 const target=opponents.length?opponents.reduce((v,w)=>distance(u,v)<distance(u,w)?v:w):gate
 const d=distance(u,target),defended=fort.wall||fort.keep
 const reach=!opponents.length&&!defended?8:u.engine?105:u.bow?61:u.horse?14:11
 if(our&&u.manual){
 const cmd=u.manual
 if(distance(u,cmd.dest)<5&&cmd.back)[cmd.dest,cmd.back]=[cmd.back,cmd.dest]
 if(distance(u,cmd.dest)>5&&(d>reach||!opponents.length)){march(u,cmd.dest,dt);continue}
 if(!opponents.length||d>reach)continue
 }else if(ordered){
 const offset=slot(b,team,j)
 const dest={x:range(b.goal.x+offset.x,-175,710),y:range(b.goal.y+offset.y,-95,495)}
 const bank=river(dest.x)
 dest.y=south(b.goal.x,b.goal.y)?Math.max(bank+17,dest.y):Math.min(bank-17,dest.y)
 if(distance(u,dest)>3){
 settled=false
 if(b.order!=='Hold'||d>reach){march(u,dest,dt);continue}
 }
 if(!opponents.length||d>reach)continue
 }
 if(!opponents.length&&!defended&&d<=9)return endCampaign(b,side,enemy,true)
 if(!opponents.length&&defended&&d<110)b.phase=fort.wall?'Siege · wall':'Siege · castle'
 if(d>reach){
 let dest=target
 if(our&&opponents.length&&d>80&&distance(center,target)>78){
 const offset=slot(b,team,j),scale=21/Math.max(1,distance(center,target))
 dest={x:center.x+(target.x-center.x)*scale+offset.x,y:center.y+(target.y-center.y)*scale+offset.y}
 }
 march(u,dest,dt);continue
 }
 u.dir=target.x<u.x?-1:1
 if(opponents.length)b.phase='Battle'
 if(u.cd>0)continue
 u.cd=u.engine?4.5:u.bow?1.7:1.1
 if(u.engine){
 b.shots.push({stone:true,x:u.x,y:u.y-12,to:opponents.length?b.units.indexOf(target):-1,k,aim:opponents.length?null:gate,damage:opponents.length?9:36,flight:Math.max(.45,d/65),age:0})
 }else if(opponents.length){
 if(u.bow)arrow(b,u,target,4)
 else hits.push([target,(u.role==="Spears"&&target.horse?14:u.horse?8:5)+(our?level("Military"):0)+(u.xp>=3?2:0)])
 }else strikeFort(fort,u.role==="Ram"?24:u.bow?1:5)
 }
 if(ordered&&settled)b.order='Hold'
 for(let j=0;j<team.length;j++)for(let m=0;m<j;m++){
 let u=team[j],v=team[m],d=distance(u,v)
 if(d>=9)continue
 const n=Math.min(dt*8,(9-d)/2)
 let dx=d?(u.x-v.x)/d:0,dy=d?(u.y-v.y)/d:1
 u.x+=dx*n;u.y+=dy*n;v.x-=dx*n;v.y-=dy*n
 }
 }
 for(let [u,damage] of hits)u.hp-=damage
}
function warfare(dt){
 world.realms.forEach((r,i)=>{if(r.status==='War'&&!war(i))campaign(home,i)})
 while(dt>0&&fronts.length){
 const part=Math.min(.08,dt)
 for(const b of [...fronts])if(fronts.includes(b))battleStep(b,part)
 dt-=part
 }
}
function buildDefense(k,type){
 const price=type==='keep'?40:20
 if(land[k].owner!==home||world.wood<price||land[k][type]||locked(k))return
 world.wood-=price;land[k][type]=(type==='keep'?120:80)+level('Architecture')*8
 note(place(k)+' • '+(type==='keep'?'castle raised':'walls completed'))
 save();renderCouncil()
}
function defenseMenu(k){
 const v=land[k]
 if(v.keep||v.wall)node('p','Castle '+(v.keep||0)+' HP  ·  Wall '+(v.wall||0)+' HP')
 if(v.owner!==home)return
 if(locked(k)){node('p','This front is locked during combat.');return}
 if(!v.wall)action(body,'Walls · 20 wood',()=>buildDefense(k,'wall'),world.wood<20)
 if(!v.keep)action(body,'Castle · 40 wood',()=>buildDefense(k,'keep'),world.wood<40)
}
function armyPanel(i,card){
 const b=war(i)
 if(!b)return
 const soldiers=ranks(b,home)
 node('p',b.phase+' · '+soldiers.length+' vs '+ranks(b,i).length+' · '+b.order+' · '+b.form,card)
 node('p','Provinces at stake · '+place(b.targets[home])+' and '+place(b.targets[i]),card)
 action(card,'Command army',()=>showBattle(b))
 for(const [kind,cost,count] of [['Archers',10,2],['Cavalry',18,2],['Catapult',25,1],['Spears',12,2],['Heavy infantry',20,2],['Scouts',8,2],['Ram',16,1]]){
 action(card,kind+' · '+cost+' wood',()=>{
 if(!fronts.includes(b)||world.wood<cost||!ranks(b,home).length||b.units.length+count>100)return
 world.wood-=cost;muster(b,home,count)
 for(const u of b.units.slice(-count)){
 u.role=kind;u.bow=kind==='Archers';u.horse=kind==='Cavalry';u.engine=kind==='Catapult';u.hp=maxHP(u)
 }
 note(kind+' sent to the '+titles[i]+' front');save();renderCouncil()
 },world.wood<cost||!soldiers.length||b.units.length+count>100)
 }
}
function order(type,goal){
 const b=selectedFront
 if(!b||!hasSide(b,home))return
 placing=false
 const troops=ranks(b,home)
 const squad=troops.filter(u=>u.mark)
 if(squad.length||type==='Patrol'){
 const group=squad.length?squad:troops
 group.forEach((u,j)=>{
 const slotPos=slot(b,group,j)
 u.manual=type==='Attack'?null:{dest:{x:goal.x+slotPos.x,y:goal.y+slotPos.y},back:type==='Patrol'?{x:u.x,y:u.y}:null}
 })
 if(type==='Attack'){b.order='Attack';b.goal=null}
 }else{
 troops.forEach(u=>u.manual=null)
 b.order=type;b.goal=goal||null
 }
 say(type+' · '+b.form+' · '+titles[b.a===home?b.b:b.a])
 save()
}
function commandTap(x,y){
 if(!placing)return false
 if(province(x,y)<0||Math.abs(y-river(x))<15){say('Pick dry land inside the map');return true}
 order(placing==='Patrol'?'Patrol':'Move',{x,y})
 return true
}
let lastLayout=''
function updateCommands(){
 const menu=$('#battle')
 menu.hidden=!fronts.length
 const key=fronts.map(b=>b.a+'-'+b.b).join()+'|'+fronts.indexOf(selectedFront)
 if(key!==lastLayout){
 lastLayout=key;menu.replaceChildren()
 for(const b of fronts){
 const el=action(menu,'',()=>showBattle(b))
 el.classList.toggle('on',b===selectedFront)
 }
 const b=selectedFront
 if(b&&hasSide(b,home)){
 const row=node('div','',menu)
 action(row,'Move',()=>{placing=!placing;tracking=false;say(placing?'Tap dry land to move this army':'Move cancelled')})
 action(row,'Hold',()=>{
 const team=ranks(b,home)
 if(team.length)order('Hold',{x:team.reduce((s,u)=>s+u.x,0)/team.length,y:team.reduce((s,u)=>s+u.y,0)/team.length})
 })
 action(row,'Attack',()=>order('Attack'))
 action(row,'Retreat',()=>order('Retreat',{x:270,y:150}))
 const form=node('select','',row);form.setAttribute('aria-label','Formation')
 for(const name of forms)node('option',name,form)
 squads(row,b)
 form.value=b.form
 form.onchange=()=>{b.form=form.value;save();say(b.form+' formation')}
 }
 }
 fronts.forEach((b,i)=>{
 const first=hasSide(b,home)?home:b.a
 const second=first===b.a?b.b:b.a
 const label=(first===home?titles[second]:'Rivals')+' · '+ranks(b,first).length+' vs '+ranks(b,second).length
 if(menu.children[i].textContent!==label)menu.children[i].textContent=label
 })
 if(selectedFront&&hasSide(selectedFront,home)){
 for(const btn of menu.querySelectorAll('div button'))btn.classList.toggle('on',btn.textContent===(placing?'Move':selectedFront.order))
 }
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
 rect(x-16,y+13,32,3,'#362d29');rect(x-16,y+13,Math.min(32,32*((v.keep||0)+(v.wall||0))/((v.keep?120:0)+(v.wall?80:0))),2,flags[v.owner])
 }
}
function drawMilitary(){
 land.forEach((v,k)=>{if(v.wall||v.keep)drawDefense(k)})
 updateCommands()
 for(const b of fronts)drawFront(b)
}
function drawFront(b){
 if(b.goal&&b===selectedFront){
 const {x,y}=b.goal
 rect(x-7,y,15,2,'#ffda6e');rect(x,y-7,2,15,'#ffda6e')
 }
 for(const u of b.units){
 if(u.hp<=0)continue
 const x=Math.round(u.x),y=Math.round(u.y),d=u.dir
 shadow(x,y,5)
 if(b===selectedFront&&u.side===home)rect(x-5,y+2,11,1,'#fff4ae')
 if(u.engine){
 rect(x-9,y-7,19,5,'#734329')
 for(let j of [-6,6]){oval(x+j,y-2,3,3,'#332d2a');rect(x+j-1,y-3,3,3,'#c79150')}
 rect(x-2,y-14,5,9,flags[u.side])
 for(let j=0;j<12;j++)rect(x+d*(5-j),y-5-j,3,3,'#ad7134')
 oval(x-d*6,y-17,4,3,'#454252')
 rect(x-6,y-23,13,2,'#592927');rect(x-6,y-23,13*u.hp/maxHP(u),2,flags[u.side])
 continue
 }
 if(u.horse){
 rect(x-9,y-6,18,7,'#894d2a');rect(x+d*8-3,y-12,6,10,'#66381e')
 rect(x+d*10-3,y-13,7,5,'#ad7142')
 for(let j of [-7,5])rect(x+j,y,3,4+Math.round(Math.sin(t*12+j)),'#51311d')
 rect(x+d*7,y-20,1,16,'#fff3bd')
 }
 if(!u.horse)rect(x-3,y-4,2,5,'#3e3540');rect(x+1,y-4,2,4,'#3e3540')
 rect(x-4,y-10,9,8,'#302f37');rect(x-3,y-9,7,6,flags[u.side])
 rect(x-3,y-14,7,4,'#efb781');rect(x-4,y-16,9,4,u.bow?'#673d25':'#a7b5ba')
 rect(x-2,y-18,4,2,flags[u.side])
 if(u.role==="Spears")rect(x+d*6,y-25,2,24,"#e7ce89")
 if(u.role==="Heavy infantry")rect(x-5,y-12,10,8,"#646e88")
 if(u.role==="Ram")rect(x-12,y-6,24,5,"#68372c")
 if(u.bow){
 rect(x+d*6,y-12,1,10,'#55362b');rect(x+d*7,y-10,1,6,'#f9d587')
 }else{
 rect(x+d*5,y-9,4,6,flags[u.side]);rect(x+d*5,y-15,2,7,'#fffbe0')
 if(u.cd>.9)rect(x+(d<0?-12:6),y-9,7,2,'#fff')
 }
 rect(x-5,y-22,11,2,'#532a28');rect(x-5,y-22,11*u.hp/maxHP(u),2,flags[u.side])
 }
 for(const s of b.shots){
 const u=s.aim||b.units[s.to],f=s.age/s.flight
 const x=s.x+(u.x-s.x)*f,y=s.y+(u.y-8-s.y)*f-44*f*(1-f)
 if(s.stone){oval(Math.round(x),Math.round(y),3,3,'#373343');continue}
 rect(x-2,y,5,1,'#382919');rect(x,y-1,2,2,'#fff6bb')
 }
}

if(!world.fortified){
 for(const k of [8,12]){if(land[k].owner===3)continue;land[k].keep=120;land[k].wall=80}
 for(const k of [9,11])if(land[k].owner<2)land[k].wall=80
 world.fortified=true
}

