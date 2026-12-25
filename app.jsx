import React,{useRef,useEffect,useLayoutEffect,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import * as THREE from 'three'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {RoundedBox,ContactShadows,Environment,Lightformer} from '@react-three/drei'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import gsap from 'gsap'
import {create} from 'zustand'

const THEMES={'ป่าสน':['#1d4a37','#12301f','#a3182f','#f0d79a'],'แครนเบอร์รี':['#8e1b2e','#5c0f1d','#1d4a37','#ffe6b0'],'หิมะ':['#f4efe4','#ddd3c1','#a3182f','#6b4e16'],'คืนอีฟ':['#1b2440','#10162b','#c9a14e','#f6e7bd']}
const CASES={'ทองแชมเปญ':'#c9a860','เขียวสน':'#17452f','แดงคริสต์มาส':'#7d1626','เงินหิมะ':'#cfd3da'}
const PARTS={alpha:['ปุ่มตัวอักษร','#1d4a37'],mod:['ปุ่มฟังก์ชัน','#12301f'],accent:['Esc และ Enter','#a3182f'],legend:['ตัวหนังสือ','#f0d79a'],stem:['ก้านสวิตช์','#b3202f'],top:['ตัวเรือนบน','#cfd6e4'],spring:['สปริง','#e6e9ef'],bottom:['ตัวเรือนล่าง','#20222a'],plate:['เพลต','#c7a461'],foam:['โฟม','#56506e'],pcb:['แผงวงจร','#12483b'],pads:['จุดบัดกรี','#e3bd68'],case:['เคส','#c9a860']}
const SCENE={desk:['แผ่นรองโต๊ะ','#4a101b'],floor:['พื้นหลัง','#1d4434'],leaf:['ใบสนชั้นใน','#1c5a3c'],leaf2:['ใบสนชั้นนอก','#2a7350'],trunk:['ลำต้น','#6b4327'],pot:['กระถาง','#8e1b2e'],star:['ดาวยอดไม้','#ffd877'],ball:['ลูกบอลสีที่ 1','#b3172c'],ball2:['ลูกบอลสีที่ 2','#e2bc6a'],gift:['ของขวัญใหญ่','#8e1b2e'],gift2:['ของขวัญเล็ก','#efe8da'],ribbon:['ริบบิ้น','#e2bc6a'],snow:['หิมะ','#ffffff'],sun:['แสงอาทิตย์','#ffdca0']}
Object.assign(PARTS,SCENE)
const Mat=({k,as:T='meshPhysicalMaterial',glow,...p})=>{const c=useS(s=>s.col[k]);return <T color={c} {...(glow&&{emissive:c})} {...p}/>}
const C0=Object.fromEntries(Object.entries(PARTS).map(([k,v])=>[k,v[1]]))
const FONT='-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Thonburi",Inter,"IBM Plex Sans Thai",system-ui,sans-serif'
const paint=o=>set(s=>({col:{...s.col,...o}}))
const LAYERS=['คีย์แคป','สวิตช์','เพลต','โฟมซับเสียง','แผงวงจร','เคสล่าง']
const useS=create(()=>({explode:0,sel:null,col:C0,custom:false,size:'75%',sound:true,tone:'thock',hover:null}))
const set=useS.setState

// ผังปุ่ม 104 คีย์: code:label:กว้าง:สูง , _n = เว้นช่อง
const Z=[-2.6,-1.35,-.35,.65,1.65,2.65]
const rows=[
'Escape:Esc _1 F1:F1 F2:F2 F3:F3 F4:F4 _.5 F5:F5 F6:F6 F7:F7 F8:F8 _.5 F9:F9 F10:F10 F11:F11 F12:F12 _.25 PrintScreen:PrtSc ScrollLock:ScrLk Pause:Pause',
'Backquote:` Digit1:1 Digit2:2 Digit3:3 Digit4:4 Digit5:5 Digit6:6 Digit7:7 Digit8:8 Digit9:9 Digit0:0 Minus:- Equal:= Backspace:⌫:2 _.25 Insert:Ins Home:Home PageUp:PgUp _.25 NumLock:Num NumpadDivide:/ NumpadMultiply:* NumpadSubtract:-',
'Tab:Tab:1.5 KeyQ:Q KeyW:W KeyE:E KeyR:R KeyT:T KeyY:Y KeyU:U KeyI:I KeyO:O KeyP:P BracketLeft:[ BracketRight:] Backslash:\\:1.5 _.25 Delete:Del End:End PageDown:PgDn _.25 Numpad7:7 Numpad8:8 Numpad9:9 NumpadAdd:+:1:2',
'CapsLock:Caps:1.75 KeyA:A KeyS:S KeyD:D KeyF:F KeyG:G KeyH:H KeyJ:J KeyK:K KeyL:L Semicolon:; Quote:\' Enter:Enter:2.25 _3.5 Numpad4:4 Numpad5:5 Numpad6:6',
'ShiftLeft:Shift:2.25 KeyZ:Z KeyX:X KeyC:C KeyV:V KeyB:B KeyN:N KeyM:M Comma:, Period:. Slash:/ ShiftRight:Shift:2.75 _1.25 ArrowUp:↑ _1.25 Numpad1:1 Numpad2:2 Numpad3:3 NumpadEnter:Ent:1:2',
'ControlLeft:Ctrl:1.25 MetaLeft:Win:1.25 AltLeft:Alt:1.25 Space::6.25 AltRight:Alt:1.25 MetaRight:Fn:1.25 ContextMenu:Menu:1.25 ControlRight:Ctrl:1.25 _.25 ArrowLeft:← ArrowDown:↓ ArrowRight:→ _.25 Numpad0:0:2 NumpadDecimal:.']
const BOTTOM=rows[5].split(' _')[0]
const R100=rows.map(r=>r)
const R80=rows.map((r,i)=>i?r.split(i===5?' _.25 Numpad':i===4?' _1.25 Numpad':i===3?' _3.5':' _.25 Num')[0]:r)
const main=i=>rows[i].split(' _')[0]
const low=[main(4).replace('ShiftRight:Shift:2.75','ShiftRight:Shift:1.75')+' ArrowUp:↑ End:End',
  'ControlLeft:Ctrl:1.25 MetaLeft:Win:1.25 AltLeft:Alt:1.25 Space::6.25 AltRight:Alt MetaRight:Fn ControlRight:Ctrl ArrowLeft:← ArrowDown:↓ ArrowRight:→']
const mid=[main(2)+' PageUp:PgUp',main(3)+' PageDown:PgDn',...low]
const R75=['Escape:Esc F1:F1 F2:F2 F3:F3 F4:F4 F5:F5 F6:F6 F7:F7 F8:F8 F9:F9 F10:F10 F11:F11 F12:F12 PrintScreen:PrtSc Pause:Pause Delete:Del',main(1)+' Home:Home',...mid]
const R65=[main(1).replace('Backquote:`','Escape:Esc')+' Delete:Del',...mid]
function make(rs,W,z){
  const keys=[]
  rs.forEach((r,row)=>{let x=-W/2;r.split(' ').forEach(t=>{if(t[0]==='_'){x+=+t.slice(1);return}const [code,label,w='1',h='1']=t.split(':');keys.push({code,label,w:+w,h:+h,x:x+w/2,z:z[row]+(h-1)/2,i:keys.length,press:{v:0}});x+=+w})})
  return {keys,W,D:z[z.length-1]-z[0]+1,byCode:Object.fromEntries(keys.map(k=>[k.code,k])),sizes:[...new Set(keys.map(k=>k.w+'x'+k.h))]}
}
const LAYOUTS={'100%':make(R100,22.5,Z),'80%':make(R80,18.25,Z),'75%':make(R75,16,[-2.5,-1.5,-.5,.5,1.5,2.5]),'65%':make(R65,16,[-2,-1,0,1,2])}
let L=LAYOUTS['75%'],KEYS=L.keys
const resize=n=>{KEYS.forEach(up);L=LAYOUTS[n];KEYS=L.keys;set({size:n,hover:null})}
const ex={v:0},split=Array.from({length:104}).map(()=>({v:0}))

let ac
function sfx(up){
  const s=useS.getState();if(!s.sound)return
  ac||=new AudioContext();ac.resume()
  const t=ac.currentTime,deep=s.tone==='thock',n=ac.sampleRate*.06,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(n*(deep?.18:.08)))
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
  src.buffer=b;f.type=deep?'lowpass':'bandpass';f.frequency.value=(deep?700:3200)*(up?1.4:1);g.gain.value=up?.2:.7
  src.connect(f).connect(g).connect(ac.destination);src.start()
  if(!up){const o=ac.createOscillator(),og=ac.createGain();o.type=deep?'sine':'triangle';o.frequency.setValueAtTime(deep?170:1500,t);o.frequency.exponentialRampToValueAtTime(deep?70:700,t+.06);og.gain.setValueAtTime(deep?.5:.12,t);og.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(og).connect(ac.destination);o.start();o.stop(t+.1)}
}
const down=k=>{gsap.to(k.press,{v:1,duration:.06,overwrite:true});sfx()}
const up=k=>{if(!k.press.v&&!gsap.isTweening(k.press))return;gsap.to(k.press,{v:0,duration:.45,ease:'elastic.out(1,.35)',overwrite:true});sfx(true)}

