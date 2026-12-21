// Display and sound vocabulary only. No values in this file enter simulation.
const main=(shape,length,width,beat,kick,flash,impact,tone,glyph='machine')=>
 Object.freeze({shape,length,width,beat,kick,flash,impact,tone:Object.freeze(tone),glyph});
const sub=(shape,head,smoke,width,impact,tone,glyph='missile')=>
 Object.freeze({shape,head,smoke,width,impact,tone:Object.freeze(tone),glyph});
export const MAIN_STYLE_35=Object.freeze({
 corvus:main('cross',4.1,.81,1,.91,.83,.89,[681,246,.073,.048,'triangle'],'needle'),
 blossom:main('ring',2.9,.68,1,.56,.70,.65,[610,330,.051,.035,'sine']),
 diadem:main('fan',3.6,1.15,3,1.21,1.05,1.12,[255,94,.108,.064,'triangle']),
 stratum:main('block',5.0,1.16,2,1.10,1.13,1.18,[219,83,.125,.072,'square']),
 weaver:main('twin',4.3,.61,4,.71,.77,.80,[459,194,.061,.043,'triangle'],'needle'),
 silk:main('spear',7.1,.56,2,1.01,.86,1.08,[828,350,.089,.051,'sine'],'needle'),
 doublet:main('twin',5.3,.72,2,.92,1.12,1.01,[740,307,.081,.06,'triangle'],'needle'),
 stitch:main('cross',3.5,.59,2,.60,.72,.68,[570,241,.045,.06,'sine'],'gatling'),
 breaker:main('block',2.9,1.72,1,1.53,1.20,1.43,[178,52,.133,.09,'triangle']),
 scissor:main('twin',5.2,.83,2,1.14,1.0,1.17,[595,220,.084,.059,'triangle'],'needle'),
 metronome:main('cross',4.9,.86,3,.73,.86,1.08,[527,300,.070,.050,'square'],'needle'),
 thorn:main('spear',6.3,.63,1,1.22,.93,1.25,[915,260,.103,.066,'triangle'],'needle'),
 bulkhead:main('block',3.3,2.0,1,1.51,1.30,1.41,[164,55,.151,.081,'triangle']),
 squall:main('quiet',4.2,.72,1,.65,.64,.72,[321,174,.068,.048,'sine'],'gatling'),
 machine:main('ring',3.2,.94,1,.92,.93,.76,[355,129,.069,.036,'triangle']),
 needle:main('cross',5.6,.77,1,.64,.72,.94,[713,215,.059,.043,'triangle'],'needle'),
 gattling:main('drum',2.45,1.10,3,1.2,1.03,.71,[195,62,.076,.052,'square'],'gatling'),
 hyena:main('hollow',6.7,1.23,1,1.31,1.24,1.24,[155,55,.135,.073,'triangle'],'needle'),
 twinbee:main('twin',1.75,.82,2,.68,.67,.70,[486,171,.043,.036,'triangle'],'gatling'),
 longbow:main('cross-long',8.4,.67,1,1.37,1.04,1.29,[766,96,.117,.068,'triangle'],'needle'),
 blaster:main('fan',2.15,.93,1,1.48,1.30,1.12,[183,73,.129,.085,'square']),
 talon:main('split',4.6,1.18,1,1.11,1.11,1.03,[303,88,.107,.061,'triangle']),
 harpoon:main('spear',7.55,.78,1,1.26,.91,1.16,[249,67,.147,.073,'triangle'],'needle'),
 vector:main('chevron',5.75,.86,1,.84,.85,.91,[592,171,.084,.051,'sine'],'needle'),
 jackhammer:main('block',2.65,1.04,2,1.08,1.03,.89,[137,60,.083,.055,'triangle'],'gatling'),
 whisper:main('quiet',2.8,.66,1,.55,.51,.65,[231,111,.048,.024,'sine'],'needle'),
});
export const SUB_STYLE_35=Object.freeze({
 omen:sub('diamond',7.3,.92,.84,1.02,[289,552,.215,.068,'triangle']),
 petalshot:sub('diamond',4.9,.52,.61,.72,[539,795,.135,.049,'sine']),
 courtier:sub('spear',5.1,.24,.68,.89,[723,293,.136,.057,'triangle']),
 fossil:sub('chevron',6.1,.98,1.05,1.10,[154,268,.24,.071,'square']),
 shuttle:sub('spear',4.4,.25,.66,.79,[834,326,.092,.047,'triangle']),
 pearl:sub('diamond',6.8,.72,.79,.95,[377,886,.198,.059,'sine']),
 crownpod:sub('diamond',6.69,.83,.76,1.15,[323,166,.181,.07,'triangle']),
 sidecar:sub('spear',4.15,.21,.61,.84,[644,268,.108,.050,'sine']),
 keel:sub('chevron',0,0,1.03,.68,[176,91,.24,.061,'triangle'],'mine'),
 sidejet:sub('fan',0,0,1.14,.84,[274,804,.226,.065,'sine'],'pulse'),
 anchor:sub('diamond',7.22,.86,.82,1.03,[188,635,.176,.075,'triangle']),
 crossbolt:sub('spear',5.62,.2,.72,.98,[851,262,.120,.061,'triangle']),
 deflector:sub('hollow',0,0,.92,.84,[238,474,.246,.070,'square'],'pulse'),
 wakecutter:sub('chevron',0,0,1.06,.68,[235,98,.25,.059,'triangle'],'mine'),
 missile:sub('diamond',8.4,1.0,1.08,1.2,[218,713,.225,.08,'triangle']),
 pulse:sub('fan',0,0,1.00,1.13,[279,1150,.255,.077,'sine'],'pulse'),
 mine:sub('trap',0,0,.94,1.26,[562,96,.232,.075,'triangle'],'mine'),
 jackal:sub('diamond',9.4,1.22,1.22,1.41,[173,478,.3,.089,'triangle']),
 flashpulse:sub('fan',0,0,.76,.80,[886,181,.184,.072,'triangle'],'pulse'),
 skynet:sub('block',0,0,.75,.72,[388,1067,.234,.064,'square'],'mine'),
 wasp:sub('diamond',6.5,.74,.75,.88,[460,814,.192,.075,'triangle']),
 thunderfall:sub('spear',8.1,.54,1.45,1.52,[127,48,.264,.113,'triangle']),
 ramshield:sub('hollow',0,0,1.02,.83,[177,547,.215,.068,'sine'],'pulse'),
 smoketail:sub('trap',0,0,1.20,.72,[193,107,.291,.064,'sine'],'mine'),
 bunker:sub('chevron',7.6,.52,.93,1.29,[302,71,.201,.084,'square']),
 ghost:sub('split',0,0,.69,.74,[649,284,.243,.058,'sine'],'pulse'),
});
export const mainStyle35=id=>MAIN_STYLE_35[id]??MAIN_STYLE_35[({machinegun:'machine',gatling:'gattling'})[id]]??MAIN_STYLE_35.machine;
export const subStyle35=id=>SUB_STYLE_35[id]??SUB_STYLE_35.missile;
export function soundCue35(kind){
 if(kind==='lake-echo441')return [676,448,.24,.047,'sine'];
 if(kind.startsWith('shot35:'))return mainStyle35(kind.slice(7)).tone;
 if(kind.startsWith('sub35:'))return subStyle35(kind.slice(6)).tone;
 if(kind==='lock35')return [802,1370,.085,.050,'sine'];
 if(kind==='vent35')return [263,92,.228,.065,'triangle'];
 if(kind==='vent-done35')return [157,360,.104,.034,'sine'];
 if(kind==='sub-reload35')return [482,866,.122,.052,'triangle'];
 if(kind==='glance35')return [385,215,.128,.048,'triangle'];
 return null;
}
export function armorStrain35(load,capacity){
 const ratio=Math.max(0,(Number(load)||0)/Math.max(1,Number(capacity)||800));
 return ratio>=.91?'critical':ratio>=.70?'high':ratio>=.44?'mid':'normal';
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function sight35(lock,distance=30){
 const phase=['search','locking','locked','lost'].includes(lock?.phase)?lock.phase:'search';
 const p=clamp(Number(lock?.progress)||0,0,1),d=Number.isFinite(distance)?distance:30;
 const closure=phase==='locked'?1:phase==='lost'?p*.24:phase==='search'?0:p;
 return {phase,progress:p,size:Math.round(clamp(58-d*.48,32,57)),closure};
}
// All center artwork is hollow except the small boresight reference. Four moving
// claws express the real capture state even to players who do not distinguish red.
const geometry={
 ring:'M25 16 Q50 1 75 16 M25 84 Q50 99 75 84 M34 7v6m32-6v6M34 87v6m32-6v6',
 drum:'M19 22A41 41 0 0 1 81 22M19 78A41 41 0 0 0 81 78M50 4v9m0 74v9M30 9l4 7m36-7-4 7M30 91l4-7m36 7-4-7',
 cross:'M50 4v22m0 48v22M5 50h23m44 0h23M46 15h8m-8 70h8',
 'cross-long':'M50 3v25m0 44v25M3 50h27m40 0h27M15 46v8m70-8v8M46 16h8m-8 68h8',
 twin:'M17 32v-9h15m51 9v-9H68M17 68v9h15m51-9v9H68M43 14h14m-14 72h14',
 hollow:'M28 12h44L85 25m-57 63h44l13-13M15 25l13-13M15 75l13 13',
 fan:'M21 19l17 13M50 8v17m29-6L62 32M21 81l17-13m12 24V75m29 6L62 68',
 split:'M42 10H27l-9 9m40-9h15l9 9M42 90H27l-9-9m40 9h15l9-9',
 spear:'M23 19l27-9 27 9m-54 62 27 9 27-9M12 50h13m50 0h13',
 chevron:'m20 19 30-9 30 9m-60 62 30 9 30-9m-67-38 10 7-10 7m74-14-10 7 10 7',
 block:'M15 27V16h16m38 0h16v11M15 73v11h16m38 0h16V73M43 12h14m-14 76h14',
 quiet:'M34 12h9m14 0h9M34 88h9m14 0h9m-54-45v14m76-14v14'
};
export const mainSightSvg35=`<svg class="focusSight35" viewBox="0 0 100 100" focusable="false" aria-hidden="true">
 <defs>${Object.entries(geometry).map(([k,d])=>`<path id="sight35-${k}" d="${d}"/>`).join('')}</defs>
 <use class="lens35" href="#sight35-ring"/>
 <g class="claws35"><path class="claw35 nw" d="M8 32V20L20 8H32"/><path class="claw35 ne" d="M68 8h12l12 12v12"/><path class="claw35 sw" d="M8 68v12l12 12h12"/><path class="claw35 se" d="M68 92h12l12-12V68"/></g>
 <circle class="point35" cx="50" cy="50" r="2.2"/><path class="hit35" d="m35 35 8 8m22-8-8 8M35 65l8-8m22 8-8-8"/>
</svg>`;
export const subSightSvg35='<svg class="subSight35" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 10 10-10 10L2 12Z"/><path d="M8 12h8m-4-4v8"/></svg>';
