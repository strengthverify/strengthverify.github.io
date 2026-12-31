'use client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import React,{useRef,useState,memo} from 'react'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {modelScale} from './modelScale.mjs'
import {attempt} from './attempt'
import {Anatomy,type Motion} from './Anatomy'
import * as T from 'three'
const silver='#eff5ff',dark='#172631',cyan='#26f6de'
function Box({s,p,c=silver,r=.09}:{s:number[],p:number[],c?:string,r?:number}){
 return <mesh position={p as any}><primitive object={new RoundedBoxGeometry(...s,3,r)} attach="geometry"/><meshStandardMaterial color={c} metalness={c===dark?.26:.63} roughness={.32} emissive={c===cyan?cyan:'#000'} emissiveIntensity={.5}/></mesh>
}
function Joint({l,tint=silver}:{l:number,tint?:string}){
return <><Box s={[.38,l+.05,.42]} p={[0,l/2,0]} c={dark} r={.17}/><Box s={[.36,l-.105,.16]} p={[0,l/2,.21]} c={tint}/>
<Box s={[.085,l*.49,.025]} p={[0,l/2,.294]} c={cyan}/>
{[-1,1].map(d=><group key={d} position={[d*.194,0,.07]} rotation={[0,0,Math.PI/2]}>{[.19,.137,.08,.037].map((r,i)=><mesh key={i}><cylinderGeometry args={[r,r,.07+i*.016,16]}/><meshStandardMaterial color={[dark,silver,dark,cyan][i]} metalness={.55}/></mesh>)}</group>)}</>
}
function Rig({hero,explode,rot,zoom,selected,angle,auto,progress,onPick,mode}:any){
const color=[cyan,'#7ebaff','#ffbf5b','#ff8972'][mode]
const tint=(i:number)=>onPick&&(selected===i||selected===6)?color:silver
const pick=(i:number)=>(e:any)=>{if(onPick&&e.delta<6){e.stopPropagation();onPick(i)}}
let rig=useRef<T.Group>(null!),hand=useRef<T.Group>(null!),fingers=useRef<T.Group[]>([]),shell=useRef<T.Group>(null!),base=useRef<T.Group>(null!)
useFrame(({clock,viewport},dt)=>{
 const t=clock.elapsedTime,move=!matchMedia('(prefers-reduced-motion: reduce)').matches,scroll=hero&&move?Math.min(1,window.scrollY/innerHeight):0
 const ease=move?1-Math.exp(-11*Math.min(dt,.1)):1
 const yaw=rot+(hero?-.44+scroll*1.6:-.24)+(auto&&move?.13*Math.sin(t*.64):0)
 rig.current.rotation.set(.13,T.MathUtils.lerp(rig.current.rotation.y,yaw,ease),hero?.62:onPick?0:.18)
 const size=Math.min(viewport.width/6.55,viewport.height/7.15)*zoom
 rig.current.scale.setScalar(T.MathUtils.lerp(rig.current.scale.x,size,ease))
 let bend=auto?move?.24+.23*Math.sin(t*1.1):.16:angle*(progress?.current??1)
 hand.current.rotation.x=T.MathUtils.lerp(hand.current.rotation.x,selected===5?-bend:0,.12)
 fingers.current.forEach((g,i)=>{g.rotation.x=T.MathUtils.lerp(g.rotation.x,-(selected===6||selected===-1||selected===Math.floor(i/3)?bend*(selected===6?[.73,1,1.04,.98,.8][Math.floor(i/3)]:1):.04)*(onPick?[1,.8,.48]:[.8,1,.62])[i%3],ease)})
 shell.current.position.z=T.MathUtils.lerp(shell.current.position.z,explode?1.38:0,ease)
 base.current.position.y=T.MathUtils.lerp(base.current.position.y,explode?-1:0,ease)
})
return <group ref={rig}><group position={[.23,-1.28,0]}><group ref={hand}>
<Box s={[2.04,2.1,.69]} p={[0,1,0]} c={dark} r={.32}/>
<group ref={shell} onClick={pick(6)}><Box s={[1.84,1.58,.22]} p={[0,1,.37]} r={.22}/>
<Box s={[1.16,1.22,.13]} p={[0,1,.51]} c={dark}/>{[0,1,2,3,4].map(i=><Box key={i} s={[.073,[.24,.5,.75,.43,.22][i],.04]} p={[(i-2)*.15,1,.59]} c={cyan}/>)}
{[-1,1].flatMap(x=>[-1,1].map(y=><mesh key={x+','+y} position={[x*.73,1+y*.58,.49]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.067,.067,.04,6]}/><meshStandardMaterial color={dark}/></mesh>))}</group>
{[.84,1,1.09,1,.81].map((scale,i)=><group key={i} onClick={pick(i)} position={i?[(i-2.5)*.51,i===4?1.85:2,0]:[-.88,.62,-.06]} rotation={[0,i?0:-.7,[.81,.12,.028,-.08,-.21][i]]} scale={[i===0?1.17:1,scale,1]}>
<group ref={v=>{fingers.current[i*3]=v!}}><Joint tint={tint(i)} l={1}/><group position={[0,1,0]} ref={v=>{fingers.current[i*3+1]=v!}}><Joint tint={tint(i)} l={.73}/><group position={[0,.73,0]} ref={v=>{fingers.current[i*3+2]=v!}}><Joint tint={tint(i)} l={.6}/></group></group></group></group>)}</group>
<group ref={base} onClick={pick(5)}><Box s={[1.8,1.7,1.03]} p={[0,-.7,0]} c={dark} r={.36}/>
{[0,1].map(i=><Box key={i} s={[1.99,.48,1.19]} p={[0,-.3-i*.88,0]} c={selected===5?color:silver} r={.16}/>)}
<Box s={[1.81,.09,1.08]} p={[0,-.75,0]} c={cyan}/>
{[.55,.43,.34,.29].map((r,i)=><mesh key={i} position={[0,-.72,.59+i*.065]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[r,r,.14,60]}/><meshStandardMaterial color={[silver,dark,cyan,dark][i]}/></mesh>)}</group></group></group>
}
const skin='#d49f7b'
function Loop({radius,y,wrist=false}:{radius:number,y:number,wrist?:boolean}){
return <group position={[0,y,0]} scale={[1,1,wrist?.58:1]}>
{[-1,1].map(side=><mesh key={side} scale={[side,1,1]} userData={{band:wrist?'wrist':'finger'}}>
<cylinderGeometry args={[radius,radius,wrist?.42:.19,48,1,true,0,Math.PI]}/>
<meshStandardMaterial side={T.DoubleSide} color={wrist?'#246478':'#18c6b5'} metalness={.3} roughness={.45}/>
</mesh>)}</group>}
const sensorColors=['#ffc35c','#36fddd','#bd9bff','#bd9bff','#ff9973']
const anchors=[.18,.32,.72,.5,.82]
function TrackSensors({overlay}:{overlay:React.RefObject<SVGSVGElement|null>}){
 const points=React.useRef<T.Object3D[]>([])
 const point=React.useMemo(()=>new T.Vector3(),[])
 useFrame(({camera,scene,size})=>{
  const svg=overlay.current
  if(!svg)return
  const w=size.width,h=size.height
  for(let i=0;i<anchors.length;i++){
   let node=points.current[i]
   if(!node||!node.parent||!node.parent.parent||!node.parent.parent.parent){
    const target=scene.getObjectByName('arm-sensor-'+i)
    if(!target)continue
    node=points.current[i]=target
   }
   node.localToWorld(point.set(0,.065,.24)).project(camera)
   const x=(point.x+1)*w/2,y=(1-point.y)*h/2
   const labelX=w*anchors[i],labelY=i===0||i>=3?17:h-17
   const g=svg.children[i]
   g.children[0].setAttribute('d','M'+labelX+' '+labelY+' L'+x+' '+y)
   g.children[1].setAttribute('transform','translate('+x+' '+y+')')
  }
 })
 return null
}
const SensorPod=memo(function SensorPod({color,index}:{color:string,index:number}){
 return <group name={'arm-sensor-'+index}>
 <Box s={[.74,.94,.18]} p={[0,0,0]} c="#dce8ee" r={.09}/>
 <Box s={[.61,.8,.2]} p={[0,0,.1]} c={dark}/>
 <mesh position={[0,.065,.215]}><torusGeometry args={[.188,.044,8,28]}/><meshBasicMaterial color={color}/></mesh>
 <Box s={[.31,.064,.03]} p={[0,-.246,.212]} c={color}/>
 </group>
})
const HandTissue=memo(function HandTissue(){
 const lines=React.useMemo(()=>[
 ...[-.74,-.24,.24,.74].map(x=>[[x*.28,-.38,.381],[x*.45,.45,.377],[x*.81,1.42,.372],[x,1.96,.348]]),
 [[-.43,-.35,.392],[-.55,.47,.401],[-.31,1.04,.399],[-.53,1.58,.398],[-.72,1.91,.37]],
 [[.42,-.35,.395],[.52,.62,.40],[.32,1.16,.403],[.57,1.63,.399],[.73,1.91,.37]],
 [[-.31,1.04,.4],[.01,1.38,.415],[.32,1.16,.405]],
 [[.01,1.38,.415],[-.14,1.66,.398],[-.22,2.1,.37]]
 ].map(points=>new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))),[])
 return <>{lines.map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,28,i<4?.043:.032,8,false]}/><meshStandardMaterial color={i<4?'#ffe6c2':'#197bbe'}/></mesh>)}</>
})
function FullHand({forcePod=false,tissue=false,robot,hero,bare=false,progress,fit=2,auto,rot=0,spin,spinning}:any){
const elapsed=useRef(0)
const root=useRef<T.Group>(null!),lift=useRef(fit===0?1.32:0),cuff=useRef(fit===2?1:0),loops=useRef(fit===2?1:0),yaw=useRef(hero?-.24:-.82)
const lifts=useRef<T.Group[]>([]),bands=useRef<T.Mesh[]>([]),links=useRef<T.Group[]>([])
React.useLayoutEffect(()=>{
 lifts.current=[];bands.current=[];links.current=[]
 root.current.traverse(obj=>{
 if(bare&&(obj.name==='frame'||obj.userData.band))obj.visible=false
 if(obj.name==='frame')lifts.current.push(obj as T.Group)
 if(obj.userData.band)bands.current.push(obj as T.Mesh)
 if(obj.name==='joint')links.current.push(obj as T.Group)
 })
},[])
useFrame(({clock,viewport},dt)=>{
 const move=!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(auto)elapsed.current+=Math.min(.06,dt)
 const t=elapsed.current
 const smooth=(x:number,y:number)=>move?T.MathUtils.damp(x,y,5,dt):y
 const scroll=hero&&move?Math.min(1,scrollY/innerHeight):0
 if(spinning)spin.current+=Math.min(.06,dt)*Math.PI/10
 yaw.current=smooth(yaw.current,rot+(spin?.current??0)+(hero?-.27+.16*Math.sin(.63*t)+scroll*.88:[-.86,-.55,.47,-.74][fit]))
 if(!hero)root.current.rotation.set(.08,yaw.current,0)
 if(!hero)root.current.scale.setScalar(Math.min(viewport.width/(hero?5.15:6.25),viewport.height/(hero?6.35:6.7)))
 cuff.current=smooth(cuff.current,fit===1||fit===2?1:0)
 loops.current=smooth(loops.current,fit===2?1:0)
 lift.current=smooth(lift.current,fit===0||fit===3?(cuff.current<.08?1.32:0):0)
 for(const obj of lifts.current)obj.position.z=lift.current
 for(const mesh of bands.current){
 const pct=mesh.userData.band==='wrist'?cuff.current:loops.current
 mesh.geometry.setDrawRange(0,6*Math.round(48*pct))
 }
 for(const g of links.current){
 if(robot){
  const {step,pose}=robot.current
  const i=g.userData.digit
  const active=step>=2||i===1||(step===1&&i<3)
  g.rotation.x=smooth(g.rotation.x,active?-pose[2]*.013*g.userData.bend:0)
  if(i===0)g.rotation.y=smooth(g.rotation.y,active?pose[2]*.003:0)
  continue
 }
 g.rotation.x=progress?-(1-progress.current)*Math.PI/3*g.userData.bend:hero?-(.06+.31*(1-Math.cos(t*1.1)))*g.userData.bend:0
 }
})
const finger=(i:number,k:number,lengths:number[]):React.ReactNode=>{
 const l=lengths[k],r=i===0?.209:i===4?.152:.18
 return <group name="joint" userData={{digit:i,bend:(i===0?.65:1)*[.75,1,.65][k]}}>
 <mesh position={[0,l/2,0]}><capsuleGeometry args={[r,Math.max(.05,l-.19),5,16]}/><meshStandardMaterial color={skin} roughness={.7}/></mesh>
 {forcePod&&i===1&&k===0&&<group position={[0,l*.56,r+.18]} scale={.46}><SensorPod index={4} color="#ff9973"/></group>}
 <group name="frame">
 <Box s={[r*1.74,l-.045,.11]} p={[0,l/2,r+.04]} c={dark} r={.055}/>
 <Box s={[r*1.42,l-.105,.085]} p={[0,l/2,r+.103]} r={.04}/>
 <Box s={[.042,l*.42,.023]} p={[0,l/2,r+.151]} c={cyan}/>
 <mesh position={[0,0,r+.11]} rotation={[0,Math.PI/2,0]}><cylinderGeometry args={[.092,.092,.31,18]}/><meshStandardMaterial color="#85a6b3" metalness={.77}/></mesh>
 </group>
 {k<2&&<Loop radius={r+.016} y={l*.6}/>}
 {k<lengths.length-1&&<group position={[0,l,0]}>{finger(i,k+1,lengths)}</group>}</group>
}
return <group ref={root}><group position={hero?[0,0,0]:[.27,-1.69,0]}>
<Box s={[1.42,.95,.73]} p={[0,-.31,0]} c={skin} r={.23}/>
<Box s={[1.97,2.25,.68]} p={[0,1.08,0]} c={tissue?'#a34035':skin} r={.33}/>
<mesh position={[-.73,.86,-.11]} scale={[.43,.78,.31]} rotation={[0,0,.42]}><sphereGeometry args={[1,24,18]}/><meshStandardMaterial color={tissue?'#ba5643':skin}/></mesh>
{tissue&&<HandTissue/>}
{[[.92,.68],[.91,.65,.49],[1,.74,.54],[.94,.7,.5],[.74,.52,.43]].map((ls,i)=><group key={i} position={i?[(i-2.5)*.49,i===4?1.91:i===2?2.16:2.08,0]:[-.88,.8,-.01]} rotation={[0,0,[.91,.14,.025,-.09,-.24][i]]}>{finger(i,0,ls)}</group>)}
<Loop wrist radius={.8} y={-.35}/>
<group name="frame">
<Box s={[1.58,.44,.17]} p={[0,-.34,.42]} r={.08}/>
<Box s={[.55,.23,.06]} p={[.38,-.34,.53]} c={hero?dark:cyan}/>
{!tissue&&<> <Box s={[.8,.65,.14]} p={[0,.03,.37]} c={dark}/>
<Box s={[1.78,1.67,.16]} p={[0,1.02,.37]} c={dark} r={.08}/>
<Box s={[1.65,1.53,.1]} p={[0,1.04,.47]} r={.05}/>
{[-.72,-.24,.24,.72].map((x,i)=><Box key={i} s={[.24,.58,.135]} p={[x,i===3?1.68:1.83,.34]} />)}
<group position={[-.87,.86,.37]} rotation={[0,0,.87]}><Box s={[.32,.56,.11]} p={[0,0,0]}/></group>
<Box s={[1.04,1.11,.09]} p={[0,1.03,.54]} c={dark}/>
{[.2,.43,.69,.43,.2].map((h,i)=><Box key={i} s={[.066,h,.027]} p={[(i-2)*.145,1.04,.6]} c={cyan}/>)}</>}
</group></group></group>}

