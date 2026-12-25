// Draw the same landscape at any screen size.
function paint() {
 const canvas = document.querySelector('canvas')
 const day=document.body.classList.contains("day")
 const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio,2)
 canvas.width = w*d
 canvas.height = h*d
 const c = canvas.getContext('2d')
 c.scale(d,d)
 let seed = 93
 const rand = () => (seed = seed*16807%2147483647)/2147483647
 function gradient(stops) {
  const g = c.createLinearGradient(0,0,0,h)
  for (let [position,color] of stops) g.addColorStop(position,color)
  c.fillStyle = g
  c.fillRect(0,0,w,h)
 }
 if(day) gradient([[0,'#85c6ed'],[.34,'#c4e5f5'],[.60,'#ffe2ab'],[.621,'#92bdcf'],[.8,'#375273'],[1,'#14233c']])
 else gradient([[0,'#090f24'],[.29,'#1b2953'],[.48,'#504e89'],[.59,'#ba8296'],[.62,'#e0a689'],[.621,'#8675a1'],[.74,'#323e69'],[1,'#090f20']])
 function dot(x,y,r,color) {
  c.fillStyle=color
  c.beginPath()
  c.arc(x,y,r,0,7)
  c.fill()
 }
 for(let i=0;!day && i<w*h/1600;i++){
  let x=rand()*w,y=rand()*h*.56,r=rand()**4*1.35+.32
  if(Math.abs(x-w/2)<w*.21 && y>h*.17) r*=.4
  dot(x,y,r,'rgba(255,244,218,'+(rand()*.7+.25)+')')
  if(r>1.5){
   c.fillStyle='#fff2ce99'
   c.fillRect(x-.5,y-4,.9,8)
   c.fillRect(x-4,y-.45,8,.9)
  }
 }
 const mx=w*.79,my=h*(w<700?.183:.235),R=Math.min(w*.044,h*.052)
 const halo=c.createRadialGradient(mx,my,R*.6,mx,my,R*4)
 halo.addColorStop(0,'#ffdc9a33')
 halo.addColorStop(1,'#ffe69800')
 dot(mx,my,R*4,halo)
 c.save()
 c.translate(mx,my)
 if(day) dot(0,0,R,'#fff5ca')
 c.rotate(-.52)
 c.fillStyle='#ffedbc'
 c.beginPath()
 c.arc(0,0,R,-Math.PI/2,Math.PI/2,true)
 c.bezierCurveTo(-R*.83,R*.7,-R*.83,-R*.7,0,-R)
 c.fill()
 c.restore()
 for(let i=0;i<850;i++){
  let y=rand(),x=w*rand()
  c.fillStyle=rand()<.5?'#c3a7c127':'#15274a30'
  c.fillRect(x,h*(.622+y*.32),rand()*w*.047,rand()*1.7)
 }
 function pine(x,y,size){
  c.beginPath()
  c.moveTo(x,y-size)
  for(let side of [1,-1]){
   for(let j=1;j<=10;j++){
    const n=side===1?j:11-j
    const width=size*(.012+n*.012)*(.75+rand()*.5)*side
    const level=y-size+n*size*.1
    c.lineTo(x+width*(side===1?.37:1),level-(side===1?size*.135:0))
    c.lineTo(x+width*(side===1?1:.37),level-(side===1?0:size*.135))
   }
  }
  c.fill()
 }
 function ridge(points,color,trees=0){
  c.fillStyle=color
  const path=new Path2D()
  path.moveTo(0,h)
  let noise=0
  for(let x=0;x<=w;x++){
   const p=x/w*(points.length-1),i=Math.min(Math.floor(p),points.length-2)
   noise=noise*.95+rand()*1.7-.85
   const y=(points[i]+(points[i+1]-points[i])*(p-i))*h+noise+Math.sin(x*.045)*2
   path.lineTo(x,y)
   if(trees && x%3===0) pine(x,y+6,trees*(.15+rand()**3)*(.16+Math.abs(x/w-.5)*1.8))
  }
  path.lineTo(w,h)
  c.fill(path)
 }
 c.save()
 c.beginPath()
 c.rect(0,0,w,h*.621)
 c.clip()
 ridge([.43,.47,.45,.52,.55,.53,.575,.56,.52,.50,.45,.48,.41],'#656194')
 ridge([.47,.50,.535,.51,.55,.57,.6,.575,.555,.53,.485,.51,.47],'#444d81')
 ridge([.48,.52,.56,.584,.593,.613,.627,.596,.58,.565,.525,.46],'#293763',13)
 c.restore()
 ridge([.49,.55,.60,.638,.65,.674,.74,.71,.66,.64,.60,.535,.5],'#182647',h*.063)
 ridge([.53,.626,.676,.716,.755,.81,.84,.78,.73,.696,.65,.60,.54],'#0e1932',h*.15)
 ridge([.62,.729,.795,.815,.86,.87,.84,.80,.74,.665,.61],'#090f20',h*.23)
 gradient([[0,'#090f2000'],[.45,'#090f2000'],[.64,'#090f2040'],[.83,'#090f20f5'],[1,'#090f20']])
}
addEventListener('resize',paint)