const GAP=[5,3.7,2.6,1.7,.85,0],BASE=[1.05,.55,.45,.25,.08,-.28]
const y=i=>BASE[i]+GAP[i]*ex.v

function Layer({i,children}){
  const g=useRef(),o=useRef({v:1})
  const sel=useS(s=>s.sel)
  useEffect(()=>{gsap.to(o.current,{v:sel===null||sel===i?1:.1,duration:.4})},[sel])
  useFrame(()=>{g.current.position.y=y(i);g.current.traverse(m=>{if(m.material){m.material.transparent=true;m.material.opacity=o.current.v;if(!m.material.map)m.material.depthWrite=o.current.v>.9;if(!m.material.map){m.castShadow=o.current.v>.5;m.receiveShadow=true}}})})
  return <group ref={g} onClick={e=>{if(sel!==null&&sel!==i)return;e.stopPropagation();if(e.delta<8)set(s=>({sel:s.sel===i?null:i}))}}>{children}</group>
}

const dummy=new THREE.Object3D()
function Inst({items,geo,place,children,...p}){
  const ref=useRef()
  const update=()=>{const m=ref.current;items.forEach((k,n)=>{dummy.position.set(k.x,0,k.z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);place?.(dummy,k);dummy.updateMatrix();m.setMatrixAt(n,dummy.matrix)});m.instanceMatrix.needsUpdate=true;m.boundingSphere=null}
  useLayoutEffect(update,[]);useFrame(update)
  return <instancedMesh ref={ref} args={[geo,undefined,items.length]} frustumCulled={false} {...p}>{children}</instancedMesh>
}

