// Revision-only race equipment; physical route and personal-best key unchanged.
import {SECTORS} from './race-course-storm.mjs';
export * from './race-course-storm.mjs';
export const STAGE42=true;
const at=(i,t)=>SECTORS[i].start+(SECTORS[i].end-SECTORS[i].start)*t;
export const WEATHER_ZONES=Object.freeze({
 wind:Object.freeze({start:at(2,.16),end:at(2,.64),dir:1,center:-9,halfW:25,strength:16.8}),
 pulse:Object.freeze({start:at(4,.15),end:at(4,.31),center:-2,halfW:22,ceiling:4.8,period:9.4,warning:3.0,active:2.7,offset:1.7,loss:.24,load:.078,recovery42:.54}),
 shutter:Object.freeze({start:at(4,.69),end:at(4,.69)+8,side:1,alternate42:true,width:47,inner:-1.5,ceiling:5.8,period:10.8,warning:3.1,active:3.65,offset:7.15,loss:.28,load:.089,recovery42:.59})
});
