const biomes=['Meadow','Pine forest','Highlands','Dunes','Snowfield','Lake district']
const regions=land.map((_,k)=>{
 const [x,y]=point(k)
 const hash=Math.abs(Math.floor(Math.sin((world.seed+k*31)*1.238)*1e6))
 const kind=capitals.includes(k)||k===10?0:1+hash%5
 return {x,y,kind,ore:['Stone','Iron','Coal','Gold'][hash%4],height:hash%9}
})
world.seen??=[17,16,18,10]
function wet(x,y){
 const k=province(x,y),r=regions[k]
 if(!r||!available(k))return true
 if(world.features?.some(f=>f.kind==="Pond"&&Math.hypot(f.x-x,f.y-y)<17))return true
 if(world.shape==='Islands'&&(x< -146||x>683||y< -75||y>470))return true
 if(r.kind!==5)return false
 const d=((x-r.x+32)/22)**2+((y-r.y+20)/17)**2
 return d<1&&d>.08
}
function terrainArt(){
 for(const [k,r] of regions.entries()){
 const {x,y,kind}=r
 for(let dy=-50;dy<50;dy+=3)for(let dx=-64;dx<64;dx+=4){
 const a=x+dx,b=y+dy
 if(wet(a,b))rect(a,b,4,3,dy%9?'#359dbc':'#64c3ca')
 else if(kind&&Math.hypot(dx/66,dy/52)<.97+.05*Math.sin(a+b))rect(a,b,4,3,['','#43855e55','#78846b66','#f9cd78d9','#d2ebeddf','#66be8c55'][kind])
 }
 if(kind===2)for(let j=0;j<4;j++){
 let h=13+(j*r.height)%15
 for(let m=0;m<h;m++){
 let w=h-m
 rect(x-50+j*23-w,y-4-m,2*w,1,m>h*.7?'#effbff':'#70797c')
 rect(x-50+j*23-w,y-4-m,w,1,m>h*.7?'#ffffff':'#95a1a3')
 }
 }
 if(!capitals.includes(k))for(let j=0;j<3;j++)oval(x+34+j*5,y+26-j%2*3,4,3,r.ore==='Gold'?'#e5bb4f':'#68727d')
 }
 if(world.shape==='Islands'){
 rect(-230,-210,1000,110,'#359dbc');rect(-230,500,1000,10,'#359dbc')
 rect(-230,-100,52,600,'#359dbc');rect(718,-100,52,600,'#359dbc')
 }
}
function reveal(){
 if(!world.fog)return
 for(let i of held(home))for(let k of [i,...adjacent(i)])if(!world.seen.includes(k))world.seen.push(k)
 for(let b of fronts)for(let u of ranks(b,home)){
 const k=province(u.x,u.y)
 if(k>=0&&!world.seen.includes(k))world.seen.push(k)
 }
 for(let k=0;k<42;k++)if(!world.seen.includes(k)){
 const [x,y]=point(k);rect(x-64,y-50,128,100,'#192e32ed')
 }
}
// Breadth-first search on ten-unit cells, with the bridge as the river crossing.
function route(x,y,a,b){
 const id=(x,y)=>Math.floor((x+180)/10)+90*Math.floor((y+100)/10)
 const pos=i=>[i%90*10-175,Math.floor(i/90)*10-95]
 const start=id(x,y),end=id(a,b)
 const queue=[start],came=new Map([[start,-1]])
 for(let n=0;n<queue.length;n++){
 const i=queue[n]
 if(i===end){
 let path=[]
 for(let j=i;j!==start;j=came.get(j))path.push(pos(j))
 return path.reverse()
 }
 for(let j of [i+1,i-1,i-90,i+90]){
 if(came.has(j)||j<0||j>=5400||Math.abs(i%90-j%90)>1)continue
 const [px,py]=pos(j)
 if(j!==end&&(wet(px,py)||!works.some(w=>w.type==="Bridge"&&!w.wait&&Math.abs(px-w.x)<9)&&Math.abs(px-275)>10&&Math.abs(py-river(px))<16))continue
 came.set(j,i);queue.push(j)
 }
 }
 return []
}
$('#setup').onclick=()=>$('#generator').showModal()
$('#create').onclick=()=>$('#new').click()