const lift=(d,k)=>{d.position.y=split[k.i].v*1.5-k.press.v*.22}

function Legends({color}){
  const {geo,tex}=useMemo(()=>{
    const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d')
    x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle'
    const cells=new Float32Array(KEYS.length*2)
    KEYS.forEach((k,n)=>{const cx=n%11,cy=n/11|0,u=2048/11;x.font=`600 ${k.label.length>1?52:100}px ${FONT}`;x.fillText(k.label,(cx+.5)*u,(cy+.5)*u);cells.set([cx,10-cy],n*2)})
    const geo=new THREE.PlaneGeometry(.7,.7).rotateX(-Math.PI/2);geo.setAttribute('cell',new THREE.InstancedBufferAttribute(cells,2))
    const tex=new THREE.CanvasTexture(c);tex.anisotropy=8
    return {geo,tex}
  },[])
  return <Inst items={KEYS} geo={geo} raycast={()=>null} place={(d,k)=>{lift(d,k);d.position.y+=.305}}>
    <meshBasicMaterial map={tex} color={color} depthWrite={false} onBeforeCompile={s=>{s.vertexShader='attribute vec2 cell;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(uv+cell)/11.0;')}}/>
  </Inst>
}

function Caps(){
  const col=useS(s=>s.col),t=useMemo(()=>[col.alpha,col.mod,col.accent,col.legend],[col.alpha,col.mod,col.accent,col.legend])
  const groups=useMemo(()=>L.sizes.map(id=>{const [w,h]=id.split('x');return {items:KEYS.filter(k=>k.w+'x'+k.h===id),geo:new RoundedBoxGeometry(w-.1,.6,h-.1,4,.14)}}),[])
  useEffect(()=>{const end=()=>KEYS.forEach(k=>k.ptr&&(k.ptr=false,up(k)));addEventListener('pointerup',end);addEventListener('pointercancel',end);return()=>{removeEventListener('pointerup',end);removeEventListener('pointercancel',end)}},[])
  return <>{groups.map((g,n)=><Group key={n} {...g} t={t}/>)}<Legends color={t[3]}/></>
}
function Group({items,geo,t}){
  const ref=useRef()
  useLayoutEffect(()=>{const m=ref.current.children[0],c=new THREE.Color();items.forEach((k,n)=>m.setColorAt(n,c.set(k.code==='Escape'||k.code.endsWith('Enter')?t[2]:k.label.length===1?t[0]:t[1])));m.instanceColor.needsUpdate=true},[t])
  return <group ref={ref}><Inst items={items} geo={geo} place={lift} onPointerDown={e=>{if(useS.getState().sel>0)return;e.stopPropagation();const k=items[e.instanceId];k.ptr=true;down(k)}}>
    <meshPhysicalMaterial roughness={.28} clearcoat={1} clearcoatRoughness={.15}/></Inst></group>
}

