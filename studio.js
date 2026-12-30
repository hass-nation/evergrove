const music=new Audio()
music.loop=true
music.volume=.35
let localSong
function cinema(){
 document.body.classList.toggle('cinema')
 if(document.body.classList.contains('cinema'))say('Press H to restore controls')
}
function photo(){
 const link=document.createElement('a')
 link.href=canvas.toDataURL()
 link.download='Evergrove-Day-'+day()+'.png'
 link.click()
}
function beauty(){
 if(world.quiet)return
 const night=Math.max(0,-Math.cos(t*Math.PI/30))
 if(night>.12){
 c.save()
 for(let [x,y] of sites(1)){
 const glow=c.createRadialGradient(x,y-7,1,x,y-7,23)
 glow.addColorStop(0,'rgba(255,188,56,'+night*.4+')');glow.addColorStop(1,'rgba(255,188,56,0)')
 rect(x-23,y-30,46,46,glow)
 }
 c.restore()
 }
 for(let i=0;i<36;i++){
 let x=left+(i*113+t*4)%W,y=topY+(i*163+t*2)%H+8*Math.sin(i+t)
 if(night>.2)rect(x,y,1.4,1.4,'#fff591')
 else if(season()===2)rect(x,y,2,1,'#ffae47')
 else if(!season())rect(x,y,1,1,'#fffae5')
 }
}
chapter('Studio',()=>{
 node('h3','Capture this world')
 action(body,'Photo · PNG',photo)
 action(body,'Cinematic view',()=>{chronicle.close();cinema()})
 node('p','Press H or double-tap the map to restore the interface.')
 node('h3','Local soundtrack')
 node('p','Choose a track from this device to loop while playing. The file stays in this tab.')
 const file=node('input','');file.type='file';file.accept='audio/*'
 file.onchange=()=>{
 if(!file.files.length)return
 if(localSong)URL.revokeObjectURL(localSong)
 localSong=music.src=URL.createObjectURL(file.files[0])
 music.play().catch(()=>say('Audio playback unavailable'))
 }
 const volume=node('input','');volume.type='range';volume.value=music.volume*100;volume.setAttribute('aria-label','Volume')
 volume.oninput=()=>music.volume=volume.value/100
 action(body,'Play / pause',()=>{if(music.paused)music.play().catch(()=>say('Select an audio file'));else music.pause()})
})
addEventListener('keydown',e=>{if(!$('dialog[open]')&&e.key.toLowerCase()==='h')cinema()})
canvas.ondblclick=()=>{if(document.body.classList.contains('cinema'))cinema()}
