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
 if(court.loyalty<20&&alive(home)){
 const k=held(home).find(j=>j!==17&&!locked(j))
 if(k!==undefined){land[k].owner=3;land[k].town=false;land[k].keep=0;land[k].wall=0;record(place(k)+' declared independence')}
 court.loyalty=50;succession()
 }
 world.realms.forEach((r,i)=>{
 if(!alive(i)||r.status==='War'||r.trust<40)court.vassals[i]=false
 if(court.vassals[i])stores.gold+=6
 if(court.pacts[i]>0){court.pacts[i]--;if(r.status!=='War')r.trust=range(r.trust+6,0,100)}
 })
}})
chapter('Crown',()=>{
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
