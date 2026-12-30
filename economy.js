const stores=world.stores??={stone:25,iron:5,coal:5,gold:30,tools:0,weapons:0,livestock:2,science:0}
const works=world.works??=[]
const plans={
 Quarry:[12,0,{}, {stone:5}],Mine:[20,5,{}, {iron:3,coal:2}],Smithy:[22,8,{iron:1,coal:1},{tools:2}],Armory:[18,10,{tools:1,iron:1},{weapons:1}],
 Mill:[14,3,{}, {wood:6}],Ranch:[16,0,{food:2},{livestock:1}],Market:[20,4,{livestock:1},{gold:8}],School:[18,6,{gold:1},{science:4}],
 Clinic:[20,8,{gold:1},{health:5}],Granary:[16,4,{}, {food:6}],Barracks:[25,12,{weapons:1},{guard:1}],Dock:[15,0,{}, {food:4}],
 Hall:[30,16,{}, {gold:4}],Warehouse:[15,6,{}, {wood:2,stone:2}],Library:[30,10,{gold:2},{science:8}],Road:[3,1,{},{}],Bridge:[10,4,{},{}]
}
Object.assign(plans,{
 Orchard:[12,1,{}, {food:5}],Lodge:[24,5,{}, {livestock:2}],Palace:[60,50,{gold:1},{science:12,guard:1}],Watchtower:[12,10,{}, {guard:1}],Hospital:[32,18,{gold:2},{health:15}],TradingPost:[18,5,{tools:1},{gold:5}]
})
const activeWorks=()=>works.filter(w=>!w.wait&&land[province(w.x,w.y)]?.owner===home)
const professions=['Farmer','Forester','Miner','Builder','Blacksmith','Merchant','Soldier','Healer','Scholar','Fisherman','Hunter','Explorer']
function resource(k){return ['wood','food'].includes(k)?world:stores}
function change(k,n){
 if(k==='health'){folk.forEach(p=>p.health=Math.min(100,p.health+n));return}
 const pool=resource(k);pool[k]=Math.max(0,(pool[k]||0)+n)
}
function canPay(cost){return Object.entries(cost).every(([k,n])=>(resource(k)[k]||0)>=n)}
function applyGoods(goods,factor=1){for(let [k,n] of Object.entries(goods))change(k,n*factor)}
function goodsText(goods){return Object.entries(goods).map(([k,v])=>v+' '+k).join(', ')}
let blueprint=null
world.tax??=1
const shipments=world.shipments??=[]
function economy(n){
 for(let j=shipments.length-1;j>=0;j--){
 const s=shipments[j],d=Math.hypot(s.x-270,s.y-150)
 if(d<=45){applyGoods(s.cargo,s.level);shipments.splice(j,1)}
 else{s.x+=45*(270-s.x)/d;s.y+=45*(150-s.y)/d}
 }
 for(const w of works){
 if(w.wait>0&&--w.wait===0)note(w.type+' completed')
 }
 if(n%15)return
 for(const w of activeWorks()){
 let [,,cost,out]=plans[w.type]
 w.idle=!canPay(cost)
 if(!w.idle){
 applyGoods(cost,-1)
 const cargo={...out}
 if(w.type==='Mine'){
 let deposit=regions[province(w.x,w.y)].ore.toLowerCase()
 cargo[deposit]=(cargo[deposit]||0)+2
 }
 if(w.type==='Market')cargo.gold=Math.max(2,10-Math.floor(stores.livestock/4))
 if(w.type==='Clinic'||w.type==='Hospital')applyGoods(cargo,w.level)
 else shipments.push({x:w.x,y:w.y,cargo,level:w.level})
 }
 }
 for(const p of folk){
 if(p.age<18)continue
 const k=[null,null,'stone','wood','tools','gold','guard','health','science','food','livestock','science'][professions.indexOf(p.job)]
 if(k)change(k,1+Math.min(2,Math.floor(p.skill/50)))
 }
 if(n%60===0){stores.gold+=Math.floor(world.tax*world.people/2);folk.forEach(p=>p.joy=range(p.joy-world.tax*5,0,100))}
}
function worksArt(){
 for(const s of shipments){rect(s.x,s.y,9,6,"#83522c");rect(s.x+3,s.y,2,6,"#ffdf88")}

 for(const w of works){
 let {x,y,type}=w
 if(w.wait){rect(x-12,y-5,24,6,'#a77444');rect(x-12,y-9,24-2*w.wait,2,'#ffdd78');continue}
 if(type==='Road'||type==='Bridge'){
 for(let j=0;j<10;j++)rect(x-7,y-20+j*4,15,3,type==='Road'?'#deb476':'#ae733f')
 continue
 }
 house(x,y,1)
 const hue=Object.keys(plans).indexOf(type)*37
 rect(x-13,y-22,26,6,'hsl('+hue+' 48% 40%)')
 c.fillStyle=w.idle?'#ffcf75':'#fff5d2';c.font='bold 8px sans-serif';c.textAlign='center'
 rect(x-16,y-42,32,10,'#1c322e');c.fillText(type.slice(0,5),x,y-34)
 }
}
systems.push({tick:economy,draw:worksArt,cancel(){blueprint=null},tap(x,y){
 if(!blueprint)return false
 const k=province(x,y),[wood,stone]=plans[blueprint]
 if(land[k]?.owner!==home||wet(x,y)||inTown(x,y)||claimed(x,y)>=0||works.some(w=>Math.hypot(w.x-x,w.y-y)<27)||world.sites.some(([a,b])=>Math.hypot(x-a,y-b)<26)||((Math.abs(y-river(x))<18)!==(blueprint==='Bridge'))){say('Choose a clear owned site • bridges go on water');return true}
 if(!canPay({wood,stone})){say('Need more wood or stone');return true}
 applyGoods({wood,stone},-1);works.push({type:blueprint,x,y,level:1,wait:10});note(blueprint+' under construction');blueprint=null;save();return true
}})
function inventory(){node('p',goodsText(stores)+' · '+world.wood+' wood · '+world.food+' food')}
chapter('Economy',()=>{
 inventory()
 action(body,'Tax level '+world.tax+' / 3',()=>{world.tax=(world.tax+1)%4;renderCouncil()})
 action(body,'Buy 10 wood · 5 gold',()=>{if(stores.gold>=5){stores.gold-=5;world.wood+=10;renderCouncil()}},stores.gold<5)
 node('h3','Construction')
 node('p','Select a plan, then click your land. Finished buildings produce every 15 seconds.')
 for(const [type,[wood,stone,cost,out]] of Object.entries(plans)){
 if(inventions.indexOf(type)>research.age)continue
 const line=node('div','')
 action(line,type+' · '+wood+' wood + '+stone+' stone',()=>{resetTools();blueprint=type;chronicle.close();say('Place '+type+' • Inspect cancels')},!canPay({wood,stone}))
 node('small',(goodsText(cost)?goodsText(cost)+' → ':'')+goodsText(out),line)
 }
 for(const w of activeWorks()){
 const line=node('section',w.type+' · Level '+w.level+(w.idle?' · Needs inputs':''))
 action(line,'Visit',()=>focusAt(w.x,w.y))
 action(line,'Upgrade · 10 stone',()=>{if(stores.stone>=10){stores.stone-=10;w.level++;renderCouncil()}},stores.stone<10)
 }
})
function resetTools(){$('#tools button').click()}
function occupation(p){
 const el=node('select','')
 el.setAttribute('aria-label','Profession')
 for(const name of professions)node('option',name,el)
 el.value=p.job
 el.onchange=()=>{p.job=el.value;p.goal=null;save();renderCouncil()}
}
