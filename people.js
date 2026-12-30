const systems=[],chapters=[]
function chapter(label,render){
 const id=4+chapters.length;chapters.push(render)
 action($('#tabs'),label,()=>council(id))
}
function tickSystems(before){
 if(Math.floor(before)===Math.floor(t))return
 for(const system of systems)system.tick?.(Math.floor(t))
}
function population(p,i){
 p.trait??=['Bold','Patient','Curious','Kind'][i%4]
 p.age??=(i<4?39+i:i<8?18+i:i%3===0?5:21)
 p.health??=100;p.hunger??=10;p.skill??=0;p.joy??=75
 p.pack??=0;p.memories??=['Joined Evergrove on day '+p.born]
 p.home=Math.floor(i/2)<sites(1).length?Math.floor(i/2)+1:0
 p.friend=(i+2)%folk.length
 p.rival=(i+3)%folk.length
 if(p.spouse==null&&p.age>=18){
 const mate=folk.findIndex((q,j)=>q.age>=18&&q.spouse==null&&j!==i&&![...roots(i)].some(n=>roots(j).has(n)))
 if(mate>=0){
 p.spouse=mate;folk[mate].spouse=i
 for(let j of [i,mate])folk[j].memories.push('Married on day '+day())
 }
 }
}
folk.forEach(population)
systems.push({tick(n){
 if(n%12)return
 folk.forEach((p,i)=>{
 population(p,i)
 if(n%60===0){p.age++;if(p.age===18)p.memories.push('Completed school')}
 p.hunger=range(p.hunger+(world.food<world.people?16:-8),0,100)
 p.health=range(p.health+(p.hunger>65?-5:2),5,100)
 p.joy=range(60+(p.spouse!=null?12:0)+(p.home?12:-15)+(p.trait==='Kind'?8:0)-p.hunger/2-5*fronts.length,0,100)
 if(p.hunger>75)p.memories.push('Went hungry on day '+day())
 p.memories=p.memories.slice(-5)
 })
}})
function citizen(p){
 occupation(p)
 node('p',p.trait+' · Age '+p.age+' · '+(p.age<18?'Student':p.age>=65?'Elder':'Adult')+' · '+(p.home?'Cottage '+p.home:'Unhoused'))
 node('p','Health '+p.health+' · Hunger '+p.hunger+' · Happiness '+Math.floor(p.joy)+' · Energy '+p.energy)
 node('p','Skill '+Math.floor(p.skill/5)+' · Personal provisions '+p.pack+' · '+p.action)
 node('p','Friend '+folk[p.friend]?.name+' · Rival '+folk[p.rival]?.name)
 if(p.spouse!=null)action(body,'Spouse · '+folk[p.spouse].name,()=>{selected=p.spouse;renderCouncil()})
 node('p',p.memories.join(' • '))
}
chapter('Census',()=>{
 node('h3','Population · '+folk.length+' / '+beds()+' beds')
 node('p',folk.filter(p=>p.age<18).length+' children · '+folk.filter(p=>p.age>=65).length+' elders · '+folk.filter(p=>p.spouse!=null).length/2+' couples')
 folk.forEach((p,i)=>action(body,p.name+' · '+p.job,()=>{selected=i;council(1)}))
})
