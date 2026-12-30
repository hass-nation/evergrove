world.reports??=[]
let box=null
const screenPoint=e=>({x:left+e.clientX*W/innerWidth,y:topY+e.clientY*H/innerHeight})
function selectSquad(b,predicate){
 if(!b)return
 let total=0
 for(const u of ranks(b,home)){u.mark=predicate(u);if(u.mark)total++}
 say(total?total+' soldiers selected':'Whole army selected')
}
function dragStart(e){
 if(!selectedFront||!hasSide(selectedFront,home))return false
 if(e.button===2){order('Move',screenPoint(e));return true}
 if(!e.shiftKey)return false
 tracking=false;canvas.setPointerCapture(e.pointerId);box={a:screenPoint(e),b:screenPoint(e)};return true
}
canvas.oncontextmenu=e=>e.preventDefault()
function finishBox(e){
 const {a,b}=box
 selectSquad(selectedFront,u=>u.x>=Math.min(a.x,b.x)-4&&u.x<=Math.max(a.x,b.x)+4&&u.y>=Math.min(a.y,b.y)&&u.y<=Math.max(a.y,b.y)+16)
 box=null
}
function militaryLog(b,w,l,taken){
 world.reports.unshift('Day '+day()+' · '+titles[w]+' / '+titles[l]+' · '+(taken?place(b.targets[l])+' captured':'Defense held')+' · '+b.units.filter(u=>u.hp<=0).length+' losses')
 world.reports.length=Math.min(20,world.reports.length)
}
function squads(row,b){
 const el=node('select','',row);el.setAttribute('aria-label','Squad')
 for(const v of ['All troops','Infantry','Ranged','Cavalry','Siege'])node('option',v,el)
 el.onchange=()=>selectSquad(b,u=>[false,!u.horse&&!u.engine&&!u.bow,u.bow,u.horse,u.engine][el.selectedIndex])
 action(row,'Patrol',()=>{placing='Patrol';tracking=false;say('Choose the far end of the patrol')})
}
systems.push({draw(){
 if(box){c.strokeStyle='#fff6b6';c.strokeRect(box.a.x,box.a.y,box.b.x-box.a.x,box.b.y-box.a.y)}
 for(const b of fronts)for(const u of ranks(b,home))if(u.mark&&b===selectedFront)rect(u.x-2,u.y-28,5,4,'#fff76b')
},tick(n){
 if(n%10)return
 for(const b of fronts)for(const u of ranks(b,home)){
 u.xp=(u.xp||0)+1
 if(u.xp===3)u.hp=Math.min(maxHP(u),u.hp+6)
 }
}})
chapter('Military',()=>{
 node('h3','Field orders')
 node('p','Shift-drag around soldiers or choose a squad in the command bar. Right-click to move. Patrol runs between your current position and a chosen point. Attack resumes the assault.')
 for(const b of fronts)action(body,titles[b.a]+' vs '+titles[b.b],()=>showBattle(b))
 node('h3','Battle reports')
 node('p',world.reports.join(' • ')||'No battles yet.')
})
