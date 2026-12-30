const mini=$('#mini'),mc=mini.getContext('2d')
function paintMap(){
 mc.fillStyle='#628764';mc.fillRect(0,0,154,96)
 land.forEach((v,k)=>{
 const x=k%7*22,y=Math.floor(k/7)*16
 if(world.fog&&!world.seen.includes(k)){mc.fillStyle="#192e32";mc.fillRect(x,y,22,16);return}
 if(v.owner!==3){mc.fillStyle=flags[v.owner];mc.fillRect(x,y,21,15)}
 if(v.town){mc.fillStyle='#293e37';mc.fillRect(x+8,y+6,5,5)}
 })
 mc.fillStyle='#73cfeb'
 for(let x=0;x<154;x++)mc.fillRect(x,(river(x*896/154-178)+100)*.16,1,3)
 mc.strokeStyle='#fff';mc.lineWidth=2;mc.strokeRect((left+178)*154/896,(topY+100)*.16,W*154/896,H*.16)
}
mini.onclick=e=>{
 const r=mini.getBoundingClientRect()
 tracking=false;follow=null;cx=(e.clientX-r.left)/r.width*896-178;cy=(e.clientY-r.top)/r.height*600-100
}
const sprites=['0111000/1222100/1202100/1222100/0111100/0000110/0000011','0001000/0011100/0111110/1111111/0222220/0220120/0220120','0020020/0220200/0022200/0022000/0220000/1200000/1000000','0003000/0033300/0333330/0033300/0333330/0001000/0001000','0000022/0000220/0022200/0112200/1221000/1210000/0100000','0002000/0002000/0022200/2222222/0022200/0002000/0002000']
Array.from($('#tools').children).forEach((btn,i)=>{
 const icon=document.createElement('canvas');icon.width=icon.height=7
 const pen=icon.getContext('2d')
 sprites[i].split('/').forEach((row,y)=>[...row].forEach((n,x)=>{
 if(n!=='0'){pen.fillStyle=['','#b75937','#edaf49','#66bf71'][n];pen.fillRect(x,y,1,1)}
 }))
 btn.prepend(icon)
})
$('#menu').onclick=()=>$('#start').showModal()
$('#play').onclick=()=>$('#start').close()
$('#settings').onclick=()=>$('#prefs').hidden=!$('#prefs').hidden
for(const [id,key] of [['contrast','contrast'],['motion','quiet']]){
 const input=$('#'+id);input.checked=!!world[key]
 input.onchange=()=>{document.body.classList.toggle(key,input.checked);world[key]=input.checked;save()}
 input.onchange()
}
addEventListener('keydown',e=>{
 if($('dialog[open]')||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return
 const key=e.key.toLowerCase()
 if(key===' '){e.preventDefault();$('#speed').children[rate?0:1].click()}
 if(key==='m')mini.hidden=!mini.hidden
 if(key==='c')$('#openCouncil').click()
 if(key==='b')$('#map').click()
 if(['a','s','d','w'].includes(key)){
 tracking=false;follow=null
 cx=range(cx+30*((key==='d')-(key==='a')),-110,650)
 cy=range(cy+30*((key==='s')-(key==='w')),-60,450)
 }
})
$('#start').showModal()
requestAnimationFrame(frame)