const helix=new THREE.CatmullRomCurve3(Array.from({length:61},(_,i)=>new THREE.Vector3(Math.cos(i/10*Math.PI*2)*.13,i/60*.36-.18,Math.sin(i/10*Math.PI*2)*.13)))
function Switches(){
  const G=useMemo(()=>({bot:new RoundedBoxGeometry(.68,.26,.68,2,.05),spring:new THREE.TubeGeometry(helix,90,.022,5),top:new RoundedBoxGeometry(.62,.22,.62,2,.07),stem:new RoundedBoxGeometry(.3,.32,.12,1,.02)}),[])
  const at=(base,k)=>d=>{}
  const part=(base,mul,press=0)=>(d,k)=>{d.position.y=base+split[k.i].v*mul-k.press.v*press}
  const pick=e=>{const l=useS.getState().sel;if(l!==null&&l!==1)return;e.stopPropagation();set({hover:e.instanceId})}
  const over={onPointerMove:pick,onPointerDown:pick,onPointerOut:e=>e.pointerType==='mouse'&&set({hover:null})}
  const hover=useS(s=>s.hover),col=useS(s=>s.col)
  useEffect(()=>{split.forEach((s,i)=>gsap.to(s,{v:i===hover?1:0,duration:.6,ease:'back.out(2.2)',overwrite:true}))},[hover])
  return <>
    <Inst items={KEYS} geo={G.bot} place={part(0,0)} {...over}><meshPhysicalMaterial color={col.bottom} roughness={.35} clearcoat={1}/></Inst>
    <Inst items={KEYS} geo={G.spring} place={part(.1,.45)} {...over}><meshStandardMaterial color={col.spring} metalness={1} roughness={.25}/></Inst>
    <Inst items={KEYS} geo={G.top} place={part(.2,.85)} {...over}><meshPhysicalMaterial color={col.top} roughness={.15} clearcoat={1}/></Inst>
    <Inst items={KEYS} geo={G.stem} place={part(.36,1.15,.18)} {...over}><meshStandardMaterial color={col.stem} roughness={.3}/></Inst>
    <Inst items={KEYS} geo={G.stem} place={(d,k)=>{part(.36,1.15,.18)(d,k);d.rotation.y=Math.PI/2}} {...over}><meshStandardMaterial color={col.stem} roughness={.3}/></Inst>
  </>
}

function Slab({h,color,hole,metal=0,rough=.5,hy}){
  const geo=useMemo(()=>new THREE.BoxGeometry(hole?.[0]||.1,.02,hole?.[0]||.1),[])
  return <><RoundedBox args={[L.W+.3,h,L.D+.35]} radius={Math.min(h/2.2,.08)}><meshStandardMaterial color={color} metalness={metal} roughness={rough}/></RoundedBox>
    {hole&&<Inst items={KEYS} geo={geo} place={d=>{d.position.y=hy??h/2+.005}}><meshStandardMaterial color={hole[1]} metalness={.7} roughness={.3}/></Inst>}</>
}

function Case(){
  const c=useS(s=>s.col.case),w=L.W+1.1,x=w/2-.15,z=L.D/2+.45
  const M=<meshPhysicalMaterial color={c} metalness={.65} roughness={.28} clearcoat={1}/>
  return <><RoundedBox args={[w,.4,z*2+.3]} radius={.18}>{M}</RoundedBox>
    {[[0,-z,w,.3],[0,z,w,.3],[-x,0,.3,z*2-.2],[x,0,.3,z*2-.2]].map(([px,pz,sw,sd],i)=><RoundedBox key={i} args={[sw,.8,sd]} radius={.12} position={[px,.45,pz]}>{M}</RoundedBox>)}</>
}

