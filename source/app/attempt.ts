export function attempt(p:number,limited:boolean){
 const ease=(a:number,b:number)=>{const x=Math.min(1,Math.max(0,(p-a)/(b-a)));return x*x*(3-2*x)}
 const drive=limited?.24*ease(0,.29)-.10*ease(.29,.49)+.16*ease(.52,.9):ease(0,1)
 const activation=limited?.72*Math.sin(Math.PI*ease(0,.48))+.52*Math.sin(Math.PI*ease(.48,1)):.7*Math.sin(Math.PI*p)
 return {elbow:32*drive,wrist:28*drive,finger:60*drive,drive,activation}
}
