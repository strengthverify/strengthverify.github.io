'use client'
import React from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
const profiles=[
 [[-.85,.02],[-.7,.54],[-.42,.8],[.08,.88],[.7,.89],[1.45,.99],[2.5,1.14],[3.25,1.15],[3.9,1.12],[4.7,1.25],[5.3,1.34],[5.9,1.27],[6.35,.96],[6.65,.53],[6.76,.02]],
 [[-.74,.01],[-.6,.59],[-.26,.83],[.16,.91],[.75,1.01],[1.35,1.03],[1.95,.99],[2.75,.91],[3.6,.77],[4.6,.68],[5.3,.615],[5.67,.66],[6.04,.62],[6.32,.55],[6.34,.01]]
]
function surface(part:number,layer:number){
 const rows=200,cols=160
 const data=profiles[part],length=data[data.length-1][0]-data[0][0]
 const p=[],c=[],idx=[],tissue=[]
 const color=new T.Color(),blood=new T.Color('#326079'),tendon=new T.Color('#fae2c6')
 const gauss=(v:number)=>Math.exp(-v*v)
 for(let row=0;row<=rows;row++){
 const u=row/rows,y=data[0][0]+length*u
 let k=0
 while(k<data.length-2&&y>data[k+1][0])k++
 const a=data[k],b=data[k+1],f=(y-a[0])/(b[0]-a[0])
 const m=(b[0]-a[0])*(b[1]-data[Math.max(k-1,0)][1])/(b[0]-data[Math.max(k-1,0)][0])
 const next=data[Math.min(k+2,data.length-1)],n=(b[0]-a[0])*(next[1]-a[1])/(next[0]-a[0])
 const radius=a[1]+f*(m+f*(3*(b[1]-a[1])-2*m-n+f*(2*(a[1]-b[1])+m+n)))
 for(let col=0;col<=cols;col++){
 const theta=col*Math.PI*2/cols,ang=Math.atan2(Math.sin(theta),Math.cos(theta))
 const turn=theta+.19*Math.sin(y*.95)+.09*y
 const shape=part?gauss((y-1.6)/2.1):gauss((y-2.65)/1.45)
 const bundle=(part?10:6)*turn+.56*Math.sin(3*theta-y*.71)
 const groove=Math.pow((1+Math.cos(bundle))*.5,6)
 const striae=.5+.5*Math.cos(bundle*8+1.6*Math.sin(y*1.6+theta))
 const v1=(part?-.58:.47)+.14*Math.sin(y*1.7)+.043*Math.sin(y*4.8)
 const v2=(part?.76:-.72)+.18*Math.cos(y*1.05)+.05*Math.cos(4*y)
 const branch=v1+(part?1:-1)*(.48*(y-1.28)+.09*Math.sin(2.5*(y-1.28)))
 const width=layer===2?.055:.048
 const veins=Math.min(1,(gauss((ang-v1)/width)+.85*gauss((ang-v2)/width)+gauss((ang-branch)/(.8*width))*gauss((y-2.5)/1.35)*(y>=1.28?1:0))*Math.min(1,Math.sin(Math.PI*u)*3))
 // Endpoints stay fixed. Opposite sides of the limb recruit on alternate phases.
 const belly=shape*Math.sin(Math.PI*u)*(1-.86*groove)
 const side=.5+.5*Math.cos(turn-.42)
 tissue.push(belly*side,belly*(1-side),veins,part?1-u:1+u)
 const anatomy=layer===2
 const relief=shape*(.05*Math.cos(turn*3)-groove*(anatomy?.115:.026))+.065*Math.sin(theta)*shape+veins*(anatomy?.04:.014)
 const r=radius*(1+relief)
 const x=r*Math.sin(theta)+(part?.04:.07)*shape,z=r*Math.cos(theta)*(part?.86+.055*Math.cos(y*.68):.96)
 p.push(x,y,z)
 if(anatomy){
 color.set('#b54a3d').multiplyScalar(.69+.38*striae+.2*Math.cos(bundle*.5)-.38*groove)
 const pale=part?(y-3.1+.68*Math.cos(turn*5))/2.4:gauss((y-.4+.22*Math.cos(turn*3))/.65)*.85
 color.lerp(tendon,Math.min(.94,Math.max(0,pale))+.045*striae).lerp(blood,veins)
 }else{
 color.set('#d49f7b').multiplyScalar(.97+.017*Math.sin(theta*78+y*98)+.02*Math.sin(11*theta-3*y)-.055*groove*shape)
 color.lerp(blood,veins*.32)
 }
 c.push(color.r,color.g,color.b)
 if(row&&col){const i=row*(cols+1)+col;idx.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1)}
 }}
 const g=new T.BufferGeometry()
 g.setAttribute('svTissue',new T.Float32BufferAttribute(tissue,4))
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export type Motion=React.RefObject<T.Vector3>
export const Anatomy=React.memo(function Anatomy({part,layer,drive}:{part:number,layer:number,drive:Motion}){
 const anatomy=layer===2
 const geometry=React.useMemo(()=>surface(part,anatomy?2:1),[part,anatomy])
 const signal=React.useMemo(()=>({value:new T.Vector4()}),[])
 useFrame(()=>{
   const {x,y,z}=drive.current
   signal.value.set(x,y,z,layer===2?1:layer===1?.28:0)
 })
 const animate=React.useCallback((shader:T.WebGLProgramParametersWithUniforms)=>{
   shader.uniforms.svMotion=signal
   shader.vertexShader='attribute vec4 svTissue; uniform vec4 svMotion;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    float recruitment = dot(svTissue.xy, svMotion.xy) * svMotion.w;
    float wave = pow(max(0.0,cos(6.2831853*(svTissue.w - svMotion.z))),6.0);
    float vessel = svTissue.z * svMotion.w;
    transformed.xz *= 1.0 + 0.165 * recruitment + 0.014 * vessel * wave;
    #ifdef USE_COLOR
      vColor.rgb += vec3(.34,.064,.016) * recruitment * (1.0-svTissue.z);
      vColor.rgb = mix(vColor.rgb,vec3(.025,.55,.81),vessel*(.18+.79*wave));
    #endif
   `)
 },[signal])
 return <mesh geometry={geometry}><meshStandardMaterial onBeforeCompile={animate} vertexColors roughness={anatomy?.58:.76} envMapIntensity={.5}/></mesh>
})
