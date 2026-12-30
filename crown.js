const court=world.court??={law:'Council',leader:0,year:1,loyalty:80,history:[],pacts:[0,0],vassals:[false,false]}
const governments=['Council','Monarchy','Republic']
function record(text){
 court.history.unshift('Day '+day()+' · '+text);court.history.length=Math.min(court.history.length,40);note(text)
}
function succession(){
 let list=folk.map((p,i)=>({p,i})).filter(({p,i})=>p.age>=18&&i!==court.leader)
 if(!list.length)return
 list.sort((a,b)=>court.law==='Monarchy'?Number(b.p.parents.includes(court.leader))-Number(a.p.parents.includes(court.leader)):court.law==='Republic'?b.p.joy-a.p.joy:b.p.skill-a.p.skill)
 court.leader=list[0].i
 record(folk[court.leader].name+' now leads the '+court.law)
}
systems.push({tick(n){
 if(n%60)return
 if(n%720===0)succession()
 if(court.law==='Monarchy')stores.gold+=4
 if(court.law==='Republic')stores.science+=3
 court.loyalty=range(court.loyalty+(court.law==='Council'?6:3)-world.tax*3-(world.food<world.people?12:0)-fronts.length*3,0,100)
 if(court.loyalty<20&&alive(home)&&!court.revolt){
 const k=held(home).find(j=>!capitals.includes(j)&&!locked(j))
 if(k!==undefined)uprising(k)
 }
 world.realms.forEach((r,i)=>{
 if(!alive(i)||r.status==='War'||r.trust<40)court.vassals[i]=false
 if(court.vassals[i])stores.gold+=6
 if(court.pacts[i]>0){court.pacts[i]--;if(r.status!=='War')r.trust=range(r.trust+6,0,100)}
 })
}})
chapter('Crown',()=>{
 rebelOrders()
 node('h3',court.law+' · '+folk[court.leader].name)
 node('p','Loyalty '+court.loyalty+'% · '+stores.gold+' gold. High taxes and war increase unrest. Below 20% a province may secede.')
 for(const law of governments)action(body,law,()=>{court.law=law;succession();save();renderCouncil()},court.law===law)
 node('p','Council improves loyalty. Monarchy favors heirs and earns gold. Republic elects happy adults and funds research.')
 action(body,'Festival · 12 gold',()=>{stores.gold-=12;court.loyalty=Math.min(100,court.loyalty+20);renderCouncil()},stores.gold<12)
 world.realms.forEach((r,i)=>{
 if(!alive(i))return
 let div=node('section',titles[i]+' · '+(i?'Maritime traders':'Highland clans')+' · trust '+r.trust)
 node('p',court.vassals[i]?'Tribute · 6 gold per day':'Peace pact · '+court.pacts[i]+' days left',div)
 action(div,'Secure peace · 15 gold',()=>{
 stores.gold-=15;court.pacts[i]=3
 if(war(i))treaty(i,'Truce')
 r.trust=Math.max(25,r.trust);record('Peace negotiated with '+titles[i]);save();renderCouncil()
 },stores.gold<15)
 action(div,'Request tribute',()=>{court.vassals[i]=true;record(titles[i]+' accepted vassalage');renderCouncil()},r.trust<75||held(i).length>=held(home).length||court.vassals[i])
 node('small',' Requires 75 trust and more provinces than your neighbor.',div)
 })
 node('p',court.history.slice(0,10).join(' • '))
})
function uprising(k){
 const [x,y]=point(k)
 const units=[]
 for(let side of [home,3]){
 const total=side===3?8:3+Math.min(4,Math.floor(world.people/8))+(land[k].keep?3:0)+(land[k].wall?2:0)
 for(let j=0;j<total;j++){
 const u={side,x:x+(side===home?-45:45),y:y-24+8*j,bow:j%3===2,dir:side===home?1:-1,cd:j*.12}
 u.hp=maxHP(u);units.push(u)
 }
 }
 court.revolt={a:home,b:3,form:'Line',order:'Attack',phase:'Mobilizing',targets:{2:k,3:k},units,shots:[],cool:0,deadline:t+30,k}
 record('Unrest in '+place(k)+' • visit Crown within 30 seconds')
}
function settleRevolt(result){
 const k=court.revolt.k
 if(result==='secession'&&land[k].owner===home&&!capitals.includes(k)){
 land[k]={owner:3,town:false}
 for(let p of folk)p.goal=null
 record(place(k)+' broke away after a rebellion')
 succession()
 }else record(place(k)+' · '+result)
 court.revolt=null;court.loyalty=50;save()
}
function rebelStep(dt){
 const b=court.revolt
 if(!b)return
 if(!alive(home)||land[b.k].owner!==home||fronts.some(f=>f.targets[home]===b.k)){settleRevolt('Uprising dispersed');return}
 if(t<b.deadline)return
 for(let i=0;i<dt&&court.revolt;i+=.08){
 const defenders=ranks(b,home),rebels=ranks(b,3)
 if(!defenders.length||!rebels.length){settleRevolt(defenders.length?'Garrison held':'secession');break}
 battleStep(b,Math.min(dt-i,.08))
 }
}
function rebelOrders(){
 const b=court.revolt
 if(!b)return
 const row=node('section','')
 node('h3',place(b.k)+' uprising',row)
 node('p',(t<b.deadline?'Battle in '+Math.ceil(b.deadline-t)+'s':'Fighting')+' · '+ranks(b,home).length+' defenders · '+ranks(b,3).length+' rebels',row)
 action(row,'Visit',()=>focusAt(...point(b.k)))
 action(row,'Negotiate · 10 gold',()=>{stores.gold-=10;world.tax=0;settleRevolt('Tax relief accepted');renderCouncil()},stores.gold<10)
 action(row,'Send guards · 12 wood',()=>{
 world.wood-=12
 const [x,y]=point(b.k)
 for(let j=0;j<3;j++)b.units.push({side:home,x:x-50,y:y+j*10,bow:j===0,hp:j===0?13:23,dir:1,cd:0})
 renderCouncil()
 },world.wood<12||b.units.length>=50)
}
systems.push({draw(){
 const b=court.revolt
 const btn=$('#openCouncil'),label=b?'⚑ Unrest':'⚑ Council'
 if(btn.textContent!==label)btn.textContent=label
 if(!b)return
 drawFront(b)
 const [x,y]=point(b.k)
 rect(x-40,y-52,80,13,'#812f30')
 c.fillStyle='#fff5db';c.textAlign='center';c.font='bold 9px sans-serif'
 c.fillText(t<b.deadline?'Unrest · '+Math.ceil(b.deadline-t)+'s':'Rebellion',x,y-42)
}})
