(()=>{
const dlg=document.createElement('dialog')
if(!dlg.showModal)return
dlg.id='reader'
dlg.setAttribute('aria-label','Study viewer')
dlg.innerHTML=`<style>
#reader{border:0;padding:0;margin:0;background:#19191f;color:white;width:100%;height:100%;max-width:none;max-height:none}
#reader[open]{display:flex;flex-direction:column}
#reader canvas{width:100%;height:0;flex:1;touch-action:none;cursor:grab}
#reader canvas:active{cursor:grabbing}
#reader div{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:10px;font:14px system-ui}
#reader button,#reader a{font:600 14px system-ui;border:0;background:#37373f;color:white;cursor:pointer;padding:10px 13px;border-radius:7px}
#reader button[aria-pressed=true]{background:#7553c6}
#reader button:hover,#reader a:hover{background:#584289}
#reader span{color:#ccc;padding:0 8px}
html:has(#reader[open]){overflow:hidden}
@media(max-width:700px){#reader div{padding:6px;gap:4px}#reader button,#reader a{padding:9px;font-size:13px}#reader span{display:none}}
</style><div><button>Fit</button><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button>2×</button><button>4×</button><button aria-pressed="true">Sharpen</button><span>Drag to pan · Scroll or pinch to zoom</span><a target="_blank" rel="noopener">Original ↗</a><button>Close</button></div><canvas></canvas>`
document.body.append(dlg)
const cv=dlg.querySelector('canvas'),ctx=cv.getContext('2d'),[fit,minus,plus,two,four,sharp,close]=dlg.querySelectorAll('button')
let img,enhanced,x,y,z,w,h,min,frame,enabled=true
function sharpen(){
 const copy=document.createElement('canvas'),W=copy.width=img.naturalWidth,H=copy.height=img.naturalHeight
 const c=copy.getContext('2d',{willReadFrequently:true})
 c.drawImage(img,0,0)
 const pixels=c.getImageData(0,0,W,H),data=pixels.data,raw=data.slice(),row=W*4
 for(let i=row+4;i<data.length-row-4;i+=4){
  for(let k=i;k<i+3;k++){
   const v=raw[k],avg=(raw[k-4]+raw[k+4]+raw[k-row]+raw[k+row])*.25
   data[k]=255+(v-255)*1.08+Math.max(-24,Math.min(24,(v-avg)*.64))
  }
 }
 c.putImageData(pixels,0,0)
 return copy
}
function draw(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
 if(!dlg.open)return
 const W=img.naturalWidth*z,H=img.naturalHeight*z
 x=W<=w?(w-W)/2:Math.max(w-W,Math.min(0,x))
 y=H<=h?(h-H)/2:Math.max(h-H,Math.min(0,y))
 ctx.setTransform(cv.width/w,0,0,cv.height/h,0,0)
 ctx.clearRect(0,0,w,h)
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 if(enabled&&!enhanced)enhanced=sharpen()
 ctx.drawImage(enabled?enhanced:img,x,y,W,H)
 })
}
function reset(){
 w=cv.clientWidth;h=cv.clientHeight
 const r=Math.min(2,devicePixelRatio)
 cv.width=Math.round(w*r);cv.height=Math.round(h*r)
 z=min=Math.min(w/img.naturalWidth,h/img.naturalHeight,1)
 x=y=0;draw()
}
function scale(s,a=w/2,b=h/2){
 s=Math.min(4,Math.max(min,s))
 x=a-(a-x)*s/z;y=b-(b-y)*s/z;z=s;draw()
}
fit.onclick=reset;minus.onclick=()=>scale(z/1.5);plus.onclick=()=>scale(z*1.5)
two.onclick=()=>scale(2);four.onclick=()=>scale(4)
sharp.onclick=()=>{enabled=!enabled;sharp.setAttribute('aria-pressed',enabled);draw()}
close.onclick=()=>dlg.close()
cv.onwheel=e=>{e.preventDefault();scale(z*Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)}
cv.ondblclick=e=>scale(z>=3?min:Math.min(4,Math.max(1,z*2)),e.offsetX,e.offsetY)
const points=new Map(),span=()=>{const [a,b]=points.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.offsetX,y:e.offsetY})}
cv.onpointermove=e=>{
 const p=points.get(e.pointerId);if(!p)return
 const prev=span()
 x+=(e.offsetX-p.x)/points.size;y+=(e.offsetY-p.y)/points.size
 p.x=e.offsetX;p.y=e.offsetY
 if(points.size===2&&prev){const [a,b]=points.values();scale(z*span()/prev,(a.x+b.x)/2,(a.y+b.y)/2)}else draw()
}
cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>points.delete(e.pointerId)
dlg.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')scale(z*1.5)
 if(e.key==='-')scale(z/1.5)
 if(e.key==='0')reset()
 if(e.key.startsWith('Arrow')){e.preventDefault();x+=({ArrowLeft:90,ArrowRight:-90}[e.key]||0);y+=({ArrowUp:90,ArrowDown:-90}[e.key]||0);draw()}
}
dlg.onclose=()=>{points.clear();enhanced=img=null;cv.width=cv.height=1}
window.addEventListener('resize',()=>{if(dlg.open)reset()})
for(const link of document.querySelectorAll('a.zoom')){
 const pic=link.querySelector('img')
 if(!pic)continue
 link.setAttribute('aria-label','Zoom in on '+pic.alt)
 link.setAttribute('aria-haspopup','dialog')
 link.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!pic.naturalWidth)return
 e.preventDefault();img=pic;dlg.querySelector('a').href=link.href;cv.setAttribute('aria-label',img.alt)
 dlg.showModal();reset()
 }
}
})()