function Sleeve({profile,color,depth=1}:{profile:number[][],color:string,depth?:number}){
 const points=React.useMemo(()=>profile.map(([y,r])=>new T.Vector2(r,y)),[profile])
 return <mesh scale={[1,1,depth]}><latheGeometry args={[points,48]}/><meshStandardMaterial color={color} roughness={color===skin?.68:.47} metalness={color===skin?0:.18} side={T.DoubleSide}/></mesh>
}
function Band({y,r,h,depth=1}:{y:number,r:number,h:number,depth?:number}){
 return <group position={[0,y,0]}>
 <Sleeve depth={depth} color={dark} profile={[[-h/2,r-.15],[-h/2,r-.04],[-h/2+.04,r],[h/2-.04,r],[h/2,r-.04],[h/2,r-.15]]}/>
 {[-1,1].map(i=><mesh key={i} position={[0,i*(h/2-.075),0]} scale={[1,1,depth]}><cylinderGeometry args={[r+.008,r+.008,.026,48]}/><meshStandardMaterial color="#465b69"/></mesh>)}
 <Box s={[.33,h+.04,.29]} p={[-r+.035,0,.14]} c="#435562" r={.065}/></group>
}
function Hub({size=1}:{size?:number}){
 return <group scale={size}>
 {[.92,.84,.72,.64,.59,.46,.39].map((r,i)=><mesh key={i} position={[0,0,i*.085]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[r,r,.125,64]}/><meshStandardMaterial color={[dark,silver,'#314450',cyan,dark,'#9babb4',dark][i]} metalness={.6} roughness={.31} emissive={i===3?cyan:'#000'} emissiveIntensity={.45}/></mesh>)}
 {[0,1,2,3,4,5].map(i=><mesh key={i} position={[.765*Math.cos(i*Math.PI/3),.765*Math.sin(i*Math.PI/3),.16]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.044,.044,.035,6]}/><meshStandardMaterial color={dark}/></mesh>)}
 {[-2,-1,0,1,2].map(i=><Box key={i} s={[.042,.4-.12*Math.abs(i),.03]} p={[i*.087,0,.59]} c={cyan}/>)}
 </group>
}
const ArmHousing=React.memo(function ArmHousing({layer,drive}:{layer:number,drive:Motion}){
 return <group rotation={[0,0,.36]}>
 <Anatomy drive={drive} part={0} layer={layer}/>
{layer===0&&<>
<Sleeve color="#dae2e7" profile={[[3.64,1.21],[3.66,1.37],[3.84,1.39],[4,1.34],[4.32,1.42],[4.42,1.35],[5.45,1.46],[5.95,1.38],[6.38,1.14],[6.62,.75],[6.76,0]]}/>
 <Sleeve color="#132332" profile={[[4.8,1.44],[4.85,1.55],[5.7,1.56],[6.14,1.44],[6.53,1.16],[6.82,.74],[6.94,0]]}/>
 <Band y={4.94} r={1.59} h={.4}/><Band y={3.1} r={1.31} h={.88}/><Band y={1.38} r={1.105} h={.55}/>
 <Box s={[.51,2.38,.2]} p={[0,4.35,1.48]} c={dark}/>
 <Box s={[1.18,3.83,.58]} p={[0,1.84,1.12]} c={dark} r={.26}/>
 <Box s={[1.55,3.68,.37]} p={[0,2,1.39]} r={.18}/>
 <Box s={[.72,3.05,.14]} p={[0,2.02,1.56]} c="#2c3f49"/>
 <Box s={[.085,1.26,.035]} p={[0,2.58,1.638]} c={cyan}/>
 {Array.from({length:6},(_,i)=><Box key={i} s={[.38,.05,.04]} p={[0,1.18+i*.105,1.635]} c={dark}/>)}
 <group position={[0,3.85,1.54]}><Hub size={.4}/></group>
 <group position={[0,0,1.47]}><Hub/></group></>}
 </group>
})
function Arm({auto,rot,layer,robot}:any){
 const wrist=useRef<T.Group>(null!)
 const upperDrive=useRef(new T.Vector3()),lowerDrive=useRef(new T.Vector3())
 const root=useRef<T.Group>(null!),forearm=useRef<T.Group>(null!),elapsed=useRef(0)
 useFrame(({viewport},dt)=>{
 if(robot){
   const {step,pose}=robot.current
   const elbow=step===3?pose[0]:96
   const ease=(a:number,b:number)=>T.MathUtils.damp(a,b,12,dt)
   forearm.current.rotation.z=ease(forearm.current.rotation.z,.36+T.MathUtils.degToRad(elbow)-Math.PI)
   wrist.current.rotation.x=ease(wrist.current.rotation.x,T.MathUtils.degToRad(pose[1]))
   const flow=robot.current.phase*.68
   const flex=T.MathUtils.clamp(.53*pose[2]/100+.47*(30-pose[1])/60,0,1)
   upperDrive.current.set((elbow-70)/45,(115-elbow)/45,flow)
   lowerDrive.current.set(1-flex,flex,flow)
   root.current.rotation.set(.08,rot-.26,0)
   root.current.scale.setScalar(Math.min(viewport.width/17,viewport.height/13))
   return
 }
 const move=!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(auto)elapsed.current+=Math.min(.06,dt)
 const t=elapsed.current,scroll=move?Math.min(1,window.scrollY/innerHeight):0
 const flex=.5+.5*Math.sin(t*.85),grip=.5-.5*Math.cos(t*1.1)
 const flow=.5*t+.12*grip
 upperDrive.current.set(flex,1-flex,flow)
 lowerDrive.current.set(1-grip,grip,flow)
 forearm.current.rotation.z=.38+.12*Math.sin(t*.85)+scroll*.15-Math.PI/2
 root.current.rotation.set(.075,rot-.18+.14*Math.sin(t*.45)+scroll*.72,-.035)
 root.current.scale.setScalar(Math.min(viewport.width/16.6,viewport.height/12))
 })
 return <group ref={root}><group position={robot?[-3.55,-3.35,0]:[-3.65,-2.36,0]}>
 <ArmHousing drive={upperDrive} layer={layer}/>
 {robot&&layer===2&&<group rotation={[0,0,.36]}>
  <Band y={4.6} r={1.47} h={.48}/>
  <group position={[0,4.6,1.48]}><SensorPod index={0} color="#ffc35c"/></group>
  <group position={[0,0,1.04]}><Hub size={.74}/></group>
 </group>}
 {robot&&layer===0&&<group rotation={[0,0,.36]}><group position={[0,4.6,1.73]}><SensorPod index={0} color="#ffc35c"/></group></group>}
 <group ref={forearm} rotation={[0,0,-1.1]}>
 <Anatomy drive={lowerDrive} part={1} layer={layer}/>
{layer===0&&<ForearmFrame/>}
 {robot&&<>
 {layer===2&&<><Band y={1.54} r={1.17} h={.44} depth={.97}/><Band y={5.46} r={.73} h={.42} depth={.9}/></>}
 <group position={[0,1.54,layer===2?1.14:1.55]}><SensorPod index={1} color="#36fddd"/></group>
 <group position={[0,5.46,layer===2?.69:.91]} scale={.8}><SensorPod index={2} color="#bd9bff"/></group>
 </>}
 <group position={[0,6.17,0]} rotation={[0,robot?-.86:0,0]}>
 <group ref={wrist} rotation={[0,robot?0:-.16,.06]} scale={.94}>
 <FullHand hero forcePod={!!robot} tissue={!!robot&&layer===2} robot={robot} auto={auto}/>
 {robot&&<group position={[.5,.28,layer===2?.46:.57]} scale={.55}><SensorPod index={3} color="#bd9bff"/></group>}
 </group></group>
 </group></group></group>
}

