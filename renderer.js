const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,w,h,color){
 for(let j=-h;j<=h;j++){
  let d=Math.round(w*Math.sqrt(1-j*j/h/h))
  rect(x-d,y+j,d*2+1,1,color)
 }
}
let seed=42
const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
const river=x=>221+21*Math.sin(x/60)+9*Math.sin(x/25)+Math.min(1,Math.abs(x-270)/240)*18*Math.sin(x/34+world.seed)
const road=y=>277+12*Math.sin(y/34)
const shadow=(x,y,r)=>oval(x,y,r,4,'#34593155')
const trees=new Map()
function tree(x,y,k){
 const id=world.theme*10+k
 if(!trees.has(id)){
 const sprite=document.createElement('canvas')
 sprite.width=32;sprite.height=48
 const screen=c;c=sprite.getContext('2d')
 try{paintTree(16,40,k)}finally{c=screen}
 trees.set(id,sprite)
 }
 c.drawImage(trees.get(id),x-16,y-40)
}
function paintTree(x,y,k){
 if(world.theme===1){
 shadow(x,y,10);rect(x-2,y-16,4,17,'#976c48')
 oval(x,y-21,11,14,k===2?'#f69450':'#24896e')
 oval(x-2,y-24,9,11,k===2?'#ffca61':'#62c77d')
 oval(x-5,y-29,4,4,'#c0eb94')
 return
 }
 if(world.theme===2){
 shadow(x,y,10);rect(x-2,y-13,4,13,'#4c3444')
 for(let i=0;i<3;i++)for(let j=0;j<16;j++){
 let w=12-i*2-Math.floor(j*.6)
 if(w<1)continue
 rect(x-w,y-7-i*9-j,w*2,1,'#21334b')
 rect(x-w,y-7-i*9-j,w,1,k===2?'#ab5776':'#426674')
 }
 return
 }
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
 if(k===1&&world.theme===1){
 rect(x-15,y-21,30,21,'#fff8d4');rect(x-17,y-24,34,5,'#317e83')
 rect(x-11,y-16,11,10,'#5dbecb');rect(x+4,y-15,7,15,'#976846')
 rect(x-17,y-25,34,2,'#9de0d4');return
 }
 if(k===1&&world.theme===2){
 rect(x-13,y-24,26,24,'#6b586e')
 for(let i=0;i<24;i++){
 let w=16-Math.floor(i*.66)
 rect(x-w,y-23-i,w*2,1,'#392c53')
 rect(x-w,y-23-i,2,1,'#b89765')
 }
 rect(x-3,y-14,6,14,'#291e35')
 for(let a of [-10,6])rect(x+a,y-18,4,8,'#ffcb65')
 rect(x-1,y-49,3,5,'#ffdb72');return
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
 terrain.width=1000;terrain.height=720
 const W=1000,H=720,screen=c;c=terrain.getContext("2d");c.translate(230,210)
 seed=world.seed;forest=[]
 let l=270-W/2,b=150-H/2
 rect(l-1,b-1,W+3,H+3,'#99c85e')
 for(let i=0;i<W*H/90;i++)oval(l+rnd(W),b+rnd(H),4+rnd(15),2+rnd(5),['#a9d066','#8fc05b','#95c35a'][rnd(3)])
 for(let i=0;i<W*H/22;i++){
 let x=l+rnd(W),y=b+rnd(H)
 rect(x,y,2,1,['#79ae51','#bfde72','#86b551'][rnd(3)])
 if(!rnd(16)){rect(x,y,1,3,'#528c42');rect(x-1,y,3,1,['#fff9dc','#ffb492','#ffe570'][rnd(3)])}
 }
 terrainArt()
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
 if(wet(a,d)||Math.abs(d-river(a))<20||Math.abs(a-road(d))<18||Math.abs(d-152)<10)continue
 if(((a-270)/160)**2+((d-145)/95)**2>1+rnd(5)/10 && rnd(5))forest.push([a,d,3,rnd(9)?rnd(2):2])
 }
 forest=forest.filter(([x,y])=>claimed(x,y)===-1&&!inTown(x,y)&&!world.removed.includes(x+','+y)&&!world.sites.some(([a,b])=>Math.abs(a-x)<27&&Math.abs(b-y)<24))
 c=screen
}
const names='Rowan Mira Finn Ivy Ash Luna Theo Willow Robin Hazel Kai Sage'.split(' ')
function person(x,y,i){
 shadow(x,y,4)
 if(!world.quiet)y+=Math.round(Math.sin(t*7+i)*.65)
 rect(x-2,y-3,2,4,'#543a2c');rect(x+1,y-3,2,3+Math.round(Math.sin(t*9+i)),'#543a2c')
 rect(x-3,y-8,7,6,['#a44338','#396ea0','#864591','#247154'][i%4])
 rect(x-3,y-14,7,6,'#ffc488');rect(x+1,y-12,1,2,'#382626')
 rect(x-4,y-16,9,4,'#743e27');rect(x-4,y-13,3,4,'#743e27')
 if(i%2){rect(x-5,y-15,11,2,'#ffdd7d');rect(x-3,y-18,7,3,'#ebab40')}
}
