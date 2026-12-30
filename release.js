$('#guide').onclick=()=>{$('#start').close();council(11)}
world.stats??=[]
world.badges??=[]
const challenges={
 'First village':()=>world.people>=20,
 'Industrial power':()=>research.age===5,
 'United kingdoms':()=>alive(home)&&!alive(0)&&!alive(1),
 'Trade league':()=>world.realms.slice(0,world.count===2?1:2).every(r=>r.status==='Alliance'),
 'Prosperity':()=>stores.gold>=150&&world.food>=100
}
const goals=[
 ['Build a cottage','Select Build and tap an open green province near the village.',()=>sites(1).length>=6],
 ['Start a workshop','Open Economy, choose a building and place it on clear land.',()=>works.length>0],
 ['Make a discovery','In Research, spend science on a discovery.',()=>researchScore()>0],
 ['Meet a neighbor','Offer a gift under Realms.',()=>world.realms.some(r=>r.trust>20)],
 ['Grow the village','Build enough beds and provide food for 20 citizens.',()=>world.people>=20]
]
const resumeKey='evergrove1'
function snapshot(key){
 try{localStorage.setItem(key,JSON.stringify(world));return true}catch{say('Storage full • export a backup');return false}
}
function restore(key){
 if(!confirm('Replace this world with the selected save?'))return
 try{
 const raw=localStorage.getItem(key)
 if(!raw||!validExpansion(JSON.parse(raw)))throw Error()
 localStorage.setItem(resumeKey,raw);replacing=true;location.reload()
 }catch{alert('Could not load this save.')}
}
function slots(){
 const holder=$('#slots');holder.replaceChildren()
 for(const key of ['Slot 1','Slot 2','Slot 3','Backup']){
 let entry
 try{entry=JSON.parse(localStorage.getItem('Evergrove '+key))}catch{}
 let line=node('section',key+(entry?' · Day '+(1+Math.floor(entry.time/60))+' · '+entry.people+' people':' · empty'),holder)
 if(key!=='Backup')action(line,'Save',()=>{if(!entry||confirm('Overwrite '+key+'?')){snapshot('Evergrove '+key);slots()}})
 action(line,'Load',()=>restore('Evergrove '+key),!entry)
 }
}
$('#saves').onclick=()=>{slots();$('#vault').showModal()}
function results(title,message){
 $('#ending h2').textContent=title;$('#ending p').textContent=message
 if(!$('dialog[open]'))$('#ending').showModal()
}
systems.push({tick(n){
 if(n%60===0){
 world.stats.push([day(),world.people,world.food,world.wood,held(home).length])
 world.stats=world.stats.slice(-60);snapshot('Evergrove Backup')
 }
 if(!alive(home)&&!world.defeated){world.defeated=true;results('Capital lost','Open Borders to reclaim Evergrove and rebuild.')}
 if(alive(home))world.defeated=false
 for(let [name,test] of Object.entries(challenges)){
 if(test()&&!world.badges.includes(name)){
 world.badges.push(name);record('Achievement · '+name)
 if(world.challenge===name||name==='United kingdoms')results('Victory',name+' complete. Continue your world or start a new challenge.')
 }
 }
}})
chapter('Guide',()=>{
 node('h3','Learn to play')
 for(const [name,desc,check] of goals){
 const line=node('section',(check()?'✓ ':'○ ')+name)
 node('p',desc,line)
 if(name==='Build a cottage')action(line,'Place cottage',()=>{chronicle.close();$('#tools').children[1].click()})
 else action(line,'Open',()=>council(name==='Start a workshop'?5:name==='Make a discovery'?8:name==='Meet a neighbor'?0:4))
 }
 node('h3','Achievements')
 for(const key of Object.keys(challenges))node('p',(world.badges.includes(key)?'✓ ':'○ ')+key)
 node('h3','History · day / people / food / wood / provinces')
 for(let entry of world.stats.slice(-12))node('p',entry.join('   /   '))
})
if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>say('Offline mode unavailable'))
function validExtras(d){
 const ids=['works','events','features','seen','stats','badges','reports','fleet','shipments']
 if(!ids.every(k=>d[k]===undefined||Array.isArray(d[k])))return false
 if(d.shipments&&!d.shipments.every(s=>s.cargo&&[s.x,s.y,s.level].every(Number.isFinite)&&Object.keys(s.cargo).every(k=>Object.hasOwn(stores,k)||["guard","food","wood"].includes(k))))return false
 if(d.fleet&&!d.fleet.every(s=>[0,1,2].includes(s.side)&&[s.x,s.hp,s.cd].every(Number.isFinite)))return false
 if(d.works&&!d.works.every(w=>Object.hasOwn(plans,w.type)&&[w.x,w.y,w.wait,w.level].every(Number.isFinite)))return false
 if(d.court?.revolt&&(!Array.isArray(d.court.revolt.units)||!Array.isArray(d.court.revolt.shots)||!land[d.court.revolt.k]))return false
 if(d.court&&(!Array.isArray(d.court.history)||!Array.isArray(d.court.pacts)||!Array.isArray(d.court.vassals)||!d.folk[d.court.leader]))return false
 if(d.research&&(!ages[d.research.age]||typeof d.research.levels!=='object'||!d.research.levels))return false
 if(d.stats&&!d.stats.every(Array.isArray))return false
 return d.folk.every(p=>(!p.memories||Array.isArray(p.memories))&&(!p.path||Array.isArray(p.path)&&p.path.every(Array.isArray)))
}