function Rig(){
  const {camera,size}=useThree(),f=useRef(1)
  useFrame(()=>{f.current+=((L.W+1)/17-f.current)*.1;const a=size.width/size.height,dist=Math.max(28.5,43/a)*f.current*(1+ex.v*.3),mid=ex.v*2.8;camera.position.set(dist*.36,mid+dist*.6,dist*.72);camera.lookAt(0,mid+.3,-.2)})
  return null
}

const GOLD=<meshStandardMaterial color="#e2bc6a" metalness={1} roughness={.22}/>
const wind={x:0,z:0},TREE=[-7.5,-.5,-5.5],still=matchMedia('(prefers-reduced-motion: reduce)').matches
const sin=Math.sin,PI=Math.PI
// [ชื่อ, t=เวลา p=ความคืบหน้า 0..1 → [แรง, มุมเบี่ยง]]
const WINDS=[
['ลมนิ่ง',()=>[.04,0]],
['ลมเอื่อย',t=>[.25+.08*sin(t),0]],
['ลมโชย',t=>[.5+.2*sin(t*2),sin(t*.7)*.4]],
['ลมกระโชก',(t,p)=>[1.8*sin(p*PI)**8,0]],
['ลมแรง',t=>[1.1+.2*sin(t*7),0]],
['ลมเป็นระลอก',t=>[1.2*Math.max(0,sin(t*2.6)),0]],
['ลมหมุน',(t,p)=>[.9,p*PI*4]],
['ลมสวนทาง',(t,p)=>[1,p<.5?0:PI]],
['ลมปั่นป่วน',t=>[.8+.5*sin(t*11)*sin(t*3.7),sin(t*5.3)*1.3]],
['พายุหิมะ',t=>[1.7+.5*sin(t*9),sin(t*1.9)*.5]]]
function Wind(){
  const s=useRef({i:0,start:0,len:2,dir:0})
  useFrame(({clock},dt)=>{
    const t=clock.elapsedTime,w=s.current
    if(t-w.start>w.len){w.i=(w.i+1+Math.floor(Math.random()*9))%10;w.start=t;w.len=3+Math.random()*5;w.dir=Math.random()*PI*2}
    const [f,o]=still?[0,0]:WINDS[w.i][1](t,(t-w.start)/w.len),k=Math.min(1,dt*3)
    wind.x+=(Math.cos(w.dir+o)*f-wind.x)*k;wind.z+=(sin(w.dir+o)*f-wind.z)*k
  });return null
}
// แต่ละท่อน: [จุดหมุน, ความสูงลำต้น, รัศมีพุ่ม, สูงพุ่ม, ตำแหน่งพุ่ม, ค่าความแข็งสปริง]
const SEG=[[0,2.5,1.7,1.8,3.1,60],[2.5,1.1,1.4,1.7,1.6,40],[1.1,1.2,1,1.6,1.45,26]]
function Tree(){
  const refs=useRef([]),st=useRef(SEG.map(()=>({x:0,z:0,vx:0,vz:0}))),v=useMemo(()=>new THREE.Vector3(),[]),last=useRef(new THREE.Vector2())
  useFrame(({camera,pointer,size,clock},delta)=>{
    const dt=Math.max(Math.min(delta,1/30),.001),t=clock.elapsedTime
    v.set(TREE[0],3.4,TREE[2]).project(camera)
    const dx=(v.x-pointer.x)*size.width/size.height,d=Math.hypot(dx,v.y-pointer.y),near=Math.max(0,1-d/.5),speed=Math.min(pointer.distanceTo(last.current)/dt,4)
    last.current.copy(pointer)
    const fx=wind.x*3.6+near*(Math.sign(dx)*3+Math.sin(t*13)*2+speed*Math.sign(dx)*2),fz=wind.z*3.6+near*Math.cos(t*11)*1.5
    st.current.forEach((s,i)=>{const k=SEG[i][5]
      s.vx+=(fx*(1+i*.3)-k*s.x-2.2*s.vx)*dt;s.vz+=(fz-k*s.z-2.2*s.vz)*dt;s.x+=s.vx*dt;s.z+=s.vz*dt
      refs.current[i].rotation.set(s.z,0,-s.x)})
  })
  const seg=i=>{if(i>=SEG.length)return null;const [py,th,r,h,cy]=SEG[i]
    return <group position-y={py} ref={e=>refs.current[i]=e}>
      <mesh position-y={th/2} castShadow receiveShadow><cylinderGeometry args={[.34-i*.09,.44-i*.09,th+.1,16]}/><Mat k="trunk" roughness={.95}/></mesh>
      {[0,1].map(n=><mesh key={n} position-y={cy+n*.28} rotation-y={n*.3} scale={1-n*.18} castShadow receiveShadow><coneGeometry args={[r,h,18]}/><Mat k={n?'leaf2':'leaf'} as="meshStandardMaterial" roughness={.75} flatShading/></mesh>)}
      {Array.from({length:7},(_,n)=>{const q=n/7*Math.PI*2+i;return <mesh key={n} position={[Math.cos(q)*r*.88,cy-h*.38,Math.sin(q)*r*.88]} castShadow><sphereGeometry args={[.15,20,20]}/>{n%2?<Mat k="ball2" metalness={1} roughness={.22}/>:<Mat k="ball" clearcoat={1} roughness={.12}/>}</mesh>})}
      {i===SEG.length-1&&<mesh position-y={cy+h*.5+.55} castShadow><octahedronGeometry args={[.36]}/><Mat k="star" glow emissiveIntensity={.7} metalness={.8} roughness={.2}/></mesh>}
      {seg(i+1)}
    </group>}
  return <group position={TREE}>
    <mesh position-y={.3} castShadow receiveShadow><cylinderGeometry args={[.85,.65,.7,32]}/><Mat k="pot" clearcoat={1} roughness={.3}/></mesh>
    {seg(0)}
  </group>
}

