// Province ids run west to east, then north to south.
const capitals=[8,12,17],home=2
const flags=['#ec963d','#76baff','#67db96','#b7bc9f']
const titles=['Amberfall','Bluehaven','Evergrove','Unclaimed']
const available=k=>world.size!==20||(k%7>0&&k%7<6&&k>=7&&k<35)
const point=k=>[14+(k%7-1)*128,Math.floor(k/7)*100-50]
function province(x,y){
 const col=Math.floor((x+178)/128),row=Math.floor((y+100)/100)
 return col<0||col>6||row<0||row>5?-1:row*7+col
}
function adjacent(k){
 return [k-7,k+7,k-1,k+1].filter(j=>j>=0&&j<42&&(Math.abs(j-k)===7||Math.floor(j/7)===Math.floor(k/7)))
}
function validLand(d){
 if(d.land===undefined)return true
 const l=d.land
 return Array.isArray(l)&&l.length===42&&l.every((v,k)=>v&&[0,1,2,3].includes(v.owner)&&
 typeof v.town==='boolean'&&(!v.town||v.owner!==3)&&(!capitals.includes(k)||v.town||d.count===2&&k===12)&&
 (v.owner===3||l[capitals[v.owner]]?.owner===v.owner))
}
function newLand(){
 let l=Array.from({length:42},()=>({owner:3,town:false}))
 capitals.forEach((k,i)=>l[k]={owner:i,town:true})
 for(let k of [7,9])l[k].owner=0
 for(let k of [11,13])l[k].owner=1
 for(let k of [10,16,18])l[k].owner=home
 for(let [x,y] of world.sites){
 let k=province(x,y)
 if(k>=0&&!capitals.includes(k))l[k].owner=home
 }
 for(let [k,v] of l.entries())if(!available(k)||world.count===2&&v.owner===1)l[k]={owner:3,town:false}
 return l
}
const land=world.land??=newLand()
let pick=17
const alive=i=>land[capitals[i]].owner===i
const held=i=>land.flatMap((v,k)=>v.owner===i?[k]:[])
const towns=i=>held(i).filter(k=>land[k].town)
const touches=(k,i)=>adjacent(k).some(j=>land[j].owner===i)
const frontier=i=>held(3).filter(k=>available(k)&&touches(k,i))
const place=k=>capitals.includes(k)?titles[capitals.indexOf(k)]:['Ash','Fern','Pine','Rose','Oak','Elm','Birch'][k%7]+['hill','vale','field','ford','moor','wood'][Math.floor(k/7)]
function townPoint(k){
 let [x,y]=point(k)
 if(Math.abs(y-river(x))<42)y+=y>=river(x)?34:-27
 return [x,y]
}
function townSpace(k){
 const [x,y]=townPoint(k)
 return !world.sites.some(([a,b])=>Math.abs(a-x)<59&&Math.abs(b-y)<46)
}
function inTown(x,y){
 const k=province(x,y)
 if(!land[k]?.town||capitals.includes(k)&&!(world.count===2&&k===12))return false
 const [a,b]=townPoint(k)
 return Math.abs(x-a)<56&&Math.abs(y-b)<43
}
function found(k,i){
 land[k].town=true;terrain=null
 note(titles[i]+' founded '+place(k))
}
function capture(winner,loser,k=targetOf(winner,loser)){
 if(!alive(winner)||!alive(loser))return
 if(land[k].owner!==loser)return
 land[k].owner=winner
 for(const b of [...fronts]){
 if(!hasSide(b,loser))continue
 if(!alive(loser))dismiss(b)
 else if(b.targets[loser]===k){
 b.targets[loser]=targetOf(b.a===loser?b.b:b.a,loser)
 b.shots=b.shots.filter(s=>s.to!==-1||s.k!==k)
 }
 }
 for(const p of world.folk)p.goal=null
 if(!alive(loser)){
 if(loser===home){
 world.realms.forEach(r=>Object.assign(r,{status:'Neutral',trust:0,guard:0,elapsed:0}))
 }else Object.assign(world.realms[loser],{status:'Neutral',trust:0,guard:0,elapsed:0})
 note(titles[winner]+' conquered '+titles[loser]+'!')
 }else note(titles[winner]+' captured '+place(k))
 if(chronicle.open)renderCouncil()
 save()
}
function empireTick(){
 const tick=Math.floor(t)
 if(tick%15===0)for(let i=0;i<3;i++){
 const income=3*Math.max(0,towns(i).length-1)
 if(i===home){world.food+=income;world.wood+=income}
 else world.realms[i].food+=income
 }
 if(tick%60===0)world.realms.forEach((r,i)=>{
 if(!alive(i)||r.status==='War'||fronts.some(b=>hasSide(b,i)))return
 const open=frontier(i)
 const empty=held(i).filter(k=>!land[k].town&&townSpace(k))
 if(empty.length&&r.food>=15&&(tick%120===0||!open.length)){
 r.food-=15;found(empty[0],i)
 }else if(open.length&&r.food>=8){
 const k=open[(world.seed+tick/60+i)%open.length]
 land[k].owner=i;r.food-=8;note(titles[i]+' claimed '+place(k))
 }
 })
 // Rival border clashes continue even if Evergrove has fallen.
 if(!war(0,1)&&tick%90===0&&alive(0)&&alive(1)&&held(0).some(k=>touches(k,1))){
 campaign(0,1)
 }
 if(tick%180===0&&alive(home)){
 let i=world.realms.findIndex((r,j)=>alive(j)&&!court.pacts[j]&&r.status==='Neutral'&&r.trust<20&&held(j).some(k=>touches(k,home)))
 if(i>=0){
 Object.assign(world.realms[i],{status:'War',us:30,them:30,elapsed:0,guard:0})
 campaign(i,home)
 note(titles[i]+' invaded! Open Council to reinforce or sign a truce.')
 }
 }
 if(tick%15===0&&chronicle.open&&tab===3)renderCouncil()
}
function drawBorders(){
 c.save()
 for(let k=0;k<42;k++){
 let {owner,town}=land[k]
 if(owner===3)continue
 let [x,y]=point(k)
 if(x<left-80||x>left+W+80||y<topY-60||y>topY+H+60)continue
 const color=flags[owner]
 for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 if(land[province(x+dx*128,y+dy*100)]?.owner===owner)continue
 let a=x+dx*62,b=y+dy*48
 c.beginPath();c.moveTo(a-dy*62,b-dx*48);c.lineTo(a+dy*62,b+dx*48)
 c.strokeStyle='#24353088';c.lineWidth=3;c.stroke()
 c.setLineDash([5,3]);c.strokeStyle=color;c.lineWidth=2;c.stroke();c.setLineDash([])
 }
 if(town&&(!capitals.includes(k)||world.count===2&&k===12)){
 let [a,b]=townPoint(k)
 house(a-19,b,1);house(a+19,b+7,1)
 person(Math.round(a+Math.sin(t*.6+k)*24),b+13,owner)
 rect(a,b-35,2,38,'#69432a');rect(a+2,b-35,15,9,color)
 }
 }
 c.restore()
}
function atlas(){
 const v=land[pick]
 const independent=alive(home)
 node('p',titles.slice(0,3).map((n,i)=>n+' '+held(i).length).join('  ·  '))
 let grid=node('div','');grid.id='atlas'
 land.forEach(({owner,town},k)=>{
 let b=action(grid,capitals.includes(k)?'♛':town?'⌂':owner===3?'+':'·',()=>{pick=k;renderCouncil()})
 if(!available(k)){b.disabled=true;b.style.opacity=.18;b.textContent=''}
 b.title=place(k)+' • '+titles[owner];b.setAttribute('aria-label',b.title)
 b.style.background=flags[owner];b.classList.toggle('picked',k===pick)
 })
 node('p','Orange Amberfall  ·  Blue Bluehaven  ·  Green Evergrove')
 if(!alive(home))node('h3','Occupied by '+titles[land[17].owner])
 else if(!alive(0)&&!alive(1))node('h3','Victory · All capitals united!')
 node('h3',place(pick)+' · '+titles[v.owner]+(v.town?capitals.includes(pick)?' · Capital':' · Settlement':''))
 node('div',world.wood+' wood  ·  '+world.food+' food  ·  +'+Math.max(0,towns(home).length-1)*3+' of each every 15s')
 node('p',world.fog&&!world.seen.includes(pick)?'Unexplored':biomes[regions[pick].kind]+' · '+regions[pick].ore+' · elevation '+regions[pick].height)
 action(body,'Visit province',()=>focusAt(...point(pick)))
 defenseMenu(pick)
 if(!independent){
 action(body,'Reclaim capital',()=>{
 if(!confirm('Restore Evergrove as an independent city with one province?'))return
 land[17].owner=home;note('Evergrove regained independence');save();renderCouncil()
 })
 }else if(v.owner===3){
 action(body,'Claim · 10 wood',()=>{
 if(!available(pick)||world.wood<10||!touches(pick,home)||v.owner!==3||!alive(home)||fronts.some(b=>hasSide(b,home)))return
 world.wood-=10;v.owner=home;note('Claimed '+place(pick));save();renderCouncil()
 },!available(pick)||!!fronts.some(b=>hasSide(b,home))||!touches(pick,home)||world.wood<10)
 }else if(v.owner===home&&!v.town){
 action(body,'Found settlement · 25 wood + 15 food',()=>{
 if(world.wood<25||world.food<15||v.owner!==home||v.town||!townSpace(pick))return
 world.wood-=25;world.food-=15;found(pick,home);save();renderCouncil()
 },world.wood<25||world.food<15||!townSpace(pick))
 if(!townSpace(pick))node('p','Existing buildings or trees occupy the settlement site.')
 }else if(v.owner!==home)action(body,'Open diplomacy',()=>council(0))
 node('p','Claim adjoining + land. Found towns on empty provinces. Breach defenses to capture land. Take the last province to conquer a capital.')
}
action($('#tabs'),'Borders',()=>council(3))
$('#map').onclick=()=>council(3)
