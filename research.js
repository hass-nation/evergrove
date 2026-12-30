const ages=['Stone','Bronze','Iron','Medieval','Renaissance','Industrial']
const research=world.research??={age:0,levels:{}}
const level=k=>research.levels[k]||0
const fields={
 Agriculture:'Extra food at harvest',
 Military:'Extra melee damage',
 Architecture:'Stronger new walls and castles',
 Medicine:'Health recovery every 15 seconds',
 Transportation:'Faster workers',
 Economy:'Gold income every 15 seconds',
 Science:'Faster research',
 Exploration:'Reveal neighboring provinces'
}
const inventions=['Pottery','Foundry','Workshop','University','Printing press','Factory']
inventions.forEach((name,i)=>{plans[name]=[12+i*4,4+i*2,{},[{food:4},{iron:3},{tools:4},{science:7},{gold:8},{weapons:6,wood:8}][i]]})
function researchScore(){return Object.values(research.levels).reduce((s,n)=>s+n,0)}
systems.push({tick(n){
 if(n%15)return
 stores.science+=2+level('Science')+research.age
 change('health',level('Medicine')*2);stores.gold+=level('Economy')*2
},draw(){
 if(!research.age)return
 const hue=['','#b36831','#94a5b4','#ad3546','#6a4aab','#243940'][research.age]
 for(const [x,y] of sites(1)){
 rect(x-11,y-37,1,13,'#593928');rect(x-10,y-37,8,5,hue)
 if(research.age===5)rect(x+7,y-42,5,17,'#555767')
 }
}})
chapter('Research',()=>{
 node('h3',ages[research.age]+' Age · '+stores.science+' science')
 node('p','Unlocks '+inventions[research.age]+' in Economy. Research comes from villagers, schools and libraries.')
 if(research.age<5){
 let required=3*(research.age+1)
 action(body,'Advance to '+ages[research.age]+' · '+researchScore()+'/'+required+' discoveries',()=>{
 if(researchScore()<required)return
 research.age++;record('Entered the '+ages[research.age]+' Age');save();renderCouncil()
 },researchScore()<required)
 }
 for(const [key,desc] of Object.entries(fields)){
 let price=4+4*level(key)
 let row=node('div','')
 action(row,key+' '+level(key)+'/5 · '+price,()=>{
 if(level(key)>=5||stores.science<price)return
 stores.science-=price;research.levels[key]=level(key)+1
 if(key==='Exploration')world.seen=Array.from(new Set(world.seen.flatMap(k=>[k,...adjacent(k)])))
 save();renderCouncil()
 },stores.science<price||level(key)>=5)
 node('small',desc,row)
 }
})
