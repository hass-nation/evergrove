const fleet=world.fleet??=[]
function launch(side){
 const x=point(capitals[side])[0]
 fleet.push({x,side,hp:45,cd:0})
}
function seaStep(dt){
 const ships=fleet.filter(s=>s.hp>0)
 for(let ship of ships){
 ship.cd=Math.max(0,ship.cd-dt)
 const rival=ships.filter(q=>q.side!==ship.side&&war(ship.side,q.side)).sort((a,b)=>Math.abs(a.x-ship.x)-Math.abs(b.x-ship.x))[0]
 const front=fronts.find(b=>hasSide(b,ship.side))
 let enemy=front?front.a===ship.side?front.b:front.a:null
 const troops=front?ranks(front,enemy):[]
 const dest=rival?.x??troops[0]?.x??point(capitals[ship.side])[0]
 if(Math.abs(dest-ship.x)>34)ship.x+=Math.sign(dest-ship.x)*dt*19
 else if(!ship.cd&&front){
 const victim=rival||troops.find(u=>Math.hypot(u.x-ship.x,u.y-river(ship.x))<94)
 if(victim){
 victim.hp-=6;ship.cd=2;ship.aim=[victim.x,victim.y??river(victim.x)]
 }
 }
 }
 for(let i=fleet.length-1;i>=0;i--)if(fleet[i].hp<=0||!alive(fleet[i].side))fleet.splice(i,1)
}
function drawFleet(){
 for(let s of fleet){
 let x=s.x,y=river(x)
 rect(x-12,y-2,25,4,'#663f2b');rect(x-9,y+2,18,3,'#9e693a');rect(x,y-24,2,23,'#654621')
 for(let j=0;j<15;j++)rect(x+2,y-22+j,1+j*.76,1,flags[s.side])
 rect(x-10,y-28,20*s.hp/45,2,flags[s.side])
 if(s.aim&&s.cd>1.5){
 let f=2*(2-s.cd);oval(Math.round(x+(s.aim[0]-x)*f),Math.round(y+(s.aim[1]-y)*f-15*Math.sin(f*Math.PI)),2,2,'#3b2823')
 }
 }
}
systems.push({draw:drawFleet,tick(n){
 if(n%10)return
 for(const b of [...fronts]){
 for(const side of [b.a,b.b]){
 if(side!==home&&!fleet.some(s=>s.side===side)&&n%30===0)launch(side)
 const store=side===home?world:world.realms[side]
 const team=ranks(b,side),need=Math.ceil(team.length/4)
 b.morale??=[100,100,100]
 b.morale[side]=range(b.morale[side]+(store.food>=need?3:-16),0,100)
 store.food=Math.max(0,store.food-need)
 if(!b.morale[side]&&team.length){
 team.forEach(u=>u.hp=0)
 record(titles[side]+' surrendered from lack of supplies')
 }
 }
 }
}})
chapter('Fleet',()=>{
 node('h3','River patrol')
 node('p','Complete a dock to launch warships. They engage hostile vessels and support soldiers near the river. Each army consumes one food per four soldiers every ten seconds. At zero morale, soldiers surrender.')
 const own=fleet.filter(s=>s.side===home)
 node('p',own.length+' / 4 ships · '+world.wood+' wood')
 action(body,'Launch · 25 wood',()=>{world.wood-=25;launch(home);save();renderCouncil()},!activeWorks().some(w=>w.type==='Dock')||own.length>=4||world.wood<25)
 fleet.forEach(s=>action(body,titles[s.side]+' ship · '+s.hp+' HP',()=>focusAt(s.x,river(s.x))))
 for(let b of fronts)for(let i of [b.a,b.b])node('p',titles[i]+' morale · '+(b.morale?.[i]??100))
})
