// Tests du calcul des créneaux : npm test
import { parisToUtc, buildDays, isoWeekday, parisDate } from "../src/lib/booking.ts";
const eq=(a:unknown,b:unknown,m:string)=>{ if(JSON.stringify(a)!==JSON.stringify(b)){console.log("FAIL",m,a,b);process.exitCode=1}else console.log("ok",m)};
eq(parisToUtc("2026-12-15","09:30").toISOString(),"2026-12-15T08:30:00.000Z","hiver UTC+1");
eq(parisToUtc("2026-07-15","09:30").toISOString(),"2026-07-15T07:30:00.000Z","été UTC+2");
eq(parisToUtc("2026-03-29","09:30").toISOString(),"2026-03-29T07:30:00.000Z","jour passage heure d'été");
eq(parisToUtc("2026-10-25","09:30").toISOString(),"2026-10-25T08:30:00.000Z","jour passage heure d'hiver");
eq(isoWeekday("2026-12-14"),1,"lundi"); eq(isoWeekday("2026-12-13"),7,"dimanche");
eq(parisDate(new Date("2026-12-08T23:30:00Z")),"2026-12-09","date Paris après minuit");
const rules=[1,2,3,4,5].map(w=>({weekday:w,active:true,start_time:"09:30:00",end_time:"17:30:00"}));
const now=new Date("2026-12-08T17:00:00Z"); // mardi 18h Paris
const days=buildDays({now,rules,blocked:["2026-12-10"],busy:[{debut:"2026-12-11T08:30:00Z",fin:"2026-12-11T10:30:00Z"}]});
eq(days[0].date,"2026-12-09","1er jour = mercredi (délai 20h → mercredi 14h)");
eq(days[0].slots.map(s=>s.label),["15:30"],"mercredi seulement 15h30 (délai)");
eq(days.some(d=>d.date==="2026-12-10"),false,"jour bloqué absent");
eq(days.find(d=>d.date==="2026-12-11")!.slots.map(s=>s.label),["11:30","13:30","15:30"],"vendredi 9h30 pris");
eq(days.some(d=>d.date==="2026-12-12"||d.date==="2026-12-13"),false,"week-end fermé");
eq(days.find(d=>d.date==="2026-12-14")!.slots.length,4,"lundi 4 créneaux");
console.log(days[0].label);
