// Scoring/feedback for the fictional Bayfront game. Distances are arcade scene units.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const w=(pressure,bank,close,far,focus)=>Object.freeze({pressure,bank,close,far,focus});
export const weaponFeel36=Object.freeze({
 corvus:w(.87,.85,0,0,'steady'),blossom:w(.65,.67,0,0,'stream'),diadem:w(1.12,1.15,0,0,'spread'),
 stratum:w(1.14,1.1,0,0,'double'),weaver:w(.76,.82,0,0,'burst'),silk:w(1.04,.98,0,0,'precision'),
 doublet:w(1.02,.92,0,0,'double'),stitch:w(.70,.78,0,0,'stream'),breaker:w(1.41,1.55,0,0,'charged'),
 scissor:w(.99,1.05,0,0,'double'),metronome:w(.85,.90,0,0,'burst'),thorn:w(1.48,1.31,0,0,'precision'),
 bulkhead:w(1.35,1.52,0,0,'charged'),squall:w(.68,.68,0,0,'stream'),
 machine:w(1,.90,0,0,'steady'),needle:w(.77,.76,0,0,'burst'),
 gattling:w(.76,.73,0,0,'stream'),hyena:w(1.23,1.27,0,0,'charged'),
 twinbee:w(.67,.62,0,0,'stream'),longbow:w(1.45,1.30,0,.065,'precision'),
 blaster:w(1.16,1.32,.12,0,'spread'),talon:w(1.07,1.04,0,0,'double'),
 harpoon:w(1.15,.95,0,0,'piercing'),vector:w(.84,.71,0,0,'precision'),
 jackhammer:w(.80,.84,0,0,'ramp'),whisper:w(.74,.65,0,0,'quiet')
});
export function hitCharacter36(kind,distance,size,{charged=false,sequence=1}={}){
 const f=weaponFeel36[kind]??weaponFeel36.machine;
 const d=Math.max(0,distance||0);
 const rangeScale=kind==='blaster'?1+f.close*(1-clamp((d-7)/5,0,1))-.12*clamp((d-12)/7,0,1):1;
 const staggerScale=kind==='longbow'?1+f.far*clamp((d-24)/18,0,1):1;
 const repeated=f.focus==='stream'||f.focus==='ramp'?1+clamp((sequence-1)*.10,0,.32):1;
 const response=clamp(Math.sqrt(Math.max(0,size)/38)*f.pressure*repeated*(charged?1.11:1),.24,2.10);
 return {rangeScale,staggerScale,response,lean:clamp(f.bank*response,.20,2),accent:charged||f.focus==='precision'&&size>=55?'strike':f.focus==='spread'&&d<10?'spread':repeated>1.1?'train':'tap'};
}
export const feel36=r=>!!r.config?.race36&&r.config?.weapon36!==false&&!r.config?.practice26;
export const weaponSounds36=Object.freeze({
 'heavy-tap36':[365,79,.161,.072,'triangle'],'needle-hit36':[1380,530,.102,.065,'triangle'],
 'scatter-hit36':[225,113,.093,.068,'square'],'pierce-hit36':[884,210,.12,.070,'triangle'],
 'strike36':[710,145,.145,.073,'triangle'],'spread36':[343,80,.11,.065,'triangle'],'train36':[760,1120,.067,.042,'triangle'],
 'tap36':[604,211,.061,.050,'triangle'],'brush36':[470,151,.088,.057,'triangle'],'bump36':[218,77,.16,.075,'triangle']
});