const ForearmFrame=memo(function ForearmFrame(){
 return <>
<Band y={2.06} r={1.09} h={.57} depth={.91}/><Band y={4.69} r={.79} h={.62} depth={.88}/>
 <Box s={[.39,3.25,.25]} p={[0,1.53,1.13]} c="#475965"/>
 <Box s={[.41,3.5,.23]} p={[0,4.28,.74]} c={dark}/>
 <group rotation={[-.11,0,0]} position={[0,3.12,1.06]}>
 <Box s={[1.06,3.6,.45]} p={[0,0,.22]} r={.21}/>
 <Box s={[.51,2.84,.113]} p={[0,0,.44]} c={dark}/>
 <Box s={[.055,1.65,.036]} p={[0,.2,.51]} c={cyan}/>
 </group>
 </>
})
const RestingArm=memo(function RestingArm(){
 const rest=useRef(new T.Vector3())
 const relaxed=useRef(.96)
 return <group position={[0,0,-6.3]}>
  <group rotation={[0,0,.36]}>
   <Anatomy drive={rest} part={0} layer={1}/>
   <Sleeve color="#327477" profile={[[3.26,1.23],[3.32,1.39],[4.7,1.46],[5.4,1.54],[6,1.43],[6.68,.87],[6.9,.05]]}/>
  </group>
  <group rotation={[0,0,-Math.PI/2-.078]}>
   <Anatomy drive={rest} part={1} layer={1}/>
   <group position={[0,6.09,0]} rotation={[0,0,.078]}>
    <group rotation={[0,-Math.PI/2,0]} scale={[-1,1,1]}>
     <FullHand hero bare progress={relaxed}/>
    </group>
   </group>
  </group>
 </group>
})

