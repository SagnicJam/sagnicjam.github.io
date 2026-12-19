// Shared portfolio appearance controls
;(() => {
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  const key = 'portfolio-theme'
  const modes = ['Light', 'Dark', 'Auto']
  let mode = 'Auto'
  try { mode = localStorage.getItem(key) || mode } catch {}
  const style = document.createElement('style')
  style.textContent = `
    html[data-theme=dark],html[data-theme=dark] body{color-scheme:dark;background:#1d1d20;color:#dedee5}
    [data-theme=dark] :is(.music,.art,h1,h2,h3){color:#f1f0f6}
    [data-theme=dark] :is(.meta,.sc,footer){color:#bcbac7}
    [data-theme=dark] :is(nav,nav a,article,section,footer,.extras,.earlier,.course img){border-color:#414147}
    [data-theme=dark] nav i{background:#48484f}
    [data-theme=dark] :is(nav a:hover,nav a[aria-current],nav:not([aria-label]) a,main a:not(.cover,.video,.course,.art-row a),.art header a,.course span,small,footer a){color:#bfa8ff}
    [data-theme=dark] a:focus-visible{outline-color:#bfa8ff}
    body>nav{position:relative;padding-right:54px}
    #appearance{position:absolute;right:0;top:-9px;z-index:10;--accent:#6543ba;--panel:#fff;--hover:#f1edfc;--line:#dedde4}
    nav[aria-label] #appearance{top:calc(50% - 21px)}
    [data-theme=dark] #appearance{--accent:#c8b5ff;--panel:#26262b;--hover:#373342;--line:#45454d}
    #appearance button{display:flex;align-items:center;gap:12px;color:inherit;font:500 15px system-ui,sans-serif;border:0;background:transparent;border-radius:6px;cursor:pointer;padding:0 12px;width:100%;min-height:42px}
    #appearance>button{justify-content:center;width:42px;padding:0;border-radius:50%}
    #appearance svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
    #appearance div{position:absolute;right:0;top:calc(100% + 4px);padding:5px;width:170px;border:1px solid var(--line);background:var(--panel);border-radius:10px;box-shadow:0 8px 26px #0002}
    #appearance button:is(:hover,:focus-visible,[aria-expanded=true],[aria-pressed=true]){background:var(--hover);color:var(--accent)}
    #appearance button:focus-visible{outline:2px solid var(--accent)}
    #appearance button[aria-pressed=true]::after{content:'✓';margin-left:auto}
    @media(max-width:880px){nav[aria-label] #appearance{top:0}body>nav[aria-label]{padding-right:46px}}
    @media(max-width:400px){body>nav:not([aria-label]){gap:4px;font-size:13px;padding-right:42px}}
  `
  document.head.append(style)
  const picker = document.createElement('div')
  picker.id = 'appearance'
  const paths = {
    Light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    Dark:'<path fill="currentColor" d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
    Auto:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M12 18v3m-4 0h8"/>'
  }
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">'+paths[name]+'</svg>'
  picker.innerHTML = '<button type="button" aria-expanded="false" aria-controls="themes"></button><div id="themes" role="group" aria-label="Choose theme" hidden></div>'
  const [toggle, panel] = picker.children
  const choices = modes.map(name => {
    const button = document.createElement('button')
    button.type = 'button'
    button.innerHTML = icon(name)+name
    button.onclick = () => {
      mode = name
      try { localStorage.setItem(key, mode) } catch {}
      render()
      closePanel()
      toggle.focus()
    }
    panel.append(button)
    return button
  })
  function render(){
    if (!modes.includes(mode)) mode = 'Auto'
    const dark = mode === 'Dark' || (mode === 'Auto' && system.matches)
    root.dataset.theme = dark ? 'dark' : 'light'
    toggle.innerHTML = icon(dark ? 'Dark' : 'Light')
    toggle.title = 'Theme: '+mode
    toggle.setAttribute('aria-label', toggle.title)
    choices.forEach((item,i) => item.setAttribute('aria-pressed', modes[i] === mode))
  }
  function closePanel(){panel.hidden = true; toggle.setAttribute('aria-expanded','false')}
  toggle.onclick = () => {
    if (!panel.hidden) return closePanel()
    panel.hidden = false
    toggle.setAttribute('aria-expanded','true')
    choices[modes.indexOf(mode)].focus()
  }
  picker.onkeydown = e => {
    if (e.key === 'Escape') {closePanel(); toggle.focus()}
    if (['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault()
      if (panel.hidden) return toggle.click()
      choices[(choices.indexOf(e.target)+(e.key === 'ArrowDown'?1:2))%3].focus()
    }
  }
  for(const type of ['pointerdown','focusin']) document.addEventListener(type,e=>{if(!picker.contains(e.target))closePanel()})
  system.addEventListener('change',render)
  window.addEventListener('storage',e=>{if(e.key===key || e.key===null){mode=e.newValue;render()}})
  render()
  const mount = () => document.querySelector('body>nav')?.append(picker)
  if(document.body) mount()
  else document.addEventListener('DOMContentLoaded',mount)
})()

;if (!document.currentScript?.hasAttribute("data-theme-only")) {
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

}
