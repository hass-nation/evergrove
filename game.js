const $=s=>document.querySelector(s), canvas=$('canvas'), c=canvas.getContext('2d')
const saved=()=>{try{return JSON.parse(localStorage.evergrove1)}catch{}}
const world=saved()||{theme:0,time:0,wood:80,food:45,people:8,sites:[
 [205,126,1],[262,115,1],[321,135,1],[230,191,1],[313,198,1],
 [174,186,2],[215,89,2],[380,191,2],[377,132,4]]}
function save(){try{localStorage.evergrove1=JSON.stringify(world)}catch{$('aside').textContent='Storage unavailable • session only'}}
const theme=$('select')
theme.selectedIndex=world.theme
theme.onchange=()=>{document.body.dataset.theme=world.theme=theme.selectedIndex;save()}
theme.onchange()
let mode=0,rate=1,W,H,t=world.time
function resize(){
 let scale=Math.min(innerWidth/390,innerHeight/295,Math.max(2,innerWidth/640))
 W=canvas.width=Math.round(innerWidth/scale)
 H=canvas.height=Math.round(innerHeight/scale)
 c.translate(Math.floor(W/2)-270,Math.floor(H/2)-150)
}
onresize=resize;resize()
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,w,h,color){
 for(let j=-h;j<=h;j++){
  let d=Math.round(w*Math.sqrt(1-j*j/h/h))
  rect(x-d,y+j,d*2+1,1,color)
 }
}
let seed=42
const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
const river=x=>221+21*Math.sin(x/60)+9*Math.sin(x/25)
const road=y=>277+12*Math.sin(y/34)
const shadow=(x,y,r)=>oval(x,y,r,4,'#34593155')
function tree(x,y,k){
 shadow(x,y,11);rect(x-2,y-12,5,13,'#654531');rect(x-1,y-10,2,10,'#ad713b')
 const colors=[['#225940','#34834b','#62a643','#a5cd51'],['#1a5145','#237254','#439358','#78b650'],['#854132','#ba5527','#e68539','#ffbd48']][k%3]
 for(let j=0;j<3;j++){
 let r=12-j*2,b=y-11-j*7
 oval(x,b,r,7,colors[0]);oval(x,b-2,r-1,7,colors[1])
 oval(x-2,b-4,r-4,5,colors[2]);oval(x-4,b-6,3,2,colors[3])
 }
}
function house(x,y,k){
 shadow(x,y,20)
 if(k===2){
 rect(x-18,y-19,37,21,'#774829')
 for(let j=0;j<4;j++)for(let a=-16;a<=16;a+=3){
 let b=y-17+j*5
 rect(x+a,b-4,2,6,'#db8f2e');rect(x+a,b-5,2,3,'#ffe276')
 }
 return
 }
 let h=k===4?34:18
 rect(x-14,y-h,29,h,'#663e2d');rect(x-12,y-h,24,h-3,'#f5ce88')
 rect(x+8,y-h-11,5,12,'#835444')
 for(let j=0;j<3;j++)oval(x+10+Math.sin(t+j)*2,y-h-12-(t*4+j*5)%15,2,2,'#fffbe7aa')
 rect(x-17,y-h,35,3,'#603732')
 for(let j=0;j<14;j++){
 let r=17-j
 rect(x-r,y-h-j,r*2,1,'#76332a')
 rect(x-r+1,y-h-j,r*2-3,1,j%4===0?'#ab422b':'#de6033')
 rect(x-r+1,y-h-j,3,1,'#ffab51')
 }
 rect(x-4,y-13,8,13,'#75432c');rect(x+1,y-7,1,2,'#ffdf74')
 for(let a of [-10,6]){
 rect(x+a,y-13,5,7,'#533b32');rect(x+a+1,y-12,3,4,'#ffeb78')
 rect(x+a-1,y-6,7,2,'#a55b37')
 }
 if(k===4)for(let j=0;j<4;j++){
 let a=t*.55+j*Math.PI/2
 for(let i=0;i<24;i++)rect(x+i*Math.cos(a)-1,y-h+i*Math.sin(a),i<8?2:5,i<8?2:5,i%5?'#fff0be':'#a8774b')
 }
}
let terrain,forest=[]
function landscape(){
 terrain=document.createElement('canvas')
 terrain.width=W;terrain.height=H
 seed=23;forest=[]
 let l=270-W/2,b=150-H/2
 rect(l-1,b-1,W+3,H+3,'#99c85e')
 for(let i=0;i<W*H/90;i++)oval(l+rnd(W),b+rnd(H),4+rnd(15),2+rnd(5),['#a9d066','#8fc05b','#95c35a'][rnd(3)])
 for(let i=0;i<W*H/22;i++){
 let x=l+rnd(W),y=b+rnd(H)
 rect(x,y,2,1,['#79ae51','#bfde72','#86b551'][rnd(3)])
 if(!rnd(16)){rect(x,y,1,3,'#528c42');rect(x-1,y,3,1,['#fff9dc','#ffb492','#ffe570'][rnd(3)])}
 }
 for(let x=Math.floor(l)-1;x<l+W+2;x++){
 let y=river(x)
 rect(x,y-18,1,37,'#63944a');rect(x,y-16,1,33,'#eac47a')
 rect(x,y-14,1,29,'#86e3cc');rect(x,y-12,1,24,'#42b7bc');rect(x,y-10,1,17,'#359eb3')
 if(!rnd(4))rect(x-6,y+rnd(17)-9,5,1,'#a3efdc')
 if(x>105&&x<430)oval(x,152+6*Math.sin(x/20),4,5+rnd(2),'#e8c07c')
 }
 for(let y=60;y<324;y++)if(Math.abs(y-river(road(y)))>14)oval(road(y),y,6,3,'#e8c07c')
 for(let y=river(275)-21;y<river(275)+22;y+=4){
 rect(265,y,22,4,'#71432e');rect(266,y,20,3,'#cf884a');rect(266,y,20,1,'#f6bf72')
 for(let x of [264,285])rect(x,y-4,3,7,'#855031')
 }
 for(let y=b;y<b+H+35;y+=11)for(let x=l;x<l+W;x+=14){
 let a=Math.round(x+rnd(12)),d=Math.round(y+rnd(10))
 if(world.sites.some(([sx,sy])=>Math.abs(sx-a)<29&&Math.abs(sy-d)<30)||Math.abs(d-river(a))<20||Math.abs(a-road(d))<18||Math.abs(d-152)<10)continue
 if(((a-270)/160)**2+((d-145)/95)**2>1+rnd(5)/10 && rnd(5))forest.push([a,d,3,rnd(9)?rnd(2):2])
 }
 terrain.getContext('2d').drawImage(canvas,0,0)
}
const names='Rowan Mira Finn Ivy Ash Luna Theo Willow Robin Hazel Kai Sage'.split(' ')
function villagers(){
 return Array.from({length:world.people},(_,i)=>{
 let a=t*.19+i*7
 return [Math.round(268+Math.sin(a)*(40+i%4*20)),Math.round(152+Math.cos(a*1.61)* (12+i%3*7)),0,i]
 })
}
function person(x,y,i){
 shadow(x,y,4)
 rect(x-2,y-3,2,4,'#543a2c');rect(x+1,y-3,2,3+Math.round(Math.sin(t*9+i)),'#543a2c')
 rect(x-3,y-8,7,6,['#a44338','#396ea0','#864591','#247154'][i%4])
 rect(x-3,y-14,7,6,'#ffc488');rect(x+1,y-12,1,2,'#382626')
 rect(x-4,y-16,9,4,'#743e27');rect(x-4,y-13,3,4,'#743e27')
 if(i%2){rect(x-5,y-15,11,2,'#ffdd7d');rect(x-3,y-18,7,3,'#ebab40')}
}
let previous=performance.now(),entities=[]
function frame(now){
 requestAnimationFrame(frame)
 if(now-previous<33)return
 t+=Math.min(.2,(now-previous)/1000)*rate;previous=now
 if(Math.floor(t/6)>Math.floor(world.time/6)){
 world.wood+=Math.ceil(world.people/3)
 world.food=Math.max(0,world.food+world.sites.filter(s=>s[2]===2).length*4-Math.ceil(world.people/2))
 if(world.food>=12&&world.people<world.sites.filter(s=>s[2]===1).length*2){world.people++;world.food-=12}
 world.time=t;save()
 }
 world.time=t
 if(!terrain||terrain.width!==W||terrain.height!==H)landscape()
 c.drawImage(terrain,-Math.floor(W/2)+270,-Math.floor(H/2)+150)
 for(let i=0;i<50;i++){
 let x=270-W/2+(i*97+t*6)%W
 if(Math.abs(x-275)>15)rect(x,river(x)+Math.sin(i)*9,4,1,'#b2f9e1')
 }
 entities=[...forest,...world.sites,...villagers()].sort((a,b)=>a[1]-b[1])
 for(let [x,y,k,i] of entities){
 if(k===3)tree(x,y,i||0)
 else if(k)house(x,y,k)
 else person(x,y,i)
 }
 let label='☀ Day '+(1+Math.floor(t/60))+'   ·   👥 '+world.people+'   ·   🪵 '+world.wood+'   ·   🌾 '+world.food
 if($('#stats').textContent!==label)$('#stats').textContent=label
}
const hints=['Select a villager or building to inspect','Cottage • 20 wood • room for two','Farm • 10 wood • grows food','Plant a tree • 2 food']
function buttons(id,items,active,fn){
 items.forEach((item,i)=>{
 let el=document.createElement('button')
 el.innerHTML=item
 el.classList.toggle('on',i===active)
 el.onclick=()=>{for(let b of $(id).children)b.classList.toggle('on',b===el);fn(i)}
 $(id).append(el)
 })
}
buttons('#tools',['<i>⌖</i>Inspect','<i>🏡</i>Cottage','<i>🌾</i>Farm','<i>🌳</i>Plant'],0,i=>{mode=i;$('aside').textContent=hints[i]})
buttons('#speed',['Ⅱ','1×','2×','5×'],1,i=>rate=[0,1,2,5][i])
canvas.onclick=e=>{
 let x=Math.round(e.clientX*W/innerWidth)-Math.floor(W/2)+270,y=Math.round(e.clientY*H/innerHeight)-Math.floor(H/2)+150
 let say=s=>$('aside').textContent=s
 if(!mode){
 let hit=entities.slice().reverse().find(([a,b,k])=>Math.abs(a-x)<(k?16:6)&&y<=b+3&&y>b-[18,32,24,33,52][k])
 if(!hit)return say(hints[0])
 let [,,k,i]=hit
 return say(['Villager • '+names[i%12]+' #'+(i+1),'Cottage • 2 beds','Wheat field • +4 food every 6s','Woodland tree','Windmill • village landmark'][k])
 }
 if(Math.abs(y-river(x))<20||[...forest,...world.sites].some(([a,b])=>Math.abs(a-x)<33&&Math.abs(b-y)<27))return say('Choose an open patch of grass')
 let cost=[0,20,10,0][mode]
 if(world.wood<cost||mode===3&&world.food<2)return say('Need more resources')
 world.wood-=cost
 if(mode===3)world.food-=2
 world.sites.push([x,y,mode]);save();say(['','Cottage built','Wheat planted','Tree planted'][mode])
}
addEventListener('pagehide',save)
requestAnimationFrame(frame)