function PatientScene({progress,close,rot,limited,anatomy}:any){
 const upperDrive=useRef(new T.Vector3()),lowerDrive=useRef(new T.Vector3())
 const fore=useRef<T.Group>(null!),wrist=useRef<T.Group>(null!),opening=useRef(0),glow=useRef<T.PointLight>(null!)
 const scene=useRef<T.Group>(null!),pivot=useRef<T.Group>(null!)
 useFrame(({viewport},dt)=>{
 const motion=attempt(progress.current,limited)
 const phase=progress.current*2.7+.14*motion.drive
 upperDrive.current.set(.18*motion.activation,motion.activation,phase)
 lowerDrive.current.set(motion.activation,.12*motion.activation,phase)
 opening.current=motion.drive
 const arc=.72-motion.elbow*Math.PI/180
 fore.current.rotation.z=arc-Math.PI/2
 wrist.current.rotation.z=-.42+motion.wrist*Math.PI/180
 glow.current.intensity=anatomy?motion.activation*5:0
 const k=scene.current.scale.x===1||matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-7*dt)
 scene.current.scale.lerp(new T.Vector3().setScalar(close?Math.min(viewport.width/12.8,viewport.height/11):Math.min(viewport.width/25,viewport.height/24)),k)
 scene.current.rotation.y=T.MathUtils.lerp(scene.current.rotation.y,(close?.46:-1.06)+rot,k)
 scene.current.rotation.x=close?.08:.32
 pivot.current.position.lerp(new T.Vector3(...(close?[-6.1*Math.cos(arc)-.65,-6.1*Math.sin(arc)-.22,0]:[-1.85,-2.5,3.15])),k)
 })
 return <group ref={scene}><group ref={pivot}>
 <group position={[-2.85,0,-3.15]}>
 <Box s={[1,11,8]} p={[-3.4,.15,0]} r={.42} c="#244152"/>
 <Box s={[8,.8,8.2]} p={[.1,-5.25,0]} r={.36} c="#355265"/>
 <group scale={[.69,1,1]}>
 <Sleeve color="#327477" profile={[[-5,0],[-4.8,3.8],[-3.8,3.94],[-1.2,3.63],[2.5,4.14],[4.4,4.26],[5.3,3.67],[5.72,2.1],[5.8,0]]}/>
 </group>
 <mesh position={[0,6,0]}><cylinderGeometry args={[1.06,1.19,2,32]}/><meshStandardMaterial color={skin}/></mesh>
 <group position={[.34,8.7,0]} rotation={[0,.22,-.13]}>
 <mesh scale={[2.05,2.46,1.81]}><sphereGeometry args={[1,40,32]}/><meshStandardMaterial color={skin}/></mesh>
 <mesh position={[.86,-1.02,0]} scale={[1.24,1.36,1.36]}><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color={skin}/></mesh>
 <mesh position={[2,-.37,0]} rotation={[0,0,.26]} scale={[.46,.57,.35]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={skin}/></mesh>
 <mesh position={[-.38,.69,0]} rotation={[0,0,.36]} scale={[2.13,2.05,1.95]}><sphereGeometry args={[1,40,32]}/><meshStandardMaterial color="#302824" roughness={.96}/></mesh>
 {[-1,1].map(side=><group key={side}>
 <mesh position={[0,-.48,side*1.72]} scale={[.32,.56,.2]}><sphereGeometry args={[1,22,18]}/><meshStandardMaterial color={skin}/></mesh>
 <mesh position={[1.87,-.18,side*.77]} rotation={[0,side*.55,-.15]} scale={[.075,.061,.23]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#412e2a"/></mesh></group>)}
 </group>
 </group>
 {!close&&<RestingArm/>}
 <Box s={[11.7,.46,12]} p={[5.45,-1.3,-3.15]} r={.18} c="#466476"/>
 <Box s={[6,.26,2.35]} p={[2.8,-.98,0]} r={.12} c="#182f40"/>
 {limited?<group rotation={[0,0,.36]}><Anatomy drive={upperDrive} part={0} layer={anatomy?2:1}/><Sleeve color="#327477" profile={[[3.26,1.23],[3.32,1.39],[4.7,1.46],[5.4,1.54],[6,1.43],[6.68,.87],[6.9,.05]]}/></group>:<>
 <ArmHousing drive={upperDrive} layer={0}/>
 <group rotation={[0,0,.36]}>
  <group position={[0,4.9,1.66]}><SensorPod index={0} color={sensorColors[0]}/></group>
 </group>
 </>}
 <group ref={fore}><Anatomy drive={lowerDrive} part={1} layer={anatomy?2:1}/>
 <pointLight ref={glow} position={[.32,2.1,1.65]} color="#ffa750" distance={3.1} intensity={0}/>
 {!limited&&<>
 <ForearmFrame/>
 <group position={[0,1.54,1.69]}><SensorPod index={1} color={sensorColors[1]}/></group>
 <group position={[0,5.31,.91]} scale={.78}><SensorPod index={2} color={sensorColors[2]}/></group>
 <group position={[0,6.09,.73]}><Hub size={.5}/></group>
 </>}
 <group ref={wrist} position={[0,6.09,0]} rotation={[0,-.12,0]}><FullHand hero bare={limited} forcePod={!limited} progress={opening}/>
 {!limited&&<group position={[.38,.68,.59]} scale={.6}><SensorPod index={3} color={sensorColors[3]}/></group>}</group></group>
 </group></group>
}

function Mechanism({core,fault,auto,rot}:any){
 const rig=useRef<T.Group>(null!),wheel=useRef<T.Group>(null!),phase=useRef(.5),open=useRef(.85)
 useFrame(({viewport},dt)=>{
  if(auto)phase.current+=Math.min(.05,dt)*1.5
  open.current=.62+.37*Math.sin(phase.current)
  if(wheel.current)wheel.current.rotation.z=open.current*5
  const g=rig.current
  g.rotation.y=rot
  g.scale.setScalar(Math.min(viewport.width/[6.8,6.7,7.6][core],viewport.height/[6.9,5.6,5.6][core]))
  g.traverse(o=>{
   if(o.name==='sample')o.position.x=-2.3+((phase.current*.55+o.userData.offset)%1)*2.65
   if(o.name==='pressure')o.scale.z=.3+open.current*1.6
  })
 })
 return <group ref={rig}>
 {core===0&&<group position={[.22,-1.74,0]} rotation={[0,-.39,0]}>
 <FullHand hero progress={open}/>
 {[[-.73,2.1],[-.24,2.19],[.24,2.1],[.74,1.94],[0,-.32],[-.94,.83]].map(([x,y],i)=><mesh key={i} position={[x,y,.61]}><torusGeometry args={[.18,.029,8,36]}/><meshBasicMaterial color="#38ffdc"/></mesh>)}
 <group name="pressure" position={[0,1.04,-.35]}>{Array.from({length:15},(_,i)=><Box key={i} s={[.24,.32,.13]} p={[(i%5-2)*.3,(Math.floor(i/5)-1)*.38,0]} c={i%4?'#31e3d6':'#ffb65c'}/>)}</group>
 </group>}
 {core===1&&<group rotation={[.24,-.88,0]} scale={1.42}>
 <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.12,.12,3.55,32]}/><meshStandardMaterial color="#b4cbd7" metalness={.78} roughness={.22}/></mesh>
 {[-1.28,1.28].map(z=><group key={z} position={[0,0,z]}><mesh><torusGeometry args={[.65,.085,12,48]}/><meshStandardMaterial color="#cedee8" metalness={.66}/></mesh>{[0,1,2].map(n=><group key={n} rotation={[0,0,n*2.094]}><Box s={[.13,.63,.1]} p={[0,.3,0]} c="#95abbb"/></group>)}</group>)}
 {[-.54,.48].map(z=><mesh key={z} position={[0,0,z]}><torusGeometry args={[1.12,.1,12,56]}/><meshStandardMaterial color="#c0d7e3" metalness={.73} roughness={.25}/></mesh>)}
 {Array.from({length:12},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/6]}><Box s={[.35,.32,.91]} p={[0,.91,0]} c={core===1?'#ff9651':'#ac704d'}/></group>)}
 <group ref={wheel}>
 <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.58,.58,1.21,48]}/><meshStandardMaterial color="#344456" metalness={.65}/></mesh>
 {Array.from({length:8},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/4]}><Box s={[.26,.16,1.08]} p={[0,.61,0]} c={i%2?'#e4f2f5':'#00ccbf'}/></group>)}
 <Box s={[.12,.49,.05]} p={[0,.23,.62]} c="#44fce7"/>
 </group></group>}
 {core===2&&<group rotation={[.35,-.18,.08]}>
 <Box s={[5.7,3.7,.18]} p={[0,0,0]} c="#0d4851"/>
 {[-1,1].flatMap(x=>[-1,1].map(y=><mesh key={x+','+y} position={[x*2.55,y*1.55,.1]}><torusGeometry args={[.1,.035,8,24]}/><meshStandardMaterial color="#f0bc75"/></mesh>))}
 {[1,fault?.7:1].map((v,i)=><group key={i} position={[0,i?-.75:.75,.13]}>
 <Box s={[.44,.85,.39]} p={[-2.52,0,.1]} c="#c7d7e1"/>
 {[-1,0,1].map(j=><Box key={j} s={[2.9,.045,.04]} p={[-.94,j*.17,0]} c="#b28b51"/>)}
 {[0,.33,.66].map(x=><mesh key={x} name="sample" userData={{offset:x}} position={[0,0,.08]}><sphereGeometry args={[.093,16,12]}/><meshBasicMaterial color={i?'#42dfff':'#32e5cb'}/></mesh>)}
 <Box s={[1.16,.22,.12]} p={[1.98,0,0]} c="#314e60"/>
 <Box s={[1.16*v,.22,.14]} p={[1.4+.58*v,0,.1]} c={i?(fault?'#ffac58':'#45cee5'):'#32e5cb'}/>
 </group>)}
 {Array.from({length:14},(_,i)=><Box key={i} s={[1.55,.07,.07]} p={[.78,(i-6.5)*.16,.16]} c="#f1c891"/>)}
 <Box s={[1.19,2.4,.32]} p={[.78,0,.3]} c="#111e2a"/>
 <Box s={[.68,.17,.04]} p={[.78,.16,.47]} c={fault?'#ffac58':cyan}/>
 <Box s={[.68,.17,.04]} p={[.78,-.16,.47]} c={fault?'#ffac58':cyan}/>
 {fault&&<group position={[.78,0,.51]} rotation={[0,0,-.5]}><Box s={[.09,1,.04]} p={[0,0,0]} c="#ffac58"/></group>}
 </group>}
 </group>
}
function SceneSettings({featured}: {featured: boolean}) {
  const { gl, scene, size, setDpr } = useThree()
  React.useLayoutEffect(() => {
    const update = () => setDpr(modelScale({
      width: size.width,
      height: size.height,
      featured,
      viewportWidth: window.innerWidth,
      devicePixelRatio: window.devicePixelRatio,
    }))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [featured, size.width, size.height, setDpr])

  React.useLayoutEffect(() => {
    const room = new RoomEnvironment()
    const generator = new T.PMREMGenerator(gl)
    const environment = generator.fromScene(room, 0, 0.1, 100, {size: 64})
    room.dispose()
    generator.dispose()
    scene.environment = environment.texture
    return () => {
      scene.environment = null
      environment.dispose()
    }
  }, [scene, gl])
  return null
}

function Model(props:any){
const [drag,set]=useState(0),start=useRef(0)
React.useEffect(()=>{
 if(props.resetView!==undefined)set(0)
},[props.resetView])
const overlay=useRef<SVGSVGElement>(null)
const sensors=!!props.robot || (props.patient && !props.limited && !props.close)
const names=props.patient?(props.de?['Arm','EMG','Gelenk','Hand','Kraft']:['Arm','EMG','Wrist','Hand','Force']):props.de?['Oberarm · IMU','Muskel · EMG','Gelenk · IMU','Hand · IMU','Kraft']:['Arm IMU','Muscle EMG','Wrist IMU','Hand IMU','Force']
React.useEffect(()=>{
 if(!props.robot)return
 const reset=()=>set(0)
 window.addEventListener('sv-reset-view',reset)
 return ()=>window.removeEventListener('sv-reset-view',reset)
},[props.robot])
return <div className="canvas" style={{touchAction:props.hero?'pan-y':'pan-y',cursor:'grab'}} onPointerDown={e=>{{start.current=e.clientX-drag;(e.target as Element).setPointerCapture(e.pointerId)}}} onPointerMove={e=>{if((e.target as Element).hasPointerCapture(e.pointerId)){
 const next=e.clientX-start.current
 if(next!==drag)props.onDrag?.()
 set(next)
}}}>
<Canvas orthographic={!!props.robot} dpr={1} gl={{antialias:true}} camera={props.robot?{position:[0,0,24],zoom:50}:{position:[0,0,props.hero?24:10],fov:props.hero?18:42}}>
<SceneSettings featured={!!(props.hero || props.robot) && !props.patient}/>
<directionalLight position={[4,5,4]} intensity={2}/><pointLight position={[-3,1,1]} color="#00eaff" intensity={20}/>{props.robot?<Arm robot={props.robot} layer={props.layer} rot={props.reset*.55+drag*.012}/>:props.core!==undefined?<Mechanism {...props} rot={props.rot+drag*.012}/>:props.patient?<PatientScene limited={props.limited} anatomy={props.anatomy} progress={props.progress} close={props.close} rot={props.rot+drag*.012}/>:props.hero?<Arm layer={props.layer} auto={props.auto} rot={props.rot+drag*.012}/>:props.fit!==undefined?<FullHand {...props} rot={props.rot+drag*.012}/>:<Rig {...props} rot={props.rot+drag*.012}/>}{sensors&&<TrackSensors key={props.layer} overlay={overlay}/>}</Canvas>
{sensors&&<svg ref={overlay} width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'visible'}} role="img" aria-label={names.join(', ')}>
 {names.map((name,i)=><g key={name}>
 <path stroke={sensorColors[i]} opacity=".85" strokeWidth="1.25" fill="none"/>
 <g transform="translate(-100 -100)">
 <circle r="8" fill="#05121e" fillOpacity=".35" stroke={sensorColors[i]} strokeWidth="1.7"/>
 <circle r="3.5" fill={sensorColors[i]} stroke="#041320"/>
 </g></g>)}
 {names.map((name,i)=><svg key={i} x={anchors[i]*100+'%'} y={i===0||i>=3?'0%':'100%'} width="1" height="1" overflow="visible">
 <g transform={'translate(0 '+(i===0||i>=3?17:-17)+')'}>
 <rect x={props.patient?-24:-44} y="-13" width={props.patient?48:88} height="26" rx="8" stroke={sensorColors[i]} fill="#041322" fillOpacity=".97"/>
 <text textAnchor="middle" y="4" fontSize="10.5" fontWeight="650" fill={sensorColors[i]}>{name}</text>
 </g></svg>)}
 </svg>}
 </div>}
export default memo(Model)