function Decor(){
  return <>
    <Tree/>
    {[[6,-5.3,1.5,'gift'],[7.8,-4.8,1,'gift2']].map(([x,z,s,c])=><group key={c} position={[x,s/2-.5,z]} rotation-y={.4}>
      <RoundedBox args={[s,s,s]} radius={.08} castShadow receiveShadow><Mat k={c} clearcoat={1} roughness={.25}/></RoundedBox>
      <mesh><boxGeometry args={[s*.16,s+.04,s+.04]}/><Mat k="ribbon" metalness={1} roughness={.22}/></mesh><mesh><boxGeometry args={[s+.04,s+.04,s*.16]}/><Mat k="ribbon" metalness={1} roughness={.22}/></mesh></group>)}
  </>
}
const FLAKES=Array.from({length:220},()=>({x:(Math.random()-.5)*40,y:Math.random()*14,z:(Math.random()-.5)*22,s:.4+Math.random()}))
function Snow(){
  const ref=useRef()
  useFrame(({clock},dt)=>{const t=still?0:clock.elapsedTime,d=Math.min(dt,.05)*4;FLAKES.forEach((f,i)=>{f.x=((f.x+wind.x*d*f.s+20)%40+40)%40-20;f.z=((f.z+wind.z*d*f.s+11)%22+22)%22-11;dummy.position.set(f.x,((f.y-t*.55*f.s)%14+14)%14,f.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(f.s);dummy.updateMatrix();ref.current.setMatrixAt(i,dummy.matrix)});ref.current.instanceMatrix.needsUpdate=true})
  return <instancedMesh ref={ref} args={[undefined,undefined,FLAKES.length]} raycast={()=>null} frustumCulled={false}><sphereGeometry args={[.045,8,8]}/><Mat k="snow" as="meshBasicMaterial" transparent opacity={.8}/></instancedMesh>
}

function Scene(){
  const col=useS(s=>s.col),kb=useS(s=>s.size)
  return <Canvas shadows="soft" camera={{fov:36}} dpr={[1,2]} onPointerMissed={()=>set({sel:null,hover:null})}>
    <Rig/><hemisphereLight args={['#bcd0ff','#3a2218',.55]}/><directionalLight position={[-13,15,-5]} color={col.sun} intensity={3} castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0004} shadow-normalBias={.03} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={50}/><Wind/>
    <Environment resolution={128}><Lightformer position={[0,6,-6]} scale={[14,3,1]} intensity={3}/><Lightformer position={[-8,3,3]} scale={[4,6,1]} intensity={1.5} color="#cdd8ff"/><Lightformer position={[8,4,4]} scale={[4,4,1]} intensity={1.5} color="#ffe2b8"/></Environment>
    <group key={kb}><Layer i={0}><Caps/></Layer><Layer i={1}><Switches/></Layer>
    <Layer i={2}><Slab h={.1} color={col.plate} metal={.9} rough={.25} hole={[.72,'#171a22']}/></Layer>
    <Layer i={3}><Slab h={.22} color={col.foam} rough={1} hole={[.66,'#25222f']}/></Layer>
    <Layer i={4}><Slab h={.1} color={col.pcb} rough={.4} hole={[.24,col.pads]}/></Layer>
    <Layer i={5}><Case/></Layer></group>
    <mesh rotation-x={-Math.PI/2} position-y={-.56} receiveShadow><planeGeometry args={[200,200]}/><meshStandardMaterial color={col.floor} roughness={.85}/></mesh>
    <RoundedBox receiveShadow args={[30,.06,13]} radius={.03} position={[0,-.53,0]}><meshStandardMaterial color={col.desk} roughness={.9}/></RoundedBox>
    <Decor/><Snow/>
  </Canvas>
}

function UI(){
  const s=useS()
  const slide=v=>{set({explode:v});gsap.to(ex,{v:v/100,duration:.9,ease:'back.out(1.6)',overwrite:true})}
  useEffect(()=>{
    const kd=e=>{const k=L.byCode[e.code];if(!k||e.target.tagName==='INPUT')return;e.preventDefault();if(!e.repeat)down(k)}
    const ku=e=>{const k=L.byCode[e.code];k&&up(k)}
    const blur=()=>KEYS.forEach(up)
    addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',blur)
    return()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',blur)}
  },[])
  const B=({on,children,...p})=><button className={on?'on':''} {...p}>{children}</button>
  return <>
    <header><h1>คีย์บอร์ดคัสตอม</h1><p>เลื่อนเพื่อแยกชั้น แตะชั้นเพื่อดูเฉพาะชิ้น ชี้หรือแตะสวิตช์เพื่อผ่าดูข้างใน</p></header>
    <div className="sound"><B on={s.sound} onClick={()=>set({sound:!s.sound})}>{s.sound?'🔊 เปิดเสียง':'🔇 ปิดเสียง'}</B>{['thock','clack'].map(t=><B key={t} on={s.tone===t} onClick={()=>{set({tone:t});sfx()}}>{t}</B>)}</div>
    <div className="side">{!s.custom&&<><details className="panel" open={innerWidth>800}><summary>ปรับแต่ง</summary>
      <b>สีคีย์แคป</b><div className="row">{Object.entries(THEMES).map(([n,c])=><B key={n} on={s.col.alpha===c[0]} onClick={()=>paint({alpha:c[0],mod:c[1],accent:c[2],legend:c[3]})}><i style={{background:c[0],borderColor:c[2]}}/>{n}</B>)}</div>
      <b>สีเคส</b><div className="row">{Object.entries(CASES).map(([n,c])=><B key={n} on={s.col.case===c} onClick={()=>paint({case:c})}><i style={{background:c}}/>{n}</B>)}</div>
    </details><button className="open" onClick={()=>set({custom:true})}>🎨 กำหนดเอง</button></>}
    {s.custom&&<div className="panel custom"><div className="row"><B onClick={()=>set({custom:false})}>ปิด</B><B onClick={()=>paint(C0)}>คืนสีเริ่มต้น</B></div>
      {[['คีย์บอร์ด',Object.keys(PARTS).filter(k=>!SCENE[k])],['ฉากและของตกแต่ง',Object.keys(SCENE)]].map(([h,ks])=><React.Fragment key={h}><b>{h}</b><div className="grid">{ks.map(k=><label key={k}><input type="color" value={s.col[k]} onChange={e=>paint({[k]:e.target.value})}/>{PARTS[k][0]}</label>)}</div></React.Fragment>)}
    </div>}</div>
    <footer>
      <div className="row chips sizes"><span>ขนาดคีย์บอร์ด</span>{Object.keys(LAYOUTS).map(n=><B key={n} on={s.size===n} onClick={()=>resize(n)}>{n}</B>)}</div>
      <div className="row chips">{LAYERS.map((n,i)=><B key={n} on={s.sel===i} onClick={()=>set({sel:s.sel===i?null:i})}>{n}</B>)}</div>
      <label><span>แยกชิ้นส่วน</span><input type="range" min="0" max="100" value={s.explode} onChange={e=>slide(+e.target.value)}/><output>{s.explode}%</output></label>
    </footer>
  </>
}
Promise.race([document.fonts.load('600 40px Inter'),new Promise(r=>setTimeout(r,1500))]).finally(()=>createRoot(document.getElementById('root')).render(<><Scene/><UI/></>))
