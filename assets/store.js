var I=(e,t)=>{let a=new Date(e+"T12:00:00Z");return a.setUTCDate(a.getUTCDate()+t),a.toISOString().slice(0,10)},tt=e=>new Date(e+"T12:00:00Z").getUTCDay(),at=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),Mt=()=>(Date.now().toString(36)+Math.random().toString(36).slice(2,8)).slice(-12),Tt=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];Tt.map(e=>e.slice(0,3));var wa=(e,t)=>e===t?"Today":e===I(t,1)?"Tomorrow":e===I(t,-1)?"Yesterday":new Date(e+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}),Et=[],Ct=[],$a=["Sa","Su","Mo","Tu","We","Th","Fr"],st={legs:"Legs + Abs",push:"Chest + Back",arms:"Arms",sprint:"Sprint"},nt=e=>(tt(e)+1)%7,va=e=>(e=Math.round(e||0),e>=60?`${Math.floor(e/60)} h${e%60?" "+String(e%60).padStart(2,"0"):""}`:`${e} min`),ie=(e,t=40)=>String(e??"").replace(/\s+/g," ").trim().slice(0,t);function ot(e){let a=Array.isArray(e?.people)?e.people:[],s=new Set,n=[];for(let r of a.slice(0,24)){let o=String(r?.id||"").replace(/[^\w-]/g,"").slice(0,24);!o||o==="_self"||s.has(o)||!ie(r?.name)||(s.add(o),n.push({id:o,name:ie(r.name),what:ie(r.what,200)}))}return{id:"circle",people:n}}var Oe=e=>(e?.people||[]).filter(t=>t.name&&t.id!=="_self");function Bt(e){let t=Oe(e);return t.length?[{gi:0,name:"Motivators",mem:t}]:[]}var Ne=(e,t)=>`${e}|${t}`,je=(e,t)=>`${e}|${t}`,he=(e,t)=>!!e?.t?.[t]?.[0];function rt(e,t,a,s=Date.now(),n=[]){return{...e||{},t:{...e?.t||{},[t]:[a?1:0,s,...n]}}}function it(e,t){if(!e)return t;if(!t)return e;let a={...e.t||{}};for(let[r,o]of Object.entries(t.t||{}))Array.isArray(o)&&(!a[r]||(+o[1]||0)>(+a[r][1]||0))&&(a[r]=o);let s=(+t.pu||0)>(+e.pu||0)?t:e,n={...e,...t,t:a};return s.p!==void 0&&(n.p=s.p),s.any!==void 0&&(n.any=s.any),(e.pu||t.pu)&&(n.pu=Math.max(+e.pu||0,+t.pu||0)),n}var Ie=(e,t)=>e.ex.find(a=>a.id===t),H=e=>e?.cat==="sprint",At=(e,t)=>!!e.rest[t]||nt(t)===(e.free??6)&&!e.g[t]?.any,lt=(e,t)=>{let g=e.g[t],s=g?.p?.length?g.p:g?.cleared?[]:e.wsched?.[nt(t)]&&!e.wsched[nt(t)].arch&&(!e.wsched[nt(t)].from||e.wsched[nt(t)].from<=t)?e.wsched[nt(t)].exercises||[]:[];return s.map(a=>{let n=Ie(e,a.e);return n?{e:a.e,r:a.r||n.r,s:a.s||n.s||0,ex:n}:null}).filter(Boolean)},Dt=(e,t)=>e.rest[t]?[]:e.tasks.filter(a=>!a.arch&&a.name&&((a.days||[]).includes(nt(t))||a.on===t)&&(!a.from||a.from<=t)&&(!a.until||t<=a.until)&&!(a.skip||[]).includes(t)).sort((a,s)=>(a.at||"99:99").localeCompare(s.at||"99:99")),qe=e=>e?.unit==="km"?"km":"m",Ce=e=>!H(e)&&e?.unit==="s",Lt=(e,t,s=0)=>{let base=H(e)?`${t} ${qe(e)}`:Ce(e)?`${t} s`:`${t} reps`;return s>0?`${s} \xD7 ${base}`:base},Sa={upper:"Upper body",lower:"Lower body",core:"Core & cardio"},xa=[["pushups","Push-ups","push",15,"home","","upper","Chest, shoulders, triceps","Hands under shoulders, body in one straight line. Lower your chest to a fist above the floor, then press up."],["pike","Pike push-ups","arms",10,"home","","upper","Shoulders, triceps","Hips high in an upside-down V. Bend the elbows to bring your head toward the floor, then push back."],["diamond","Diamond push-ups","arms",10,"home","","upper","Triceps, inner chest","Thumbs and index fingers touch under your chest. Keep elbows close to the body."],["dips","Chair dips","arms",12,"home","","upper","Triceps, shoulders","Hands on a stable chair behind you. Lower until elbows reach 90\xB0, then press up. Keep shoulders down."],["superman","Superman hold","push",20,"home","s","upper","Upper back, lower back","Lie face down, lift arms, chest and legs slightly. Hold without straining your neck."],["bench","Bench press","push",10,"gym","","upper","Chest, shoulders, triceps","Feet planted, shoulder blades pinched. Lower the bar to mid-chest with control, press up. Use a spotter for heavy sets."],["pullups","Pull-ups","push",8,"gym","","upper","Back, biceps","Start from a dead hang. Pull until your chin passes the bar, lower all the way down."],["pulldown","Lat pulldown","push",12,"gym","","upper","Back, biceps","Lean back slightly, pull the bar to your upper chest, elbows down and back."],["row","Seated row","push",12,"gym","","upper","Mid back, biceps","Chest tall, pull the handle to your stomach and squeeze the shoulder blades together."],["ohp","Shoulder press","arms",10,"gym","","upper","Shoulders, triceps","Brace your core, press overhead without arching the lower back."],["curls","Biceps curls","arms",12,"gym","","upper","Biceps","Elbows fixed at your sides; lift with control and lower slowly."],["pushdown","Triceps pushdown","arms",12,"gym","","upper","Triceps","Elbows pinned to your sides, push down until the arms are straight."],["squats","Squats","legs",20,"home","","lower","Quads, glutes","Feet shoulder-width, chest up. Sit back until thighs are parallel, knees track over toes."],["lunges","Lunges","legs",12,"home","","lower","Quads, glutes, balance","Step forward, lower until both knees reach 90\xB0. Count each leg as one rep."],["glute","Glute bridges","legs",15,"home","","lower","Glutes, hamstrings","Feet flat, drive through the heels, squeeze the glutes at the top for a second."],["wallsit","Wall sit","legs",40,"home","s","lower","Quads","Back flat on the wall, knees at 90\xB0. Hold steady and breathe."],["calf","Calf raises","legs",20,"home","","lower","Calves","Rise onto the balls of your feet, pause, lower slowly. Use a step for more range."],["bsquat","Barbell squat","legs",8,"gym","","lower","Quads, glutes, core","Bar on the upper back, brace, sit down between the hips. Use safety bars."],["deadlift","Deadlift","legs",6,"gym","","lower","Hamstrings, glutes, back","Bar over mid-foot, flat back, push the floor away. Never round the lower back."],["rdl","Romanian deadlift","legs",10,"gym","","lower","Hamstrings, glutes","Soft knees, push the hips back and slide the weight down your thighs, then stand tall."],["legpress","Leg press","legs",12,"gym","","lower","Quads, glutes","Lower until knees reach 90\xB0, don't lock the knees at the top."],["plank","Plank","legs",30,"home","s","core","Core, shoulders","Elbows under shoulders, body straight from head to heels. Squeeze glutes and abs."],["sideplank","Side plank","legs",20,"home","s","core","Obliques","Elbow under shoulder, hips lifted in a straight line. Count each side."],["crunch","Crunches","legs",20,"home","","core","Abs","Lift the shoulders, not the neck. Exhale on the way up."],["legraise","Leg raises","legs",12,"home","","core","Lower abs","Lower back pressed to the floor, lift straight legs slowly and lower with control."],["climbers","Mountain climbers","legs",20,"home","","core","Core, cardio","Plank position, drive knees toward the chest quickly. Hips stay low."],["burpees","Burpees","legs",10,"home","","core","Full body, cardio","Squat, jump back to plank, return, jump up. Steady pace beats sloppy speed."],["jacks","Jumping jacks","legs",40,"home","","core","Cardio","Light on the feet, arms fully overhead. A good warm-up."],["cablecrunch","Cable crunch","legs",15,"gym","","core","Abs","Kneel, rope by your head, curl the ribs toward the hips. Hips stay still."],["sprint100","Sprint 100 m","sprint",100,"any","m","core","Speed, cardio","Warm up first. Run at about 90% effort, walk back to recover."],["run1k","Run 1 km","sprint",1,"any","km","core","Endurance","Easy, conversational pace. Build distance before speed."]].map(([e,t,a,s,n,r,o,c,i])=>({id:"L-"+e,name:t,cat:a,r:s,place:n,region:o,mus:c,cue:i,...r?{unit:r}:{}})),Ue=new WeakMap;function K(e,t){let a=Ue.get(e);a||(a=new Map,Ue.set(e,a));let s=a.get(t);return s||(s=Ot(e,t),a.set(t,s)),s}function Ot(e,t){let a=e.circle,s=Oe(a),r=e.t[t],o=At(e,t),c=Dt(e,t),sk=r?.sk||{},l=c.map(d=>{let linked=Array.isArray(d.mots)&&d.mots.length?s.filter(f=>d.mots.includes(f.id)):s,anyLegacy=Object.entries(r?.t||{}).some(([k,v])=>k.startsWith(d.id+"|")&&v&&v[0]),isDone=anyLegacy||he(r,je(d.id,"_self")),hs=new Set(isDone?(linked.length?linked.map(f=>f.id):["_self"]):[]),isSk=!!sk[d.id];return{k:"t",id:d.id,title:d.name,at:d.at||"",sub:`${d.at?d.at+" \xB7 ":""}${d.min} min`,task:d,mots:linked,has:hs,skip:isSk,n:isDone?1:0,done:isDone||isSk}}),doneCnt=l.filter(x=>x.done).length;return{ds:t,free:o,rest:!!e.rest[t],people:s,targetIds:["_self"],tasks:c,plan:[],items:l,all:l.length,done:doneCnt,gymAll:0,gymDone:0,taskAll:l.length,taskDone:doneCnt}}function Nt(e,t){let a=0;for(let s=0,n=t;s<900;s++,n=I(n,-1)){let r=K(e,n);if(r.done>0)a++;else{if(n===t||r.all===0)continue;break}}return a}var Ma=(e,t)=>[...Array(7)].map((a,s)=>{let n=I(t,s-6),r=K(e,n);return{ds:n,all:r.all,done:r.done,p:r.all?Math.round(r.done/r.all*100):null}}),Ta=e=>e.slice(0,7),Ea=e=>{let[t,a]=e.split("-").map(Number);return a===1?`${t-1}-12`:`${t}-${String(a-1).padStart(2,"0")}`},jt=e=>{let[t,a]=e.split("-").map(Number);return a===12?`${t+1}-01`:`${t}-${String(a+1).padStart(2,"0")}`},Ca=e=>new Date(e+"-15T12:00:00Z").toLocaleDateString("en-GB",{month:"long",year:"numeric",timeZone:"UTC"}),It=e=>I(jt(e)+"-01",-1);function qt(e){return[...Object.entries(e.g),...Object.entries(e.t)].filter(([,t])=>Object.values(t?.t||{}).some(a=>a[0])).map(([t])=>t).sort()[0]||null}function Ba(e,t,a){let s=t+"-01",n=It(t),r=n<a?n:a,o=qt(e)||a,c=e.circle,i=Oe(c),l=new Map(i.map(u=>[u.id,{...u,need:0,done:0,sets:0,reps:0,km:0,taskTicks:0,minutes:0,days:new Set,fullDays:0}])),p=new Map,d=new Map(e.tasks.map(u=>[u.id,{id:u.id,name:u.name||"Task",ticks:0,need:0,minutes:0}])),f=[],x=new Set,k=0,E=0,m=0,w=0,C=0,D=0,B=0,G=0,ue=0,we=0,He=0,Je=0,$e=0,Ye=0;for(let u=s;u<=n;u=I(u,1)){let T=u>a,X=!!o&&u<o,g=T?null:K(e,u),$=0;if(!T){for(let[L,M]of Object.entries(e.g[u]?.t||{})){if(!M[0])continue;let[q,Z]=L.split("|"),O=Ie(e,Z),N=l.get(q);$++,x.add(u);let _=p.get(Z)||{id:Z,name:O?.name||"Removed exercise",sprint:H(O),sets:0,amount:0,unit:qe(O)};_.sets++;let j=+M[2]||0,Q=H(O)||M[3]?M[3]==="km"?j:j/1e3:0;Q||H(O)?(_.amount+=j,Je+=Q):(_.amount+=j,Ce(O)||(He+=j)),p.set(Z,_),we++,N&&(N.sets++,Q||H(O)?N.km+=Q:Ce(O)||(N.reps+=j),N.days.add(u))}for(let[L,M]of Object.entries(e.t[u]?.t||{})){if(!M[0])continue;let[q,Z]=L.split("|"),O=e.tasks.find(Q=>Q.id===q),N=l.get(Z);$++;let _=O?.min||0;$e++,Ye+=_;let j=d.get(q);j&&(j.ticks++,j.minutes+=_),N&&(N.taskTicks++,N.minutes+=_,N.days.add(u))}}let S=!T&&!X;if(S&&g.all){k++,C+=g.all,w+=Math.min(g.done,g.all),g.done>0&&E++,g.done>=g.all&&m++;for(let L of g.items){let ml=L.mots||i;for(let M of ml){let q=l.get(M.id);q&&(q.need++,L.done&&q.done++)}}for(let L of i){let M=l.get(L.id);g.items.length&&g.items.every(q=>!(q.mots||i).some(z=>z.id===L.id)||q.done)&&M.fullDays++}for(let L of g.tasks){let M=d.get(L.id);M&&(M.need+=1)}}S&&u!==a?g.done>0||$?(B++,D=Math.max(D,B),G=0):g.all&&(B=0,G++,G===2&&ue++):S&&u===a&&(g.done>0||$)&&(B++,D=Math.max(D,B)),f.push({date:u,future:T,pre:X,rest:!!e.rest[u],free:g?g.free&&!g.all:!1,all:g?.all||0,done:g?.done||0,any:$})}let Ge=[...l.values()].map(u=>({...u,days:u.days.size,rate:u.need?Math.round(u.done/u.need*100):null})),xt=Bt(c).map(u=>{let T=Ge.filter($=>u.mem.some(S=>S.id===$.id)),X=T.reduce(($,S)=>$+S.need,0),g=T.reduce(($,S)=>$+S.done,0);return{gi:u.gi,name:u.name,members:T,need:X,done:g,rate:X?Math.round(g/X*100):null,ticks:T.reduce(($,S)=>$+S.sets+S.taskTicks,0),minutes:T.reduce(($,S)=>$+S.minutes,0),reps:T.reduce(($,S)=>$+S.reps,0)}});return{month:t,first:s,end:n,upto:r,started:o,empty:!$e,calendar:f,days:{scheduled:k,active:E,full:m,rate:k?Math.round(E/k*100):null,best:D,doubles:ue},ticks:{done:w,need:C,rate:C?Math.round(w/C*100):null},gym:{days:x.size,sets:we,reps:He,km:Math.round(Je*100)/100,exercises:[...p.values()].sort((u,T)=>T.sets-u.sets)},tasks:{ticks:$e,minutes:Ye,list:[...d.values()].filter(u=>u.need||u.ticks)},people:Ge,groups:xt}}function Aa(e,t){let a=[],s=[];if(e.empty)return{good:a,attention:s};let n=t&&!t.empty;if(e.days.scheduled>=5&&(e.days.rate>=85?a.push(`You showed up on ${e.days.active} of ${e.days.scheduled} days.`):e.days.rate<60&&s.push(`You showed up on ${e.days.active} of ${e.days.scheduled} days.`)),e.days.doubles?s.push(`You missed two days in a row ${e.days.doubles} time${e.days.doubles>1?"s":""}. Never miss twice.`):e.days.scheduled>=7&&a.push("You never missed two days in a row."),e.days.best>=7&&a.push(`Best streak: ${e.days.best} days.`),n&&e.ticks.rate!=null&&t.ticks.rate!=null){let c=e.ticks.rate-t.ticks.rate;c>=10?a.push(`Completion up ${c} points from last month.`):c<=-10&&s.push(`Completion down ${-c} points from last month.`)}let r=e.people.filter(c=>c.rate!=null);if(r.length>=2&&e.ticks.need>=28){let c=[...r].sort((l,p)=>p.rate-l.rate)[0],i=[...r].sort((l,p)=>l.rate-p.rate)[0];c.rate-i.rate>=15?s.push(`${i.name} received ${i.rate}% of your dedications, ${c.name} ${c.rate}%.`):a.push("Your dedications were balanced across your motivators.")}let o=e.tasks.list.filter(c=>c.need>=14).sort((c,i)=>c.ticks/c.need-i.ticks/i.need)[0];return o&&o.ticks/o.need<.5&&s.push(`${o.name}: ${o.ticks} of ${o.need} done.`),{good:a,attention:s}}function Ft(e){let t={circle:null,ex:[],tasks:[],g:{},t:{},rest:{...e?.off||{}}},a=e?.rp||{},s=e?.tk||{};(a.m||[]).filter(n=>n&&n.i&&String(n.n||"").trim()).length&&(t.circle=ot({people:(a.m||[]).filter(n=>n&&n.i).map(n=>({id:n.i,name:n.n,g:Number.isInteger(n.g)?n.g:null}))}));for(let n of a.e||[])n&&n.i&&t.ex.push({id:String(n.i),name:ie(n.n)||"Exercise",cat:st[n.c]?n.c:"legs",r:+n.r||(n.c==="sprint"?100:10),...n.c==="sprint"?{unit:n.u==="km"?"km":"m"}:{}});for(let[n,r]of Object.entries(a.p||{}))/^\d{4}-\d{2}-\d{2}$/.test(n)&&(t.g[n]={id:n,p:(r?.e||[]).map(o=>({e:String(o.e),r:+o.r||0})),any:r?.any?1:0,pu:1e3,t:{}});for(let n of a.t||[]){if(!n?.d||!n.m||!n.e)continue;let r=t.g[n.d]||={id:n.d,p:[],any:0,pu:0,t:{}};r.t[Ne(n.m,n.e)]=[1,+n.at||1e3,+n.r||0,...n.u?[n.u]:[]]}for(let n of s.t||[])n&&n.i&&t.tasks.push({id:String(n.i),name:ie(n.n,60),min:Math.max(1,Math.min(180,+n.min||25)),at:/^\d{2}:\d{2}$/.test(n.at||"")?n.at:"",days:(n.days||[]).filter(r=>r>=0&&r<=6)});for(let n of s.k||[]){if(!n?.d||!n.t||!n.m)continue;let r=t.t[n.d]||={id:n.d,t:{}};r.t[je(n.t,n.m)]=[1,+n.at||1e3]}return t}var te="bc2",ct="bc_rtok",dt=new Set(["gday","tday"]),y=Fe(),Be=new Set,We=null,re=null,v={online:navigator.onLine,last:y.lastSync||0,error:""},le=0,me=null,Ke=-1,ve=!1;function Fe(){let e=n=>{try{let r=JSON.parse(localStorage.getItem(n));return r&&typeof r.items=="object"&&r.items&&Array.isArray(r.outbox)?r:null}catch{return null}},t=e(te);if(t)return t;let a=null;try{a=localStorage.getItem(te),a&&localStorage.setItem("bc2_damaged",a)}catch{}let s=a&&e("bc2_bak");try{s&&localStorage.setItem(te,JSON.stringify(s))}catch{}return s||zt()}function zt(){return{items:{},outbox:[],since:0,lastSync:0}}var fe=!1;function ut(){fe=!1;try{let e=JSON.stringify(y);localStorage.setItem(te,e),v.full&&(v.full=0,v.error="");let t=at();localStorage.getItem("bc2_bakd")!==t&&e.length<15e5&&(localStorage.setItem("bc2_bak",e),localStorage.setItem("bc2_bakd",t))}catch{v.full=1,v.error="This device's storage is full";try{localStorage.removeItem("bc2_bak"),localStorage.setItem(te,JSON.stringify(y)),v.full=0,v.error=""}catch{}}}function mt(){le++,!fe&&(fe=!0,queueMicrotask(ut))}addEventListener("pagehide",()=>{fe&&ut();try{let tk=ke();if(tk&&y.outbox&&y.outbox.length)fetch("/api/sync",{method:"POST",keepalive:!0,headers:{"content-type":"application/json",authorization:"Bearer "+tk},body:JSON.stringify({ops:y.outbox,since:y.since})}).catch(()=>{})}catch{}});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&Date.now()-_lastPushChk>18e5)xEnsurePush().catch(()=>{});if(document.visibilityState==="hidden"){fe&&ut();try{let tk=ke();if(tk&&y.outbox&&y.outbox.length)fetch("/api/sync",{method:"POST",keepalive:!0,headers:{"content-type":"application/json",authorization:"Bearer "+tk},body:JSON.stringify({ops:y.outbox,since:y.since})}).catch(()=>{})}catch{}}});var ae=()=>{ve||(ve=!0,queueMicrotask(()=>{ve=!1,Be.forEach(e=>{try{e()}catch(t){console.error(t)}})}))},U=e=>y.items[e]||={},ke=()=>{try{return localStorage.getItem(ct)}catch{return null}},xAnon=()=>{try{return localStorage.getItem("bc_anon")==="1"}catch{return!1}},ze=()=>!!ke()&&!xAnon(),pt=()=>({...v,pending:y.outbox.length,linked:ze()}),V=e=>Object.values(U(e)),z=(e,t)=>U(e)[t]||null;function pe(e){return Be.add(e),()=>Be.delete(e)}function A(e,t,a={}){let s=t.id||Mt(),n=z(e,s),r=a.seed?1e3:Math.max(Date.now(),(n?.u||0)+1),o=dt.has(e)&&a.seed?{...it(n,{...t,id:s}),id:s,u:Math.max(r,n?.u||0)}:{...t,id:s,u:r};return e==="dtask"&&!n&&!o.c&&(o.c=Date.now()),U(e)[s]=o,y.outbox=y.outbox.filter(c=>!(c.kind===e&&c.id===s)),y.outbox.push({kind:e,id:s,u:o.u,data:o}),mt(),ae(),Pt(),o}function Pt(){clearTimeout(We),We=setTimeout(J,200)}async function J(){if(re)return re;let e=ke();if(!e||!navigator.onLine){v.online=navigator.onLine,v.error="",ae();return}return re=(async()=>{try{for(let t=0;t<20;t++){let a=y.outbox.slice(0,250),s=await fetch("/api/sync",{method:"POST",cache:"no-store",headers:{"content-type":"application/json",authorization:"Bearer "+e},body:JSON.stringify({since:y.since,ops:a})});if(s.status===401){let an=xAnon();try{localStorage.removeItem(ct),localStorage.removeItem("bc_anon")}catch{}if(an){xRequeue();break}v.error="";break}if(!s.ok)throw new Error("s"+s.status);let n=await s.json();if(n.svc){v.svc=n.svc;try{let pu=JSON.parse(localStorage.getItem("bc_user")||"null")||{},nu={...pu,...(n.svc.name!==undefined?{name:n.svc.name}:{}),...(n.svc.email!==undefined?{email:n.svc.email}:{}),...(n.svc.avatar!==undefined?{avatar:n.svc.avatar}:{}),hasGoogle:!!n.svc.hasGoogle,hasPassword:!!n.svc.hasPassword,signedIn:!!n.svc.signedIn,primaryProvider:n.svc.primaryProvider,tier:n.svc.tier||"free",tierUntil:Number(n.svc.tierUntil||0),adFree:!!n.svc.adFree,maxTargets:Number(n.svc.maxTargets||1),ai:n.svc.ai||null,...(n.svc.shareSlug?{shareSlug:n.svc.shareSlug}:{}),...(typeof n.svc.shareEnabled==="boolean"?{shareEnabled:n.svc.shareEnabled}:{})};if(n.svc.shareSlug)localStorage.setItem("bc_share_slug",n.svc.shareSlug);if(typeof n.svc.shareEnabled==="boolean")localStorage.setItem("bc_share_en",n.svc.shareEnabled?"1":"0");localStorage.setItem("bc_user",JSON.stringify(nu));if(nu.tier==="premium"||nu.tier==="pro")document.querySelectorAll(".adzone").forEach(z0=>z0.remove());if(n.svc.avatar!==undefined&&n.svc.avatar!==b.data().avatar){b.st("avatar",n.svc.avatar),b.prof()}}catch{}}let r=new Set(a.map(o=>o.kind+"|"+o.id+"|"+o.u));y.outbox=y.outbox.filter(o=>!r.has(o.kind+"|"+o.id+"|"+o.u));for(let o of n.changes){let c=U(o.kind)[o.id],i=y.outbox.find(l=>l.kind===o.kind&&l.id===o.id);if(o.del){i||delete U(o.kind)[o.id];continue}if(dt.has(o.kind)&&c){let l={...it(c,o.data),id:o.id,u:Math.max(o.u,c.u||0)};U(o.kind)[o.id]=l,i&&(i.data=l);continue}i&&c&&c.u>o.u||(!c||o.u>=(c.u||0))&&(U(o.kind)[o.id]={...o.data,id:o.id,u:o.u})}if(y.since=n.more?n.changes.at(-1).srv:n.now,y.lastSync=Date.now(),v={...v,online:!0,last:y.lastSync,error:""},window.__bcSr=0,mt(),!n.more&&!y.outbox.length)break}}catch{v.error="",v.online=navigator.onLine;if(navigator.onLine){let b=[2e3,5e3,15e3,3e4,6e4],n=Math.min(window.__bcSr||0,b.length-1);window.__bcSr=n+1,clearTimeout(We),We=setTimeout(J,b[n])}}finally{re=null,ae()}})(),re}var Y=()=>z("prefs","prefs")||{rest:{}},_t=()=>ot(z("circle","circle")),xNC={people:[]};function se(){if(me&&Ke===le)return me;let e={},t={};for(let s of V("gday"))e[s.id]=s;for(let s of V("tday"))t[s.id]=s;let a={circle:_t(),ex:V("ex").filter(s=>!s.arch).sort((s,n)=>(s.o??0)-(n.o??0)||s.name.localeCompare(n.name)),exAll:V("ex"),tasks:V("dtask").sort((s,n)=>(s.at||"99:99").localeCompare(n.at||"99:99")||(s.o??0)-(n.o??0)),g:e,t,rest:Y().rest||{},free:Number.isInteger(Y().free)?Y().free:6,reminders:V("reminder").filter(s=>!s.arch).sort((s,n)=>(s.at||"99:99").localeCompare(n.at||"99:99")),wsched:Object.fromEntries(V("wsched").filter(s=>!s.arch&&Number.isInteger(s.day)).map(s=>[s.day,s]))};return me=Object.freeze(a),Ke=le,me}function Ht(){let e;try{e=JSON.parse(localStorage.getItem("bc1")||"null")}catch{e=null}if(!e)return;let t=JSON.stringify([(e.rp?.t||[]).length,(e.tk?.k||[]).length,(e.rp?.m||[]).length,(e.tk?.t||[]).length,(e.rp?.e||[]).length]),a;try{a=localStorage.getItem("bc_import9")}catch{}if(a===t)return;let s=Ft(e);s.circle&&!z("circle","circle")&&A("circle",s.circle,{seed:!0}),s.ex.forEach((r,o)=>{z("ex",r.id)||A("ex",{...r,o},{seed:!0})}),s.tasks.forEach((r,o)=>{z("dtask",r.id)||A("dtask",{...r,o},{seed:!0})});for(let r of Object.values(s.g))A("gday",r,{seed:!0});for(let r of Object.values(s.t))A("tday",r,{seed:!0});let n=Y();Object.keys(s.rest).length&&!Object.keys(n.rest||{}).length&&A("prefs",{...n,id:"prefs",rest:s.rest},{seed:!n.u});try{localStorage.setItem("bc_import9",t)}catch{}}addEventListener("online",()=>{v.online=!0,window.__bcSr=0,J()});addEventListener("offline",()=>{v.online=!1,ae()});addEventListener("focus",()=>J());addEventListener("pageshow",()=>J());document.addEventListener("visibilitychange",()=>{document.hidden||J()});addEventListener("storage",e=>{e.key===te&&(y=Fe(),le++,ae())});document.addEventListener("prerenderingchange",()=>{y=Fe(),le++,ae(),J()});setInterval(()=>{document.hidden||J()},6e4);async function Da(){let e=ke();if(!e)return{ok:!1,err:"This device is not connected to Telegram yet."};try{let t=await fetch("/api/notify-test",{method:"POST",headers:{authorization:"Bearer "+e}}),a=await t.json();return t.ok?a:{ok:!1,err:a.error||"Couldn\u2019t send a test right now. Try again in a moment."}}catch{return{ok:!1,err:navigator.onLine?"Couldn\u2019t send a test right now. Try again in a moment.":"Connect to the internet to send a test."}}}var ht=["b","l","d"],Jt={b:"Breakfast",l:"Lunch",d:"Dinner"},La={booked:"Booked",skipped:"Skipped",none:"Not needed"},Se={on:!1,need:{},remind:"20:00",warn:"23:00"},Re=e=>/^\d{2}:\d{2}$/.test(e||"")?e:null;function Yt(e){let t={...Se,...e?.meals||{}},a={};for(let s=0;s<7;s++)a[s]=ht.filter(n=>(t.need?.[s]||[]).includes(n));return{on:!!t.on,need:a,remind:Re(t.remind)||Se.remind,warn:Re(t.warn)||Se.warn,setup:!!e?.meals}}var Gt=(e,t)=>e.need[tt(t)]||[];function Ut(e,t,a){let s=t?.s||{},n=Gt(e,a),r=n.filter(o=>!s[o]);return{date:a,needed:n,s,pending:r,booked:ht.filter(o=>s[o]==="booked"),done:n.length>0&&!r.length}}var Wt=e=>e.map(t=>Jt[t].toLowerCase()).join(e.length===2?" and ":", ");function Oa(e,t,a,s){let n={...e?.s||{}};return s?n[a]=s:delete n[a],{...e||{},id:t,date:t,s:n}}var Kt={tasks:!0,gym:!0,gymAt:"17:00",miss:!0,due:!0},Rt=e=>({...Kt,...e?.nudge||{}});function Xt(e,t,a,s,n){
  let r=Rt(t),o=[],c=K(e,s),ts=xTaskStates(e,s);
  for(let ms of ts.missed.slice(0,3)){
    o.push({id:`${ms.kind}-${ms.id}-${ms.date}`,kind:"miss",text:`${ms.kind==="overdue"?"Overdue":"Missed"}: ${ms.title} (${ms.label})`,href:"/"});
  }
  if(r.tasks)for(let i of c.items.filter(l=>l.k==="t"&&l.at&&l.at<=n&&!l.done).slice(-2)){
    o.push({id:`task-${i.id}-${s}`,kind:"task",text:`Due now (${i.at}): ${i.title}`,href:"/"});
  }
  for(let rm of (e.reminders||[]).filter(l=>!l.arch&&l.title&&l.at)){
    let dueToday=((rm.days||[]).includes(tt(s))||rm.on===s)&&(!rm.from||rm.from<=s)&&(!rm.until||s<=rm.until);
    if(dueToday&&rm.at<=n)o.push({id:`rem-${rm.id}-${s}`,kind:"rem",text:`Reminder (${rm.at}): ${rm.title}`,href:"/settings#reminders"});
  }
  if(r.due!==!1)for(let i of (e.tasks||[]).filter(l=>!l.arch&&l.name&&(l.due===s||l.due===I(s,1)))){
    if(i.due===s&&c.items.find(l=>l.k==="t"&&l.id===i.id)?.done)continue;
    o.push({id:`due-${i.id}-${s}`,kind:"due",text:`${i.due===s?"Due today":"Due tomorrow"}: ${i.name}`,href:"/plan"});
  }
  return o.slice(0,8);
}
var W=[{key:"pebble",name:"Pebble",days:1,line:"Every streak starts with one stone.",c:["#9EF0C6","#2FA36B","#0B5A3C"]},{key:"sprout",name:"Sprout",days:3,line:"Three days. Something is growing.",c:["#C8F59E","#5DBB3F","#2E6E1F"]},{key:"drop",name:"Drop",days:7,line:"A full week. You keep the flow going.",c:["#9FE7F0","#2BA8B5","#0E5C66"]},{key:"gem",name:"Gem",days:14,line:"Two weeks of pressure make a gem.",c:["#FFE9A8","#E9B92F","#8A6A0C"]},{key:"comet",name:"Comet",days:21,line:"Three weeks. Nothing slows you down.",c:["#FFC2A3","#F07A45","#8E3412"]},{key:"summit",name:"Summit",days:30,line:"A month at the top. Look how far you climbed.",c:["#B9C6FF","#5A6FE0","#232F86"]},{key:"crown",name:"Crown",days:60,line:"Two months. You rule your days.",c:["#F3C8FF","#B45AE0","#5B1E80"]}],Zt=0,xe={pebble:'<path d="M60 22c24 0 40 15 40 38s-16 40-40 40-40-15-40-38 16-40 40-40z"/>',sprout:'<path d="M60 30c23 0 38 16 38 37s-15 36-38 36-38-15-38-36 15-37 38-37z"/><path d="M60 32c-2-10 2-18 12-22 4 9 0 18-12 22zM60 32c-1-8-7-13-15-13-1 8 5 13 15 13z"/>',drop:'<path d="M60 14c8 16 36 36 36 58a36 36 0 01-72 0c0-22 28-42 36-58z"/>',gem:'<path d="M38 24h44l18 24-40 56-40-56z" stroke-linejoin="round" stroke-width="10"/>',comet:'<circle cx="66" cy="62" r="34"/><path d="M36 52C22 46 12 36 8 26c14 4 26 12 34 20zM34 70c-16 2-26 0-32-6 12-4 22-4 32-2z"/>',summit:'<path d="M18 100L52 34c4-8 12-8 16 0l34 66c2 5-1 8-6 8H24c-5 0-8-3-6-8z" stroke-linejoin="round" stroke-width="8"/>',crown:'<path d="M60 40c24 0 40 14 40 34s-16 32-40 32-40-12-40-32 16-34 40-34z"/><path d="M36 42l6-26 12 14 6-18 6 18 12-14 6 26z" stroke-linejoin="round" stroke-width="4"/>'},Qt={pebble:[60,64],sprout:[60,70],drop:[60,76],gem:[60,56],comet:[66,64],summit:[60,78],crown:[60,76]};function Ae(e,t=64,a=!1,s="happy"){let map={pebble:"calm",sprout:"happy",drop:"happy",gem:"fire",comet:"fire",summit:"legend",crown:"legend"};let st=s==="sleepy"?"worried":a?"calm":(map[e]||"calm");return`<span class="stk-badge${a?" locked":""}" style="width:${t}px;height:${t}px"><img src="/icons/stage/${st}.svg?v=217" width="${t}" height="${t}" alt="" loading="eager"></span>`}function ft(e){let t=null,a=W[0];for(let s of W)if(e>=s.days)t=s;else{a=s;break}return t===W.at(-1)&&(a=null),{cur:t,next:a}}var P={client:"ca-pub-2018487631294775",units:{inarticle:"2524053416",autorelaxed:"2524053416",infeedKey:""},places:{today:"inarticle",progress:"inarticle"},graceDays:1},ge="bc_consent",gt="bc_adskip",yt="bc_premium",bt=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),Vt=e=>(document.cookie.split("; ").find(t=>t.startsWith(e+"="))||"").split("=")[1]||"",ea=(e,t)=>{document.cookie=`${e}=${t}; Max-Age=${180*86400}; Path=/; SameSite=Lax${location.protocol==="https:"?"; Secure":""}`},ne=(e,t)=>{try{if(t===void 0)return localStorage.getItem(e);t===null?localStorage.removeItem(e):localStorage.setItem(e,t)}catch{}return null},kt=()=>Vt(ge)||ne(ge)||"",ta=e=>{ea(ge,e),ne(ge,e)},xGetTier=()=>{try{let u=JSON.parse(localStorage.getItem("bc_user")||"null");let t=String(u?.tier||"free").toLowerCase();let until=Number(u?.tierUntil||0);if((t==="premium"||t==="pro")&&(!until||until>Date.now()))return t}catch{}return"free"},Pe=()=>xGetTier()!=="free",aa=()=>ne(gt)===bt(),sa=()=>ne(gt,bt()),wt=e=>({id:P.units.inarticle,fmt:"inarticle"}),na=()=>Object.keys(P.places).some(e=>wt());async function oa(e){let t=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e));return[...new Uint8Array(t)].map(a=>a.toString(16).padStart(2,"0")).join("").slice(0,24)}async function ra(e){let t=String(e||"").trim().toUpperCase().replace(/\s+/g,"");if(!t)return null;let a=await oa(t);return P.premium.codes.includes(a)?(ne(yt,JSON.stringify({h:a,at:Date.now()})),{h:a,at:Date.now()}):null}var Me=null,ye=()=>{try{return/^android-app:\/\//.test(document.referrer)&&sessionStorage.setItem("bc_play","1"),sessionStorage.getItem("bc_play")==="1"}catch{return!1}};ye();function ia(){return Me||(Me=new Promise(e=>{kt()!=="p"&&(window.adsbygoogle=window.adsbygoogle||[],window.adsbygoogle.requestNonPersonalizedAds=1);if(document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'))return e();let t=document.createElement("script");t.async=!0,t.crossOrigin="anonymous",t.onload=e,t.onerror=e,t.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(P.client)}`,document.head.appendChild(t)}),Me)}function la(e,t){let slot=t.id||P.units.autorelaxed,a=`class="adsbygoogle adfill" data-ad-client="${P.client}" data-ad-slot="${slot}"`;e.innerHTML=t.fmt==="infeed"?`<ins ${a} style="display:block" data-ad-format="fluid" data-ad-layout-key="${P.units.infeedKey}"></ins>`:t.fmt==="display"?`<ins ${a} style="display:block" data-ad-format="auto" data-full-width-responsive="true"></ins>`:`<ins ${a} style="display:block" data-ad-format="autorelaxed"></ins>`;let ins=e.querySelector("ins.adsbygoogle");if(ins&&!ins.dataset.pushed){ins.dataset.pushed="1";try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{}}}var xAdCache=null,xAdCacheAt=0,xAdBusy=()=>!!document.querySelector("#bobo[open],#sheet[open],.onb[open],#qa");async function xAdFetch(pl){if(xAdCache&&Date.now()-xAdCacheAt<3e5)return xAdCache;try{let tok=ke(),r=await fetch("/api/ads/config"+(pl?"?placement="+encodeURIComponent(pl):""),{cache:"no-store",headers:tok?{authorization:"Bearer "+tok}:{}});if(r.ok){xAdCache=await r.json(),xAdCacheAt=Date.now();return xAdCache}}catch{}return null}function xAdFreqOk(caps){try{let d=bt(),f=JSON.parse(ne("bc_adfreq")||"{}");f.d!==d&&(f={d,n:0,last:0});let ss=JSON.parse(sessionStorage.getItem("bc_adsess")||"{}");ss.n=ss.n||0;if(caps.maxPerDay>0&&f.n>=caps.maxPerDay)return!1;if(caps.maxPerSession>0&&ss.n>=caps.maxPerSession)return!1;if(caps.minIntervalSec>0&&f.last&&Date.now()-f.last<caps.minIntervalSec*1e3)return!1;return!0}catch{return!0}}function xAdMark(cid){try{let d=bt(),f=JSON.parse(ne("bc_adfreq")||"{}");f.d!==d&&(f={d,n:0,last:0});f.n++,f.last=Date.now(),ne("bc_adfreq",JSON.stringify(f));let ss=JSON.parse(sessionStorage.getItem("bc_adsess")||"{}");ss.n=(ss.n||0)+1,ss.seen=[...(ss.seen||[]),cid].slice(-10),sessionStorage.setItem("bc_adsess",JSON.stringify(ss))}catch{}}function xAdTrack(cid,pl,ev,vid){try{fetch("/api/ads/event",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({campaignId:cid,placement:pl,event:ev,screenClass:innerWidth>=1e3?"desktop":"mobile",viewId:vid})}).catch(()=>{})}catch{}}function ca(e,{prefs:t,start:a,onAsk:s,onPremium:n,keys:r}){let o={show(){}},pl=e;if(document.querySelectorAll(".adzone").forEach(z0=>z0.remove()),!["today","progress"].includes(pl)||Pe()||aa()||xAdBusy()||(Date.now()-new Date((a||"2000-01-01")+"T00:00:00"))/864e5<P.graceDays)return o;if(!kt())return s&&setTimeout(s,1200),o;let l=document.createElement("aside");l.className="adzone wait",l.setAttribute("aria-label","Sponsored"),l.innerHTML='<div class="adcard adcard-v3"><div class="adh"><small class="adtag">Sponsored</small><span><button class="lnk sub" data-adprem>Go ad-free + Paid AI \u2192</button><button class="adx" data-adskip aria-label="Hide ads for today"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></div><div class="adbox"></div></div>';let p=!0,d=!1,mounted=!1,vid=Mt()+Mt(),f=()=>{d=!0,l.classList.remove("wait"),l.hidden=!p||xAdBusy()},x=()=>{d||l.remove()};l.querySelector("[data-adskip]").onclick=()=>{sa(),l.remove()},l.querySelector("[data-adprem]").onclick=()=>n&&n(),o.show=k=>{p=k,mounted&&(l.hidden=!k||xAdBusy())},xAdFetch(pl).then(cfg=>{if(!p||xAdBusy())return;let camps=cfg?cfg.eligible&&cfg.enabled?cfg.campaigns.filter(c0=>c0.placements.includes(pl)):[]:[{id:"adsense-default",kind:"adsense",format:"inarticle",client_id:P.client,slot_id:P.units.inarticle}];let caps=cfg?.caps||{maxPerDay:6,maxPerSession:3,minIntervalSec:180,graceDays:1};if(!camps.length||!xAdFreqOk(caps))return;let seen=[];try{seen=JSON.parse(sessionStorage.getItem("bc_adsess")||"{}").seen||[]}catch{}let camp=camps.find(c0=>!seen.includes(c0.id))||camps[0];if(!document.getElementById("mn")||document.querySelector(".adzone"))return;mounted=!0,l.className=`adzone f-${camp.format||"inarticle"}`,document.getElementById("mn").after(l);let box=l.querySelector(".adbox"),trackImp=()=>{let io=new IntersectionObserver(es=>{es.some(en=>en.isIntersecting)&&(io.disconnect(),xAdMark(camp.id),xAdTrack(camp.id,pl,"impression",vid))},{threshold:.5});io.observe(l)};if(camp.kind==="direct"){camp.sponsor&&(l.querySelector(".adtag").textContent="Sponsored \xB7 "+camp.sponsor);let safeUrl=/^https:\/\//i.test(camp.cta_url||"")?camp.cta_url:"";box.innerHTML=`<div class="adspons"><div><b>${h(camp.headline||camp.name)}</b><p>${h(camp.body||"")}</p></div>${safeUrl?`<a class="btn sm" href="${h(safeUrl)}" target="_blank" rel="noopener sponsored" data-adclk>${h(camp.cta_text||"Learn more")}</a>`:""}</div>`,box.querySelector("[data-adclk]")?.addEventListener("click",()=>xAdTrack(camp.id,pl,"click",vid)),f(),trackImp();return}ia().then(()=>{la(box,{id:camp.slot_id||P.units.inarticle,fmt:camp.format||"inarticle"});let E=box.querySelector("ins"),m=()=>{let w=E.getAttribute("data-ad-status");w==="filled"?(f(),trackImp()):w==="unfilled"&&x()};new MutationObserver(m).observe(E,{attributes:!0,attributeFilter:["data-ad-status"]}),setTimeout(()=>{d||(E.querySelector("iframe")&&E.offsetHeight>20?(f(),trackImp()):x())},9e3),l.hidden=!1})});return o}var b=window.BC,{$:Te,$$:Na,E:h,ico:ee,buzz:$t}=b,ce=()=>at(),Xe=[["calm","Calm",0,"Every streak starts with one day."],["happy","Spark",3,"3 days in a row"],["fire","On fire",7,"7 days in a row"],["legend","Legend",30,"30 days in a row"]];function _e(e,t=ce()){let a=Nt(e,t),s=0;for(let o=1;o<30;o++){let c=I(t,-o),i=K(e,c);if(!(i.rest||!i.all))if(i.done===0)s++;else break}let n=[...Xe].reverse().find(o=>a>=o[2])||Xe[0],r=s>=3?"sad":s>=1&&a===0?"worried":n[0];return{sk:a,miss:s,mood:r,level:n}}function Ze(){try{b.setMood(_e(se()).mood)}catch{}}const SHARE_FORMATS={
  ig_feed:{id:"ig_feed",plat:"ig",label:"4:5 Feed",title:"Instagram Feed",ratio:"4:5",dims:[1080,1350],file:"boringo-feed.png",dest:"https://www.instagram.com/"},
  ig_story:{id:"ig_story",plat:"ig",label:"9:16 Story",title:"Instagram Story",ratio:"9:16",dims:[1080,1920],file:"boringo-story.png",dest:"https://www.instagram.com/"},
  x:{id:"x",plat:"x",label:"16:9 X",title:"X / Twitter",ratio:"16:9",dims:[1200,675],file:"boringo-x.png",dest:"https://x.com/intent/post"},
  wa_portrait:{id:"wa_portrait",plat:"wa",label:"4:5 WhatsApp",title:"WhatsApp (4:5)",ratio:"4:5",dims:[1080,1350],file:"boringo-whatsapp.png",dest:"https://wa.me/"},
  wa_square:{id:"wa_square",plat:"wa",label:"1:1 Square",title:"WhatsApp (1:1)",ratio:"1:1",dims:[1080,1080],file:"boringo-square.png",dest:"https://wa.me/"},
};
const SHARE_STYLES={
  ring:{id:"ring",label:"Ring"},
  glass:{id:"glass",label:"Glass"},
  editorial:{id:"editorial",label:"Editorial"},
};
const SHARE_PRESETS=[
  {id:"confident",label:"Proud",text:"Keeping the promises I made to myself. Small actions, every day."},
  {id:"milestone",label:"Milestone",text:"One day at a time. Showing up and building steady momentum."},
  {id:"casual",label:"Simple",text:"Not perfect, just consistent. Showing up daily."},
  {id:"curiosity",label:"Spark",text:"Something changes when you stop promising and start keeping your word."},
];
const PLAT_IC={
  ig:'<svg class="ic pic-ig" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  x:'<svg class="ic pic-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 3H22l-6.8 7.8L23 21h-6.1l-4.8-6.3L6.6 21H3.4l7.3-8.3L3.1 3h6.2l4.3 5.7L18.9 3zm-1.1 16.2h1.7L8.4 4.7H6.6l11.2 14.5z" fill="currentColor" stroke="none"/></svg>',
  wa:'<svg class="ic pic-wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 01-12.5 7.5L3.5 20.5l1.3-4.3a8.5 8.5 0 1115.7-4.5z"/><path d="M9.2 8.7c-.2 0-.5.1-.7.4-.2.3-.7.8-.7 1.8s.7 2 1 2.4c.3.4 1.5 2.4 3.7 3.2 1.8.7 2.2.6 2.6.5.4 0 1.2-.5 1.4-1 .2-.5.2-.9.1-1-.1-.1-.3-.2-.7-.4l-1.3-.6c-.2-.1-.3-.1-.5.1l-.6.8c-.1.1-.2.2-.4.1-.2-.1-.9-.3-1.7-1a6.4 6.4 0 01-1.2-1.5c-.1-.2 0-.3.1-.4l.4-.5c.1-.1.1-.3 0-.4l-.6-1.4c-.1-.3-.3-.3-.5-.3z" fill="currentColor" stroke="none"/></svg>',
};
function _shareAvPref(){try{return localStorage.getItem("bc_share_av")!=="0"}catch{return!0}}
function _shareEnPref(){try{return localStorage.getItem("bc_share_en")!=="0"}catch{return!0}}
function xSharePrefs(){
  let fmt="ig_feed",style="ring",preset=0,customMsg="",slug="";
  let isFree=xGetTier()==="free";
  try{
    let sf=localStorage.getItem("bc_share_fmt")||"ig_feed";
    if(SHARE_FORMATS[sf])fmt=sf;
    let ss=localStorage.getItem("bc_share_style")||"ring";
    if(SHARE_STYLES[ss])style=ss;
    if(isFree)style="ring";
    let sp=parseInt(localStorage.getItem("bc_share_preset")||"0",10);
    if(sp>=0&&sp<SHARE_PRESETS.length)preset=sp;
    customMsg=localStorage.getItem("bc_share_msg")||"";
    slug=localStorage.getItem("bc_share_slug")||xAuthInfo()?.shareSlug||"";
  }catch{}
  return{fmt,style,preset,customMsg,showPhoto:_shareAvPref(),enabled:_shareEnPref(),slug,formats:SHARE_FORMATS,styles:SHARE_STYLES,presets:SHARE_PRESETS};
}
function xSaveSharePrefs(patch={}){
  try{
    if(patch.fmt&&SHARE_FORMATS[patch.fmt])localStorage.setItem("bc_share_fmt",patch.fmt);
    if(patch.style&&SHARE_STYLES[patch.style])localStorage.setItem("bc_share_style",patch.style);
    if(typeof patch.preset==="number"&&patch.preset>=0&&patch.preset<SHARE_PRESETS.length)localStorage.setItem("bc_share_preset",String(patch.preset));
    if(typeof patch.customMsg==="string"){patch.customMsg.trim()?localStorage.setItem("bc_share_msg",patch.customMsg.trim().slice(0,220)):localStorage.removeItem("bc_share_msg")}
    if(typeof patch.showPhoto==="boolean")localStorage.setItem("bc_share_av",patch.showPhoto?"1":"0");
    if(typeof patch.enabled==="boolean")localStorage.setItem("bc_share_en",patch.enabled?"1":"0");
  }catch{}
  return xSharePrefs();
}
function _shareAvData(){let av=b.g("avatar","")||xAuthInfo()?.avatar||"";let ok=/^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(av);let nm=(b.g("name","")||xAuthInfo()?.name||"").trim();if(nm==="This device")nm="";return{av:ok?av:"",nm}}
function _positiveStage(sk){return sk>=30?"legend":sk>=7?"fire":sk>=3?"happy":"calm"}
function _stageMeta(st){return{calm:["Calm","Small steps, steady rhythm."],happy:["Spark","Three days steady."],fire:["Momentum","A full week locked in."],legend:["Steady","Thirty days strong."]}[st]||["Calm","Small steps, steady rhythm."]}
function _achievementBadge(sk,activeDays,bestSk){
  if(sk===1)return{badge:"DAY ONE",defMsg:"Day one done. Showing up starts with one honest tick."};
  if(activeDays>=7)return{badge:"FULL WEEK",defMsg:"Seven days out of seven. Quietly keeping promises."};
  if(sk>=bestSk&&sk>=3)return{badge:"PERSONAL BEST",defMsg:`New personal best: ${sk} days steady.`};
  if(sk>=7)return{badge:`${sk}-DAY STREAK`,defMsg:`${sk} days steady. Consistency is compounding.`};
  return{badge:"SHOWING UP",defMsg:"Not chasing perfection — just showing up daily."};
}
function _shortQuote(txt,fallback){let raw=String(txt||"").replace(/\s+/g," ").trim();if(!raw)return fallback;if(raw.length<=86)return raw;let cut=raw.slice(0,83);let sp=cut.lastIndexOf(" ");return(sp>44?cut.slice(0,sp):cut)+"\u2026"}
function _buildShareData(opts){
  let S0=se(),e=_e(S0),td=at(),wk=Ma(S0,td);
  let doneDays=wk.filter(x=>x.p!==null&&x.p>0);
  let planned=wk.filter(x=>x.p!==null).length;
  let wp=doneDays.length?Math.round(wk.reduce((a,x)=>a+(x.p||0),0)/Math.max(1,planned)):0;
  let bestSk=Math.max(e.best||0,e.sk||0);
  let stKey=_positiveStage(e.sk);
  let [,stLine]=_stageMeta(stKey);
  let ach=_achievementBadge(e.sk,doneDays.length,bestSk);
  let ds=["S","M","T","W","T","F","S"];
  let dots=wk.map(x=>({d:ds[new Date(x.ds+"T12:00:00Z").getUTCDay()],s:x.p>=100?2:x.p!==null&&x.p>0?1:0}));
  let {av,nm}=_shareAvData();
  let pr=xSharePrefs();
  let showPhoto=opts&&typeof opts.showPhoto==="boolean"?opts.showPhoto:pr.showPhoto;
  let style=opts&&opts.style&&SHARE_STYLES[opts.style]?opts.style:pr.style;
  let msgText=opts&&typeof opts.message==="string"?opts.message:(pr.customMsg||ach.defMsg||SHARE_PRESETS[pr.preset].text);
  let tagline=_shortQuote(msgText,e.sk>0?ach.defMsg:stLine);
  return{sk:e.sk,bestSk,wp,activeDays:doneDays.length,dots,stage:stKey,stageName:ach.badge,badge:ach.badge,tagline,message:msgText,defaultMsg:ach.defMsg,displayName:nm,avatarUrl:av,showPhoto:!!showPhoto,style};
}
function _loadCardImg(src,cors){return new Promise(res=>{if(!src)return res(null);let im=new Image;cors&&(im.crossOrigin="anonymous"),im.onload=()=>res(im),im.onerror=()=>res(null),im.src=src})}
function _roundRect(c,x,y,w,h,r){c.beginPath(),c.roundRect(x,y,w,h,r)}
function _drawCoverCircle(c,im,cx,cy,rad,ringColor="#D6FF00",ringW=0){
  let iw=im.naturalWidth||im.width||1,ih=im.naturalHeight||im.height||1,sq=Math.min(iw,ih),sx=(iw-sq)/2,sy=(ih-sq)/2;
  c.save(),c.beginPath(),c.arc(cx,cy,rad,0,Math.PI*2),c.clip(),c.fillStyle="#11150D",c.fillRect(cx-rad,cy-rad,rad*2,rad*2),c.drawImage(im,sx,sy,sq,sq,cx-rad,cy-rad,rad*2,rad*2),c.restore();
  c.beginPath(),c.arc(cx,cy,rad,0,Math.PI*2),c.lineWidth=ringW||Math.max(3,rad*.075),c.strokeStyle=ringColor,c.stroke();
}
function _drawBoringoFallback(c,cx,cy,rad){
  c.save(),c.beginPath(),c.arc(cx,cy,rad,0,Math.PI*2),c.fillStyle="#D6FF00",c.fill(),c.lineWidth=Math.max(2,rad*.07),c.strokeStyle="#0A0B0A",c.stroke();
  c.fillStyle="#0A0B0A";let ey=cy-rad*.04,ew=rad*.22,eh=rad*.3;
  c.beginPath(),c.roundRect(cx-rad*.36,ey-eh*.5,ew,eh,ew*.45),c.roundRect(cx+rad*.14,ey-eh*.5,ew,eh,ew*.45),c.fill(),c.restore();
}
function _wrapLines(c,txt,maxW,maxLines=2){
  let words=String(txt||"").split(/\s+/).filter(Boolean),lines=[],cur="";
  for(let w of words){let t=cur?cur+" "+w:w;if(c.measureText(t).width<=maxW)cur=t;else{if(cur)lines.push(cur);cur=w;if(lines.length>=maxLines)break}}
  if(cur&&lines.length<maxLines)lines.push(cur);
  if(lines.length===maxLines&&words.length&&lines.join(" ").length<words.join(" ").length-2){lines[maxLines-1]=lines[maxLines-1].replace(/[.,;:!?]*$/,"")+"\u2026"}
  return lines;
}
function _fitText(c,txt,maxW,font,minSize){let sz=parseFloat(/([\d.]+)px/.exec(font)?.[1]||32),cur=sz;for(;cur>=minSize;cur-=2){c.font=font.replace(/[\d.]+px/,cur+"px");if(c.measureText(txt).width<=maxW)return cur}return minSize}
function _drawBrandLockup(c,brandIm,x,y,size,textColor="#F4F6F0"){
  if(brandIm){
    c.save();_roundRect(c,x,y-size*.78,size,size,size*.28);c.clip();c.drawImage(brandIm,x,y-size*.78,size,size);c.restore();
  }else _drawBoringoFallback(c,x+size/2,y-size*.28,size*.48);
  c.textAlign="left",c.fillStyle=textColor,c.font=`800 ${Math.round(size*.56)}px "Manrope",system-ui,sans-serif`;
  c.fillText("BORINGO",x+size+size*.32,y-size*.12);
}
function _drawBadgePill(c,label,x,y,align="left",fill="rgba(214,255,0,.14)",stroke="rgba(214,255,0,.55)",fg="#D6FF00",h=48,fs=20){
  c.font=`800 ${fs}px "Manrope",system-ui,sans-serif`;
  let tw=Math.ceil(c.measureText(label).width),pw=tw+44;
  let px=align==="right"?x-pw:align==="center"?x-pw/2:x;
  _roundRect(c,px,y,pw,h,h/2);c.fillStyle=fill,c.fill();if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
  c.textAlign="center",c.fillStyle=fg,c.fillText(label,px+pw/2,y+h/2+fs*.35);
  return pw;
}
function _drawWeekStrip(c,dots,x,y,totalW,h,style="pill"){
  let gap=Math.max(10,Math.round(totalW*.022)),dw=(totalW-gap*6)/7;
  dots.forEach((d0,idx)=>{
    let bx=x+idx*(dw+gap),full=d0.s===2,lit=d0.s===1;
    if(style==="dot"){
      let cx=bx+dw/2,cy=y+h/2,r=Math.min(dw,h)*.44;
      c.beginPath(),c.arc(cx,cy,r,0,Math.PI*2);
      c.fillStyle=full?"#D6FF00":lit?"rgba(214,255,0,.38)":"rgba(255,255,255,.07)";c.fill();
      c.lineWidth=2;c.strokeStyle=full?"#D6FF00":lit?"rgba(214,255,0,.7)":"rgba(255,255,255,.16)";c.stroke();
      c.textAlign="center",c.fillStyle=full?"#0A0B0A":"#E6ECE0",c.font=`800 ${Math.round(r*.72)}px "Manrope",system-ui,sans-serif`;
      c.fillText(d0.d,cx,cy+r*.25);
    }else{
      _roundRect(c,bx,y,dw,h,Math.min(20,h*.34));
      c.fillStyle=full?"#D6FF00":lit?"rgba(214,255,0,.34)":"rgba(255,255,255,.07)";c.fill();
      c.lineWidth=2;c.strokeStyle=full?"#D6FF00":lit?"rgba(214,255,0,.6)":"rgba(255,255,255,.14)";c.stroke();
      c.textAlign="center",c.fillStyle=full?"#0A0B0A":"#E6ECE0",c.font=`800 ${Math.round(Math.min(dw,h)*.34)}px "Manrope",system-ui,sans-serif`;
      c.fillText(d0.d,bx+dw/2,y+h/2+Math.min(dw,h)*.12);
    }
  });
}
async function renderStreakCardCanvas(data,format="ig_feed",targetCv=null,styleOverride=null){
  try{await document.fonts?.ready}catch{}
  let norm={feed:"ig_feed",story:"ig_story",square:"wa_square",og:"og",ig_feed:"ig_feed",ig_story:"ig_story",x:"x",wa_portrait:"wa_portrait",wa_square:"wa_square"}[format]||"ig_feed";
  let style=(styleOverride&&SHARE_STYLES[styleOverride])?styleOverride:(data.style&&SHARE_STYLES[data.style])?data.style:"ring";
  let dims=norm==="og"?[1200,630]:(SHARE_FORMATS[norm]?.dims||[1080,1350]);
  let [W,H]=dims,cv=targetCv||document.createElement("canvas");
  cv.width=W,cv.height=H;
  let c=cv.getContext("2d");
  let isLand=norm==="x"||norm==="og",isStory=norm==="ig_story",isSq=norm==="wa_square";
  let showAv=!!data.showPhoto;
  let [avIm,brandIm]=await Promise.all([
    showAv&&data.avatarUrl?_loadCardImg(data.avatarUrl,/^https:\/\//i.test(data.avatarUrl)):Promise.resolve(null),
    _loadCardImg("/icons/icon-192.png?v=217",!1),
  ]);
  // ON + user photo -> photo; ON + no photo -> Boringo mascot icon; OFF -> draw NOTHING
  let drawId=(cx,cy,rad,ring="#D6FF00",rw=0)=>{
    if(!showAv)return;
    if(avIm)_drawCoverCircle(c,avIm,cx,cy,rad,ring,rw);
    else if(brandIm)_drawCoverCircle(c,brandIm,cx,cy,rad,ring,rw);
    else _drawBoringoFallback(c,cx,cy,rad);
  };
  let skDisp=Math.max(1,data.sk||0);
  let skNum=String(skDisp);
  let skUnit="DAY STREAK";
  let skTitle=data.sk>0?`${data.sk}-day streak`:"Day 1";
  let badge=data.badge||data.stageName||"SHOWING UP";
  let first=(data.displayName||"").split(/\s+/)[0]||"";
  let disp=first.length>18?first.slice(0,17)+"\u2026":first;
  let linkTxt=(!location.host||/^(127\.0\.0\.1|localhost)(:|$)/i.test(location.host))?"boringo.kelylo.workers.dev":location.host;

  // ── COMPOSITION 1: GLASS HERO ──
  if(style==="glass"){
    let bg=c.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,"#070907"),bg.addColorStop(.52,"#10160B"),bg.addColorStop(1,"#050605");
    c.fillStyle=bg,c.fillRect(0,0,W,H);
    let gl1=c.createRadialGradient(W*.82,H*.12,20,W*.82,H*.12,Math.max(W,H)*.62);
    gl1.addColorStop(0,"rgba(214,255,0,.32)"),gl1.addColorStop(.45,"rgba(214,255,0,.09)"),gl1.addColorStop(1,"rgba(214,255,0,0)");
    c.fillStyle=gl1,c.fillRect(0,0,W,H);
    let gl2=c.createRadialGradient(W*.16,H*.86,10,W*.16,H*.86,Math.max(W,H)*.45);
    gl2.addColorStop(0,"rgba(214,255,0,.14)"),gl2.addColorStop(1,"rgba(214,255,0,0)");
    c.fillStyle=gl2,c.fillRect(0,0,W,H);

    let px=isLand?48:isSq?56:64,py=isStory?224:isLand?44:isSq?56:76;
    let pw=W-px*2,ph=H-py*2;
    _roundRect(c,px,py,pw,ph,52);
    let fg=c.createLinearGradient(px,py,px,py+ph);
    fg.addColorStop(0,"rgba(255,255,255,.075)"),fg.addColorStop(1,"rgba(255,255,255,.024)");
    c.fillStyle=fg,c.fill();
    c.lineWidth=2.5;c.strokeStyle="rgba(214,255,0,.28)";c.stroke();

    if(isLand){
      _drawBrandLockup(c,brandIm,px+48,py+78,42);
      _drawBadgePill(c,badge,px+pw-48,py+38,"right","rgba(214,255,0,.16)","rgba(214,255,0,.6)","#D6FF00",42,17);
      let leftW=pw*.54,lx=px+54;
      if(showAv){
        drawId(lx+48,py+196,48,"#D6FF00",4);
        if(disp){c.textAlign="left",c.fillStyle="#E8EEE3",c.font='700 30px "Manrope",system-ui,sans-serif',c.fillText(disp,lx+114,py+206)}
      }else if(disp){
        c.textAlign="left",c.fillStyle="#E8EEE3",c.font='700 32px "Manrope",system-ui,sans-serif',c.fillText(disp,lx,py+206);
      }
      c.textAlign="left",c.fillStyle="#D6FF00",c.font='700 132px "Fraunces",Georgia,serif',c.fillText(skNum,lx,py+(showAv?382:358));
      let nw=c.measureText(skNum).width;
      c.fillStyle="#F4F6F0",c.font='800 30px "Manrope",system-ui,sans-serif',c.fillText(skDisp===1?"DAY":"DAYS",lx+nw+18,py+(showAv?342:318));
      c.fillStyle="#9DA896",c.font='700 20px "Manrope",system-ui,sans-serif',c.fillText("STREAK",lx+nw+18,py+(showAv?372:348));
      c.fillStyle="#C7CFC1",c.font='500 24px "Manrope",system-ui,sans-serif';
      _wrapLines(c,data.tagline,leftW-60,2).forEach((ln,i)=>c.fillText(ln,lx,py+438+i*32));
      c.fillStyle="#899482",c.font='600 19px "Manrope",system-ui,sans-serif',c.fillText(linkTxt,lx,py+ph-38);

      let rx=px+leftW+24,rw=pw-leftW-72,ry=py+122,rh=ph-174;
      _roundRect(c,rx,ry,rw,rh,36);c.fillStyle="rgba(10,12,9,.52)",c.fill();c.lineWidth=1.8;c.strokeStyle="rgba(255,255,255,.12)";c.stroke();
      c.textAlign="center",c.fillStyle="#D6FF00",c.font='800 58px "Manrope",system-ui,sans-serif';
      c.fillText(`${data.wp}%`,rx+rw*.28,ry+112);c.fillText(`${data.activeDays}/7`,rx+rw*.74,ry+112);
      c.fillStyle="#9FA998",c.font='700 16px "Manrope",system-ui,sans-serif';
      c.fillText("WEEKLY",rx+rw*.28,ry+144);c.fillText("ACTIVE DAYS",rx+rw*.74,ry+144);
      c.beginPath(),c.moveTo(rx+rw*.51,ry+54),c.lineTo(rx+rw*.51,ry+152),c.lineWidth=1.5,c.strokeStyle="rgba(255,255,255,.12)",c.stroke();
      c.textAlign="left",c.fillStyle="#9FA998",c.font='700 16px "Manrope",system-ui,sans-serif',c.fillText("THIS WEEK",rx+32,ry+216);
      _drawWeekStrip(c,data.dots,rx+30,ry+236,rw-60,54,"pill");
      return cv;
    }

    _drawBrandLockup(c,brandIm,px+52,py+92,isSq?44:48);
    _drawBadgePill(c,badge,px+pw-52,py+48,"right","rgba(214,255,0,.15)","rgba(214,255,0,.6)","#D6FF00",isSq?42:46,isSq?17:19);
    if(showAv){
      let cy=py+(isStory?290:isSq?180:230);
      let avR=isStory?106:isSq?76:92;
      drawId(W/2,cy,avR,"#D6FF00",6);
      if(disp){c.textAlign="center",c.fillStyle="#E6ECE0",c.font=`700 ${isSq?34:40}px "Manrope",system-ui,sans-serif`,c.fillText(disp,W/2,cy+avR+(isSq?50:60))}
      let numY=cy+avR+(isStory?290:isSq?196:248);
      let numSz=isStory?250:isSq?176:216;
      c.textAlign="center",c.fillStyle="#D6FF00",c.font=`700 ${numSz}px "Fraunces",Georgia,serif`,c.fillText(skNum,W/2,numY);
      c.fillStyle="#F4F6F0",c.font=`800 ${isSq?28:34}px "Manrope",system-ui,sans-serif`,c.fillText(skUnit,W/2,numY+(isSq?46:54));
    }else{
      let numSz=isStory?340:isSq?240:290;
      let numY=py+(isStory?540:isSq?355:440);
      c.textAlign="center",c.fillStyle="#D6FF00",c.font=`700 ${numSz}px "Fraunces",Georgia,serif`,c.fillText(skNum,W/2,numY);
      c.fillStyle="#F4F6F0",c.font=`800 ${isSq?32:38}px "Manrope",system-ui,sans-serif`,c.fillText(skUnit,W/2,numY+(isSq?56:66));
      if(disp){c.fillStyle="#A7B2A0",c.font=`700 ${isSq?28:34}px "Manrope",system-ui,sans-serif`,c.fillText(disp,W/2,numY+(isSq?106:124))}
    }

    let dkX=px+48,dkW=pw-96,dkH=isStory?310:isSq?232:268,dkY=py+ph-dkH-(isStory?170:isSq?118:148);
    _roundRect(c,dkX,dkY,dkW,dkH,38);c.fillStyle="rgba(8,10,8,.56)",c.fill();c.lineWidth=2;c.strokeStyle="rgba(255,255,255,.12)";c.stroke();
    let statY=dkY+(isSq?78:92);
    c.textAlign="center",c.fillStyle="#D6FF00",c.font=`800 ${isSq?56:68}px "Manrope",system-ui,sans-serif`;
    c.fillText(`${data.wp}%`,dkX+dkW*.27,statY);c.fillText(`${data.activeDays}/7`,dkX+dkW*.73,statY);
    c.fillStyle="#9DA896",c.font=`700 ${isSq?17:20}px "Manrope",system-ui,sans-serif`;
    c.fillText("WEEKLY PROGRESS",dkX+dkW*.27,statY+32);c.fillText("ACTIVE DAYS",dkX+dkW*.73,statY+32);
    c.beginPath(),c.moveTo(W/2,dkY+34),c.lineTo(W/2,statY+32),c.lineWidth=1.5,c.strokeStyle="rgba(255,255,255,.12)",c.stroke();
    let stripH=isSq?56:66;
    _drawWeekStrip(c,data.dots,dkX+34,dkY+dkH-stripH-(isSq?28:36),dkW-68,stripH,"pill");

    c.textAlign="center",c.fillStyle="#C5CDC0",c.font=`500 ${isSq?23:26}px "Manrope",system-ui,sans-serif`;
    _wrapLines(c,data.tagline,pw-120,2).forEach((ln,i)=>c.fillText(ln,W/2,dkY+dkH+(isStory?56:isSq?42:52)+i*32));
    c.fillStyle="#899482",c.font=`700 ${isSq?19:21}px "Manrope",system-ui,sans-serif`,c.fillText(linkTxt,W/2,py+ph-(isStory?30:24));
    return cv;
  }

  // ── COMPOSITION 2: EDITORIAL BOLD POSTER ──
  if(style==="editorial"){
    c.fillStyle="#0A0B0A",c.fillRect(0,0,W,H);
    c.strokeStyle="rgba(255,255,255,.045)";c.lineWidth=1;
    let step=isLand?75:90;
    for(let gx=step;gx<W;gx+=step){c.beginPath(),c.moveTo(gx,0),c.lineTo(gx,H),c.stroke()}
    for(let gy=step;gy<H;gy+=step){c.beginPath(),c.moveTo(0,gy),c.lineTo(W,gy),c.stroke()}
    c.fillStyle="#D6FF00";
    c.fillRect(0,0,W,isLand?12:18);
    c.fillRect(0,0,isLand?12:18,H);

    let px=isLand?68:isSq?76:84,py=isStory?228:isLand?60:isSq?70:88;
    let cw=W-px*2,ch=H-py*2;

    if(isLand){
      _drawBadgePill(c,badge,px,py+10,"left","#D6FF00",null,"#0A0B0A",44,18);
      c.textAlign="left",c.fillStyle="#F4F6F0",c.font='400 264px "Anton",Impact,sans-serif';
      c.fillText(skNum,px,py+316);
      c.fillStyle="#D6FF00",c.font='400 62px "Anton",Impact,sans-serif';
      c.fillText(skDisp===1?"DAY STEADY.":"DAYS STEADY.",px,py+394);
      _drawBrandLockup(c,brandIm,px,py+ch-2,38);
      c.textAlign="left",c.fillStyle="#899482",c.font='600 18px "Manrope",system-ui,sans-serif',c.fillText(linkTxt,px+236,py+ch-10);

      let rx=px+cw*.56,rw=cw*.44;
      c.beginPath(),c.moveTo(rx-36,py+14),c.lineTo(rx-36,py+ch-10),c.lineWidth=2,c.strokeStyle="rgba(255,255,255,.14)",c.stroke();
      if(showAv){
        drawId(rx+42,py+58,42,"#D6FF00",4);
        c.textAlign="left",c.fillStyle="#F4F6F0",c.font='800 32px "Manrope",system-ui,sans-serif',c.fillText(disp||"Boringo",rx+102,py+68);
      }else{
        c.textAlign="left",c.fillStyle="#F4F6F0",c.font='800 36px "Manrope",system-ui,sans-serif',c.fillText(disp||"Boringo",rx,py+70);
      }
      c.beginPath(),c.moveTo(rx,py+132),c.lineTo(rx+rw,py+132),c.lineWidth=2,c.strokeStyle="rgba(255,255,255,.14)",c.stroke();

      c.fillStyle="#9DA896",c.font='700 17px "Manrope",system-ui,sans-serif',c.fillText("WEEKLY COMPLETION",rx,py+184);
      c.textAlign="right",c.fillStyle="#D6FF00",c.font='400 58px "Anton",Impact,sans-serif',c.fillText(`${data.wp}%`,rx+rw,py+196);
      _roundRect(c,rx,py+218,rw,22,11);c.fillStyle="rgba(255,255,255,.1)",c.fill();
      if(data.wp>0){_roundRect(c,rx,py+218,Math.max(22,rw*(data.wp/100)),22,11);c.fillStyle="#D6FF00",c.fill()}
      c.textAlign="left",c.fillStyle="#B8C2B1",c.font='600 22px "Manrope",system-ui,sans-serif',c.fillText(`${data.activeDays} of 7 active days`,rx,py+282);
      c.beginPath(),c.moveTo(rx,py+324),c.lineTo(rx+rw,py+324),c.lineWidth=2,c.strokeStyle="rgba(255,255,255,.14)",c.stroke();
      c.fillStyle="#E2E8DC",c.font='500 25px "Manrope",system-ui,sans-serif';
      _wrapLines(c,`\u201C${data.tagline}\u201D`,rw,3).forEach((ln,i)=>c.fillText(ln,rx,py+374+i*34));
      return cv;
    }

    _drawBadgePill(c,badge,px,py,"left","#D6FF00",null,"#0A0B0A",isSq?46:52,isSq?19:21);
    if(showAv){
      drawId(W-px-42,py+(isSq?28:32),isSq?40:44,"#D6FF00",4);
      if(disp){c.textAlign="right",c.fillStyle="#E6ECE0",c.font=`700 ${isSq?26:30}px "Manrope",system-ui,sans-serif`,c.fillText(disp,W-px-102,py+(isSq?38:44))}
    }else if(disp){
      c.textAlign="right",c.fillStyle="#E6ECE0",c.font=`700 ${isSq?28:32}px "Manrope",system-ui,sans-serif`,c.fillText(disp,W-px,py+(isSq?36:40));
    }

    c.beginPath(),c.moveTo(px,py+(isSq?106:124)),c.lineTo(W-px,py+(isSq?106:124)),c.lineWidth=2,c.strokeStyle="rgba(255,255,255,.16)",c.stroke();
    let numSz=isStory?390:isSq?260:320;
    let numY=py+(isStory?520:isSq?356:442);
    c.textAlign="left",c.fillStyle="#F4F6F0",c.font=`400 ${numSz}px "Anton",Impact,sans-serif`,c.fillText(skNum,px,numY);
    c.fillStyle="#D6FF00",c.font=`400 ${isStory?92:isSq?64:78}px "Anton",Impact,sans-serif`,c.fillText(skDisp===1?"DAY STEADY.":"DAYS STEADY.",px,numY+(isStory?108:isSq?76:90));

    let ruleY=numY+(isStory?170:isSq?126:146);
    c.beginPath(),c.moveTo(px,ruleY),c.lineTo(W-px,ruleY),c.lineWidth=2,c.strokeStyle="rgba(255,255,255,.16)",c.stroke();

    let barY=ruleY+(isStory?96:isSq?74:86);
    c.textAlign="left",c.fillStyle="#9DA896",c.font=`800 ${isSq?19:22}px "Manrope",system-ui,sans-serif`,c.fillText("WEEKLY CONSISTENCY",px,barY-20);
    c.textAlign="right",c.fillStyle="#D6FF00",c.font=`400 ${isSq?54:66}px "Anton",Impact,sans-serif`,c.fillText(`${data.wp}%`,W-px,barY-16);
    _roundRect(c,px,barY,cw,isSq?28:34,17);c.fillStyle="rgba(255,255,255,.1)",c.fill();
    if(data.wp>0){_roundRect(c,px,barY,Math.max(30,cw*(data.wp/100)),isSq?28:34,17);c.fillStyle="#D6FF00",c.fill()}
    c.textAlign="left",c.fillStyle="#B8C2B1",c.font=`700 ${isSq?22:26}px "Manrope",system-ui,sans-serif`,c.fillText(`${data.activeDays} OF 7 ACTIVE DAYS`,px,barY+(isSq?72:84));

    let qY=py+ch-(isStory?196:isSq?144:174);
    c.fillStyle="#E8EEE3",c.font=`500 ${isStory?34:isSq?27:30}px "Fraunces",Georgia,serif`;
    _wrapLines(c,`\u201C${data.tagline}\u201D`,cw,2).forEach((ln,i)=>c.fillText(ln,px,qY+i*(isSq?38:42)));

    let ftY=py+ch-10;
    c.beginPath(),c.moveTo(px,ftY-74),c.lineTo(W-px,ftY-74),c.lineWidth=2,c.strokeStyle="rgba(255,255,255,.16)",c.stroke();
    _drawBrandLockup(c,brandIm,px,ftY,isSq?42:46);
    c.textAlign="right",c.fillStyle="#899482",c.font=`700 ${isSq?20:22}px "Manrope",system-ui,sans-serif`,c.fillText(linkTxt,W-px,ftY-10);
    return cv;
  }

  // ── COMPOSITION 3: KINETIC RADIAL RING ──
  let bg=c.createRadialGradient(W*.5,H*.44,40,W*.5,H*.44,Math.max(W,H)*.76);
  bg.addColorStop(0,"#141B0D"),bg.addColorStop(.52,"#0A0D08"),bg.addColorStop(1,"#050605");
  c.fillStyle=bg,c.fillRect(0,0,W,H);

  let drawRingHero=(cx,cy,R,tk)=>{
    let pct=Math.max(0.03,Math.min(1,(data.wp||0)/100));
    let halo=c.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.45);
    halo.addColorStop(0,"rgba(214,255,0,.22)"),halo.addColorStop(1,"rgba(214,255,0,0)");
    c.fillStyle=halo,c.beginPath(),c.arc(cx,cy,R*1.45,0,Math.PI*2),c.fill();
    c.beginPath(),c.arc(cx,cy,R,0,Math.PI*2),c.lineWidth=tk,c.strokeStyle="rgba(255,255,255,.09)",c.stroke();
    let start=-Math.PI/2,end=start+pct*Math.PI*2;
    c.save(),c.shadowColor="rgba(214,255,0,.6)",c.shadowBlur=28;
    c.beginPath(),c.arc(cx,cy,R,start,end),c.lineWidth=tk,c.lineCap="round",c.strokeStyle="#D6FF00",c.stroke();
    c.restore();
    if(showAv){
      drawId(cx,cy,R-tk*1.15,"rgba(214,255,0,.4)",4);
    }else{
      // Profile picture OFF -> put monumental streak numeral right inside the ring!
      c.textAlign="center",c.fillStyle="#D6FF00",c.font=`700 ${Math.round(R*.74)}px "Fraunces",Georgia,serif`;
      c.fillText(skNum,cx,cy+Math.round(R*.18));
      c.fillStyle="#E6ECE0",c.font=`800 ${Math.max(16,Math.round(R*.13))}px "Manrope",system-ui,sans-serif`;
      c.fillText(skDisp===1?"DAY":"DAYS",cx,cy+Math.round(R*.42));
    }
    _drawBadgePill(c,`${data.wp}% THIS WEEK`,cx,cy+R-24,"center","#0A0B0A","#D6FF00","#D6FF00",46,19);
  };

  if(isLand){
    drawRingHero(W*.29,H*.5,184,26);
    let rx=W*.54,rw=W*.4;
    _drawBadgePill(c,badge,rx,98,"left","rgba(214,255,0,.14)","rgba(214,255,0,.55)","#D6FF00",42,17);
    _fitText(c,skTitle,rw,'700 84px "Fraunces",Georgia,serif',52);
    c.textAlign="left",c.fillStyle="#F4F6F0",c.fillText(skTitle,rx,234);
    if(disp){c.fillStyle="#D6FF00",c.font='700 28px "Manrope",system-ui,sans-serif',c.fillText(disp,rx,278)}
    _drawWeekStrip(c,data.dots,rx,318,rw,52,"dot");
    c.fillStyle="#C4CCC0",c.font='500 23px "Manrope",system-ui,sans-serif';
    _wrapLines(c,data.tagline,rw,2).forEach((ln,i)=>c.fillText(ln,rx,430+i*32));
    _drawBrandLockup(c,brandIm,rx,H-78,38);
    c.textAlign="right",c.fillStyle="#899482",c.font='600 18px "Manrope",system-ui,sans-serif',c.fillText(linkTxt,rx+rw,H-88);
    return cv;
  }

  let topPad=isStory?236:isSq?68:88;
  _drawBrandLockup(c,brandIm,isSq?72:84,topPad+42,42);
  _drawBadgePill(c,badge,W-(isSq?72:84),topPad,"right","rgba(214,255,0,.14)","rgba(214,255,0,.55)","#D6FF00",44,18);

  let ringY=isStory?H*.41:isSq?H*.38:H*.39;
  let ringR=isStory?238:isSq?172:208;
  drawRingHero(W/2,ringY,ringR,isSq?26:32);

  let txtY=ringY+ringR+(isStory?124:isSq?92:108);
  if(showAv){
    _fitText(c,skTitle,W-160,`700 ${isStory?106:isSq?76:90}px "Fraunces",Georgia,serif`,56);
    c.textAlign="center",c.fillStyle="#F4F6F0",c.fillText(skTitle,W/2,txtY);
    if(disp){c.fillStyle="#D6FF00",c.font=`700 ${isSq?28:34}px "Manrope",system-ui,sans-serif`,c.fillText(`${disp} \xB7 ${data.activeDays}/7 active days`,W/2,txtY+(isSq?44:52))}
    else{c.fillStyle="#D6FF00",c.font=`700 ${isSq?26:30}px "Manrope",system-ui,sans-serif`,c.fillText(`${data.activeDays}/7 active days this week`,W/2,txtY+(isSq?44:52))}
  }else{
    let headTxt=disp||"DAY STREAK";
    _fitText(c,headTxt,W-160,`700 ${isStory?92:isSq?68:80}px "Fraunces",Georgia,serif`,48);
    c.textAlign="center",c.fillStyle="#F4F6F0",c.fillText(headTxt,W/2,txtY);
    c.fillStyle="#D6FF00",c.font=`700 ${isSq?28:32}px "Manrope",system-ui,sans-serif`,c.fillText(`${data.activeDays}/7 active days this week`,W/2,txtY+(isSq?44:52));
  }

  let dW=Math.min(680,W-160);
  _drawWeekStrip(c,data.dots,W/2-dW/2,txtY+(isStory?114:isSq?78:92),dW,isSq?60:70,"dot");

  let footY=H-(isStory?276:isSq?70:90);
  _roundRect(c,isSq?66:78,footY-92,W-(isSq?132:156),116,32);
  c.fillStyle="rgba(255,255,255,.055)",c.fill();c.lineWidth=1.8;c.strokeStyle="rgba(255,255,255,.12)";c.stroke();
  c.textAlign="center",c.fillStyle="#DCE3D6",c.font=`500 ${isSq?22:25}px "Manrope",system-ui,sans-serif`;
  _wrapLines(c,data.tagline,W-220,2).forEach((ln,i)=>c.fillText(ln,W/2,footY-44+i*30));
  c.fillStyle="#8C9685",c.font=`700 ${isSq?18:20}px "Manrope",system-ui,sans-serif`,c.fillText(linkTxt,W/2,footY+(isStory?54:12));
  return cv;
}
async function syncPublicShareCard(data,opts={}){
  let tk=ke();
  if(!tk||!navigator.onLine)return null;
  let d=data||_buildShareData(opts);
  let enabled=typeof opts.enabled==="boolean"?opts.enabled:xSharePrefs().enabled;
  let showAv=typeof opts.showPhoto==="boolean"?opts.showPhoto:xSharePrefs().showPhoto;
  let ogImage="";
  if(enabled&&opts.includeOg!==!1){
    try{let ogCv=await renderStreakCardCanvas(d,"og",null,d.style);ogImage=ogCv.toDataURL("image/jpeg",.86)}catch{}
  }
  let r=await fetch("/api/share-card",{
    method:"POST",
    headers:{"content-type":"application/json",authorization:"Bearer "+tk},
    body:JSON.stringify({
      enabled,showAvatar:showAv,displayName:d.displayName,
      avatarUrl:showAv?d.avatarUrl:"",streak:d.sk,weekPct:d.wp,activeDays:d.activeDays,
      weekDots:d.dots,stage:d.stage,tagline:d.tagline,
      ...(ogImage||!enabled?{ogImage}:{}),
    }),
  });
  let j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||"Could not update public link.");
  try{
    localStorage.setItem("bc_share_slug",j.slug||"");
    localStorage.setItem("bc_share_en",j.enabled?"1":"0");
    let u=xAuthInfo();if(u){u.shareSlug=j.slug;u.shareEnabled=j.enabled;localStorage.setItem("bc_user",JSON.stringify(u))}
  }catch{}
  return j;
}
// ONE coherent combined share payload (Bible-verse analogy: card + short line + single destination link)
function _singleSharePayload(data,msg,pubUrl){
  let clean=String(msg||"").trim()||data?.defaultMsg||SHARE_PRESETS[0].text;
  let dest=pubUrl||"https://boringo.kelylo.workers.dev";
  return`${clean}\n${dest}`;
}
async function _downloadCanvas(cv,fname){
  let blob=null;try{blob=await new Promise(res=>cv.toBlob(res,"image/png"))}catch{}
  if(!blob)throw new Error("Could not export card.");
  let u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u,a.download=fname,a.click(),setTimeout(()=>URL.revokeObjectURL(u),4e3);
  return blob;
}
async function xShareStreakCard(opts){
  let pr=xSharePrefs();
  let fmt=(opts&&SHARE_FORMATS[opts.format])?opts.format:pr.fmt;
  let isFree=xGetTier()==="free";
  let style=isFree?"ring":((opts&&SHARE_STYLES[opts.style])?opts.style:pr.style);
  let spec=SHARE_FORMATS[fmt];
  let data=_buildShareData({...opts,style});
  let cv=await renderStreakCardCanvas(data,fmt,null,style);
  let blob=null;try{blob=await new Promise(res=>cv.toBlob(res,"image/png"))}catch{}
  if(!blob)return F("Could not create card.");
  let file=new File([blob],spec.file,{type:"image/png"});
  let pubUrl=opts?.publicUrl||(pr.slug&&pr.enabled?`${location.origin}/s/${pr.slug}`:"");
  let text=_singleSharePayload(data,data.message,pubUrl);
  // STRICT: pass ONLY files + text (NO separate url property, which causes two separate messages on WhatsApp/Android/iOS!)
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    try{return await navigator.share({files:[file],text})}catch(err){if(err?.name==="AbortError")return}
  }
  let u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u,a.download=spec.file,a.click(),setTimeout(()=>URL.revokeObjectURL(u),4e3);
  try{await navigator.clipboard?.writeText(text);F("Card saved & caption copied — paste into WhatsApp, Instagram, or X")}catch{F("Card saved")}
}
function openShareSheet(initialFmt){
  const STYLES=["ring","glass","editorial"];
  const LABELS={ring:"Ring",glass:"Glass",editorial:"Editorial"};
  const LOCK_SVG='<svg class="sh-lk-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/></svg>';
  let tier=xGetTier(),isFree=tier==="free";
  let pr=xSharePrefs();
  let fmt=(initialFmt&&SHARE_FORMATS[initialFmt])?initialFmt:pr.fmt;
  if(fmt!=="ig_feed"&&fmt!=="ig_story"&&!initialFmt)fmt="ig_feed";
  let viewStyle=isFree?"ring":(STYLES.includes(pr.style)?pr.style:"ring");
  let showAv=pr.showPhoto,pubEn=pr.enabled;
  let data=_buildShareData({showPhoto:showAv,style:viewStyle});
  let msgDraft=pr.customMsg||data.defaultMsg||SHARE_PRESETS[0].text;
  let cachedSlug=pr.slug;
  let pubUrl=cachedSlug&&pubEn?`${location.origin}/s/${cachedSlug}`:"";
  const isLocked=(id)=>isFree&&id!=="ring";
  let styleBtn=(id)=>`<button type="button" class="${viewStyle===id?"on":""}${isLocked(id)?" locked":""}" data-sh-style="${id}" aria-pressed="${viewStyle===id}">${LABELS[id]}${isLocked(id)?LOCK_SVG:""}</button>`;
  let fmtBtn=(id,lbl)=>`<button type="button" class="${fmt===id?"on":""}" data-sh-fmt="${id}" aria-pressed="${fmt===id}">${lbl}</button>`;
  let html=`<div class="sh-sheet sh-simple sh-noscroll">
    <div class="sh-toprow">
      <div class="sh-styles" role="group" aria-label="Card design">
        ${STYLES.map(styleBtn).join("")}
      </div>
      <div class="sh-ratio" role="group" aria-label="Aspect ratio">
        ${fmtBtn("ig_feed","4:5")}
        ${fmtBtn("ig_story","9:16")}
      </div>
    </div>
    <div class="sh-stage" data-sh-stage data-fmt="${fmt}">
      <canvas class="sh-cv" data-sh-cv aria-label="Share card preview"></canvas>
      <div class="sh-lock-ov" data-sh-lock hidden>
        <span class="sh-lock-pill">${LOCK_SVG}<b>PRO</b> &middot; Unlock Glass &amp; Editorial</span>
      </div>
    </div>
    <input type="text" class="sh-cap" data-sh-msg maxlength="180" aria-label="Short caption" placeholder="Write a short message\u2026" value="${h(msgDraft)}">
    <div class="sh-bar-row">
      <label class="sh-tog sh-avtog"><input type="checkbox" data-sh-av${showAv?" checked":""}><span>Show profile picture</span></label>
      <button type="button" class="sh-linkbtn" data-sh-copy title="Copy link">Copy link</button>
    </div>
    <div class="sh-cta-row" data-sh-ctas>
      <button type="button" class="btn sh-pri" data-sh-primary>
        <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13v5.2A1.8 1.8 0 006.8 20h10.4a1.8 1.8 0 001.8-1.8V13M12 4.2v10.3M8.4 7.8L12 4.2l3.6 3.6"/></svg>
        <span>Share</span>
      </button>
      <button type="button" class="btn o sh-dlbtn" data-sh-dl aria-label="Download PNG">
        <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
        <span>Download</span>
      </button>
    </div>
    <div class="sh-cta-row" data-sh-upctas hidden>
      <button type="button" class="btn sh-pri" data-sh-upgrade>
        <span>Unlock with Pro</span>
      </button>
      <button type="button" class="btn o sh-dlbtn" data-sh-ring>
        <span>Back to Ring</span>
      </button>
    </div>
  </div>`;
  let dlEl=oe("Share your progress",html,async ev=>{
    let fb=ev.target.closest("[data-sh-fmt]");
    if(fb){fmt=fb.dataset.shFmt;xSaveSharePrefs({fmt});syncUi();drawCard();return;}
    let sb=ev.target.closest("[data-sh-style]");
    if(sb){
      viewStyle=sb.dataset.shStyle;
      if(!isLocked(viewStyle))xSaveSharePrefs({style:viewStyle});
      syncUi();drawCard();if(!isLocked(viewStyle))syncSrv(pubEn);
      return;
    }
    if(ev.target.closest("[data-sh-ring]")){viewStyle="ring";syncUi();drawCard();return;}
    if(ev.target.closest("[data-sh-upgrade]")){dlEl.close();St();return;}
    if(ev.target.closest("[data-sh-dl]")){
      if(isLocked(viewStyle)){St();return;}
      xSaveSharePrefs({customMsg:msgDraft});
      try{
        let spec=SHARE_FORMATS[fmt];
        let cv=await renderStreakCardCanvas(_buildShareData({showPhoto:showAv,message:msgDraft,style:viewStyle}),fmt,null,viewStyle);
        await _downloadCanvas(cv,spec.file);
        let url=pubEn?(pubUrl||""):"";
        let txt=_singleSharePayload(data,msgDraft,url);
        try{await navigator.clipboard?.writeText(txt);F("Card saved & caption copied")}catch{F("Card saved")}
      }catch{F("Could not save card.")}
      return;
    }
    if(ev.target.closest("[data-sh-copy]")){
      let url=pubEn?(pubUrl||(await ensureUrl())||"https://boringo.kelylo.workers.dev"):"https://boringo.kelylo.workers.dev";
      try{await navigator.clipboard.writeText(url),F("Link copied")}catch{F(url)}
      return;
    }
    if(ev.target.closest("[data-sh-primary]")){
      if(isLocked(viewStyle)){St();return;}
      xSaveSharePrefs({customMsg:msgDraft});
      let spec=SHARE_FORMATS[fmt];
      let url=pubEn?(pubUrl||(await ensureUrl())||""):"";
      let curData=_buildShareData({showPhoto:showAv,message:msgDraft,style:viewStyle});
      let text=_singleSharePayload(curData,msgDraft,url);
      let cv=await renderStreakCardCanvas(curData,fmt,null,viewStyle);
      let blob=null;try{blob=await new Promise(res=>cv.toBlob(res,"image/png"))}catch{}
      if(!blob)return F("Could not create card.");
      let file=new File([blob],spec.file,{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){
        try{await navigator.share({files:[file],text});return}catch(err){if(err?.name==="AbortError")return}
      }
      await _downloadCanvas(cv,spec.file);
      try{await navigator.clipboard?.writeText(text);F("Card saved & caption copied")}catch{F("Card saved")}
    }
  });
  dlEl.classList.add("sh-dialog");
  dlEl.addEventListener("close",()=>dlEl.classList.remove("sh-dialog"),{once:!0});
  let stage=dlEl.querySelector("[data-sh-stage]"),cvEl=dlEl.querySelector("[data-sh-cv]"),msgIn=dlEl.querySelector("[data-sh-msg]");
  let lockOv=dlEl.querySelector("[data-sh-lock]"),ctas=dlEl.querySelector("[data-sh-ctas]"),upCtas=dlEl.querySelector("[data-sh-upctas]");
  let syncUi=()=>{
    let lk=isLocked(viewStyle);
    dlEl.querySelectorAll("[data-sh-fmt]").forEach(x=>{let on=x.dataset.shFmt===fmt;x.classList.toggle("on",on),x.setAttribute("aria-pressed",String(on))});
    dlEl.querySelectorAll("[data-sh-style]").forEach(x=>{let on=x.dataset.shStyle===viewStyle;x.classList.toggle("on",on),x.setAttribute("aria-pressed",String(on))});
    if(stage){stage.dataset.fmt=fmt;stage.classList.toggle("is-locked",lk)}
    if(lockOv)lockOv.hidden=!lk;
    if(ctas)ctas.hidden=lk;
    if(upCtas)upCtas.hidden=!lk;
  };
  let drawCard=()=>{
    data=_buildShareData({showPhoto:showAv,message:msgDraft,style:viewStyle});
    if(cvEl)renderStreakCardCanvas(data,fmt,cvEl,viewStyle).catch(()=>{});
  };
  let syncSeq=0;
  let syncSrv=async(includeOg=!0)=>{
    let my=++syncSeq;
    let exportStyle=isLocked(viewStyle)?"ring":viewStyle;
    try{
      let res=await syncPublicShareCard(_buildShareData({showPhoto:showAv,message:msgDraft,style:exportStyle}),{enabled:pubEn,showPhoto:showAv,includeOg,style:exportStyle});
      if(my!==syncSeq||!res)return null;
      cachedSlug=res.slug||cachedSlug;
      pubUrl=res.enabled&&res.slug?res.url:"";
      return pubUrl;
    }catch{return null}
  };
  let ensureUrl=()=>syncSrv(!0);
  let avCk=dlEl.querySelector("[data-sh-av]");
  avCk&&avCk.addEventListener("change",()=>{showAv=avCk.checked;xSaveSharePrefs({showPhoto:showAv});drawCard();syncSrv(!0)});
  let msgTimer=0;
  msgIn&&msgIn.addEventListener("input",()=>{msgDraft=msgIn.value;clearTimeout(msgTimer);msgTimer=setTimeout(drawCard,180)});
  msgIn&&msgIn.addEventListener("blur",()=>{xSaveSharePrefs({customMsg:msgDraft})});
  syncUi();drawCard();syncSrv(pubEn);
  return dlEl;
}
function da(){let S0=se(),e=_e(S0),wk=Ma(S0,at()),st=[["calm","Calm",0,"Start showing up."],["happy","Spark",3,"Three days steady."],["fire","Momentum",7,"A full week locked in."],["legend","Steady",30,"Thirty days strong."]],cur=[...st].reverse().find(x=>e.sk>=x[2])||st[0],nxt=st.find(x=>e.sk<x[2]),s=e.mood==="sad"||e.mood==="worried",dl=["S","M","T","W","T","F","S"];let dlEl=oe("Consistency stages",`<div class="bhero stage-hero"><img class="stage-main" src="/icons/stage/${e.mood}.svg?v=217" width="96" height="96" alt=""><b>${s?(e.mood==="sad"?"Time for a gentle restart":"Quiet yesterday"):e.sk>0?`${e.sk}-day streak`:cur[1]}</b><p>${s?(e.mood==="sad"?`Missed ${e.miss} planned days. One small tick today starts fresh.`:"Don\u2019t miss twice. One small tick today keeps your rhythm."):`${cur[1]} \xB7 ${cur[3]}`}</p><div class="stage-dots" aria-label="Last 7 days">${wk.map(x=>{let full=x.p>=100,lit=x.p!==null&&x.p>0;return`<span class="${full?"f":lit?"p":""}">${dl[new Date(x.ds+"T12:00:00Z").getUTCDay()]}</span>`}).join("")}</div>${nxt?`<div class="bnext"><span>${e.sk} / ${nxt[2]} days to <b>${nxt[1]}</b></span><i style="--p:${Math.min(1,e.sk/nxt[2])}"></i></div>`:`<div class="bnext"><span>Top stage unlocked. Keep it simple.</span></div>`}<button type="button" class="btn wide stage-share" data-share-streak><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7M16 6l-4-4-4 4M12 2v13"/></svg>Share streak card</button></div><div class="bgrid stage-grid">${st.map(([k,nm,dy])=>{let got=e.sk>=dy;return`<div class="bcell${got?" got":""}${cur[0]===k?" cur":""}"><img src="/icons/stage/${k}.svg?v=217" width="52" height="52" alt="" class="${got?"":"stage-lock"}"><b>${nm}</b><small>${dy===0?"Day 1":dy+" days"}</small></div>`}).join("")}</div>`,ev=>{if(ev.target.closest("[data-share-streak]"))openShareSheet()});return dlEl}document.addEventListener("click",e=>{e.target.closest(".top .mz, .brand .mz")&&(e.preventDefault(),da())});function ja(){if(document.querySelector("#sheet[open]"))return;let{cur:e}=ft(_e(se()).sk);if(!e)return;let t=0;try{t=+localStorage.getItem("bc_buddy")||0}catch{}let a=W.indexOf(e)+1;if(!(a<=t)){try{localStorage.setItem("bc_buddy",a)}catch{}t===0&&a>1||setTimeout(()=>{b.burst(),oe("New companion!",`<div class="bhero">${Ae(e.key,140)}<b>Meet ${e.name}</b><p>${h(e.line)}</p></div><div class="row end"><button class="btn" data-close>Keep going</button></div>`)},600)}}var Qe=!1;function Ia(){if(Qe)return;Qe=!0,Ze(),pe(Ze),xBoot();let e=()=>{Ht(),Ve(),De()};ze()&&!pt().last?J().finally(e):(e(),J()),pe(Ve),pe(De)}var Ee=["name","goal","stage","start","date","dlabel","avatar","theme","size"];function Ve(){let e=Y(),t=e.profile,a=b.data(),s=+a.pat||0;if(t&&(+t.at||0)>s){let n=!1;for(let r of Ee)t[r]!==void 0&&a[r]!==t[r]&&(b.st(r,t[r]),n=!0);b.st("pat",+t.at||0),n&&(b.prof(),b.tick(),b.ap?.())}else if(!t&&Ee.some(n=>a[n])||t&&s>(+t.at||0)){let n=s||(e.u?Date.now():1e3);A("prefs",{...e,id:"prefs",profile:{...Object.fromEntries(Ee.filter(r=>a[r]!==void 0).map(r=>[r,a[r]])),at:n}},{seed:!e.u&&!s})}}function De(){let e=b.data(),t=z("prefs","lib"),a=e.ck||e.libst||e.mylib||e.libed||e.road,s=+e.xat||0;if(t&&(+t.at||0)>s){let n=!e.xm&&a,r=(c=[],i=[])=>[...c,...i.filter(l=>!c.some(p=>p.id===l.id))],o=n?{ck:{...t.ck,...e.ck},libst:{...t.libst,...e.libst},mylib:r(t.mylib,e.mylib),libed:{...t.libed,...e.libed},road:e.road||t.road||null}:{ck:t.ck||{},libst:t.libst||{},mylib:t.mylib||[],libed:t.libed||{},road:t.road||null};b.hold({...o,xat:n?Date.now():t.at,xm:1}),n&&A("prefs",{id:"lib",...o,at:b.data().xat})}else if(a&&(!t||s>(+t.at||0))){let n=s||Date.now();b.hold({xat:n,xm:1}),A("prefs",{id:"lib",ck:e.ck||{},libst:e.libst||{},mylib:e.mylib||[],libed:e.libed||{},road:e.road||null,at:n})}}addEventListener("bc-lib",De);addEventListener("bc-prof",Ve);var qa=(e,t="",a="")=>`<header class="ph"><div><h1>${e}</h1>${t?`<p>${t}</p>`:""}</div>${a}</header>`;function Fa(){return""}function ua(e,t,a,s){let n=z("tday",e)||{id:e,t:{}},r=0,o=Date.now();for(let c of a){let i=je(t,c);he(n,i)!==s&&(n=rt(n,i,s,o),r++)}return r&&A("tday",{...n,id:e}),r}function ma(e,t,a,s){let n=se(),r=Ie(n,t)||n.exAll.find(d=>d.id===t),o=lt(n,e).find(d=>d.e===t),c=o?o.r:r?.r||10,i=z("gday",e)||{id:e,p:[],any:0,t:{}},l=0,p=Date.now();for(let d of a){let f=Ne(d,t);he(i,f)!==s&&(i=rt(i,f,s,p,s?[c,...H(r)?[qe(r)]:[]]:[]),l++)}return l&&A("gday",{...i,id:e}),l}var et=(e,t,a,s,n)=>t==="t"?ua(e,a,s,n):ma(e,a,s,n),za=(e,t,a=!0)=>{let s=t?Math.min(1,e/t):0;return`<span class="cel${t&&e>=t?" full":""}" style="--p:${s}" aria-hidden="true">${a?`<b>${e||""}</b>`:""}</span>`};function F(e,t){document.querySelector(".toast")?.remove();let a=document.createElement("div");a.className="toast",a.setAttribute("role","status"),a.innerHTML=`<span>${h(e)}</span>${t?`<button type="button" class="tact">${h(t.label)}</button>`:""}`,t&&(a.querySelector("button").onclick=()=>(a.remove(),t.fn())),(document.querySelector("dialog[open]")||document.body).appendChild(a),setTimeout(()=>a.remove(),t?6e3:2800)}function Pa(e,t,a,s,n,r){let q=K(se(),e),o=q.items.find(l=>l.k===t&&l.id===a),ids=s&&s.length?s:q.targetIds,c=ids.filter(l=>o&&(l==="_self"?!!o._sd||o.has.has("_self"):o.has.has(l))!==n),i=et(e,t,a,ids,n);return (i>0)&&F(r||(n?xCheer(o,e):`Undid ${o.title}`),{label:"Undo",fn:()=>(et(e,t,a,c.length?c:ids,!n),$t(8))}),i}function _a({groups:e=[],people:pp=null,has:t,at:a,one:s,grp:n,core:r,sub:o=null}){let c=pp||e.flatMap(m=>m.mem),i=c.length;if(!i)return'<p class="note">No motivators added yet. You can add them one by one in Progress.</p>';let l=c.filter(m=>t(m.id)).length,p=2*Math.PI*46,d=m=>(-90+m*360/i)*Math.PI/180,f=m=>[50+41*Math.cos(d(m)),50+41*Math.sin(d(m))],x=0,k=e.map(m=>{let w=x;if(x+=m.mem.length,m.mem.length<2)return"";let[C,D]=f(w),[B,G]=f(x-1);return`<path d="M${C.toFixed(2)} ${D.toFixed(2)}A41 41 0 ${(m.mem.length-1)*360/i>180?1:0} 1 ${B.toFixed(2)} ${G.toFixed(2)}" class="ogarc${m.mem.every(ue=>t(ue.id))?" on":""}"/>`}).join(""),E=c.map((m,w)=>{let[C,D]=f(w),B=t(m.id),G=o?o(m):"";return`<button class="onode${B?" on":""}" style="left:${C.toFixed(2)}%;top:${D.toFixed(2)}%" ${s(m)} aria-pressed="${B}" aria-label="${h(m.name)}${B?", done":""}"><span>${B?ee("check"):h((m.name||"?").trim()[0].toUpperCase())}</span><b>${h(m.name)}</b>${G}</button>`}).join("");return`<div class="ostage${i>16?" many":""}"><svg class="orings" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="41" class="oring"/><circle cx="50" cy="50" r="28" class="oring2"/>${k}</svg>${E}
    <button class="ocore${l===i?" ok":""}" ${r.attr} aria-label="${h(r.aria||r.act)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="oc0"/><circle cx="50" cy="50" r="46" class="oc1" stroke-dasharray="${p.toFixed(1)}" stroke-dashoffset="${(p*(1-l/i)).toFixed(1)}"/></svg>
      <span><small>${h(r.top)}</small><b>${h(r.title)}</b><em>${l}<i>/${i}</i></em><u>${h(r.act)}</u></span></button></div>
  `}function oe(e,t,a){let s=document.getElementById("sheet");return s||(s=document.createElement("dialog"),s.id="sheet",s.className="sheet",document.body.appendChild(s)),s.innerHTML=`<div class="shd"><h3>${h(e)}</h3><button class="ib" data-close aria-label="Close">\u2715</button></div><div class="shb">${t}</div>`,s.onclick=n=>{if(n.target===s||n.target.closest("[data-close]")){s.close();return}a&&a(n,s)},s.open||(s.tabIndex=-1,s.showModal(),s.focus({preventScroll:!0})),s}var pa=()=>document.getElementById("sheet")?.close();function Ha({title:e,text:t="",input:a=null,ok:s="OK",cancel:n="Cancel",danger:r=!1}){return new Promise(o=>{let c=!1,i=p=>{c||(c=!0,o(p),pa())},l=oe(e,`<form id="askf">${t?`<p class="lead sm">${h(t)}</p>`:""}
      ${a?`${a.label?`<label class="l" for="askv">${h(a.label)}</label>`:""}<input class="in" id="askv" type="${a.type||"text"}" value="${h(a.value??"")}" maxlength="${a.max||140}">`:""}
      <div class="row end">${n?`<button type="button" class="btn o" data-v="c">${h(n)}</button>`:""}<button type="submit" class="btn${r?" danger":""}">${h(s)}</button></div></form>`,p=>{p.target.closest("[data-v=c]")&&i(null)});l.addEventListener("close",()=>i(null),{once:!0}),Te("#askf",l).onsubmit=p=>{p.preventDefault(),i(a?Te("#askv",l).value:!0)},setTimeout(()=>Te(a?"#askv":"[type=submit]",l)?.focus(),30)})}var Le="bc_nudge_off",ha=()=>new Date().toTimeString().slice(0,5);function vt(){let e={};try{e=JSON.parse(localStorage.getItem(Le)||"{}")}catch{}return Xt(se(),Y(),{},ce(),ha()).filter(a=>e[a.id]!==ce())}function fa(e){let t={};try{t=JSON.parse(localStorage.getItem(Le)||"{}")}catch{}for(let a in t)t[a]<ce()&&delete t[a];t[e]=ce();try{localStorage.setItem(Le,JSON.stringify(t))}catch{}}document.addEventListener("click",e=>{let t=e.target.closest("[data-nudge]");t&&(fa(t.dataset.nudge),t.closest(".nudge")?.remove())});function Ja(){document.querySelector(".gnudge")?.remove(),de()}var ga={task:"clock",rem:"bell",miss:"flag",due:"calendar"};function de(){let e=vt().length,t=document.getElementById("nbc");t&&(t.hidden=!e,t.textContent=e)}document.addEventListener("click",e=>{if(!e.target.closest("#nb"))return;let t=vt(),perm=("Notification"in window)?Notification.permission:"unsupported";oe("Notifications",`${t.length?`<ul class="ntl">${t.map(a=>`<li class="k-${a.kind}"><span class="nti">${ee(ga[a.kind]||"bell")}</span><a href="${a.href}">${h(a.text)}</a><button class="ib sm" data-nudge="${h(a.id)}" aria-label="Hide until tomorrow">\u2715</button></li>`).join("")}</ul>`:`<div class="empty">${b.face("happy","lg")}<b>You\u2019re all caught up</b><p class="note">Internal alerts appear here as soon as actions or reminders are due. Turn on device alerts for notifications when Boringo is closed.</p></div>`}
  <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:14px">
    <button type="button" class="btn sm o" data-ntf-test>Test in-app alert</button>
    ${perm==="default"?`<button type="button" class="btn sm" data-ntf-en>Enable device alerts</button>`:""}
    <a class="btn sm o" href="/settings#reminders">Settings</a>
  </div>`,async a=>{
    if(a.target.closest("[data-nudge]")){setTimeout(()=>{a.target.closest("li")?.remove(),de()},0);return}
    if(a.target.closest("[data-ntf-test]")){xShowInAppAlert({title:"Boringo reminder",body:"Internal alerts are working cleanly.",href:"/",kind:"info"});return}
    if(a.target.closest("[data-ntf-en]")){try{await Ua();F("Device alerts enabled!")}catch(err){if(!err?.skipped)F(err?.denied?"Blocked in browser settings.":"Could not enable device alerts.")}a.target.closest("dialog")?.close()}
  })});de();setInterval(()=>{document.hidden||de()},6e4);pe(de);var _resumingLink=!1;
async function xResumePendingLink(){
  if(_resumingLink)return!1;
  let k="",fromUrl=!1;
  try{let sp=new URLSearchParams(location.search),rk=sp.get("resume");if(rk&&/^[a-f0-9]{40}$/.test(rk)){k=rk;fromUrl=!0;sp.delete("resume");let q=sp.toString();history.replaceState(null,"",location.pathname+(q?"?"+q:"")+location.hash)}}catch{}
  if(!k){try{let p=JSON.parse(localStorage.getItem("bc_pending_link")||"null");if(p?.key&&/^[a-f0-9]{40}$/.test(p.key)&&Date.now()-(+p.at||0)<15*6e4)k=p.key;else if(p)localStorage.removeItem("bc_pending_link")}catch{}}
  if(!k)return!1;
  _resumingLink=!0;
  try{
    let o=await(await fetch("/api/link/status?key="+k,{cache:"no-store"})).json();
    if(o.state==="done"){
      try{localStorage.removeItem("bc_pending_link");localStorage.setItem("bc_onb","1")}catch{}
      await xAdopt(o.token,o);
      if(o.user?.name&&!b.g("name"))b.st("name",o.user.name);
      if(o.user?.avatar&&!b.g("avatar"))b.st("avatar",o.user.avatar);
      b.prof();await J();
      let od=document.querySelector("dialog.onb");od?.open&&(od.close(),od.remove(),dispatchEvent(new Event("bc-start")));
      F("Telegram connected");
      return!0;
    }
    if(o.state==="expired"){try{localStorage.removeItem("bc_pending_link")}catch{}if(fromUrl)F("That Telegram link expired. Try again in Settings.");}
  }catch{}finally{_resumingLink=!1}
  return!1;
}
addEventListener("pageshow",()=>xResumePendingLink());
addEventListener("focus",()=>xResumePendingLink());
document.addEventListener("visibilitychange",()=>{document.hidden||xResumePendingLink()});
setTimeout(()=>xResumePendingLink(),120);
async function Ya(e){let t=window.open("about:blank","_blank");try{let tok=ke(),a=await fetch("/api/link/start",{method:"POST",headers:tok?{authorization:"Bearer "+tok}:{}}),s=await a.json();if(!a.ok||!s.url)throw new Error(s.error||"The bot isn't ready yet. Try again in a minute.");try{localStorage.setItem("bc_pending_link",JSON.stringify({key:s.key,at:Date.now()}))}catch{}t?t.location=s.url:location.href=s.url,F("In Telegram tap Start, then Yes, connect. Then tap Open Boringo.");let n=Date.now(),r=async()=>{if(Date.now()-n>10*6e4){try{localStorage.removeItem("bc_pending_link")}catch{}return F("Connection timed out. Try again.")}try{let o=await(await fetch("/api/link/status?key="+s.key,{cache:"no-store"})).json();if(o.state==="done"){try{localStorage.removeItem("bc_pending_link");localStorage.setItem("bc_onb","1")}catch{}await xAdopt(o.token,o);return F("Telegram connected"),await J(),e&&e()}if(o.state==="expired"){try{localStorage.removeItem("bc_pending_link")}catch{}return F("That link expired. Tap Connect Telegram again.")}}catch{}setTimeout(r,2e3)};r()}catch(a){t?.close(),F(a.message||"Could not reach the server")}}var ya=()=>"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window;async function Ga(){return ya()?Notification.permission==="denied"?"denied":await(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()?"on":"off":"unsupported"}var be=async(e,t)=>{let a=await fetch("/api"+e,{method:t?"POST":"GET",headers:{"content-type":"application/json",authorization:"Bearer "+ke()},body:t?JSON.stringify(t):void 0}),s=await a.json().catch(()=>({}));if(!a.ok)throw new Error(s.error||"Server error "+a.status);return s};var _permSeq=0;function xPermSheet(title,body,primaryLabel,secondaryLabel){
  return new Promise(res=>{
    let seq=String(++_permSeq),done=!1;
    const settle=v=>{if(done)return;done=!0;res(v)};
    let dlg=oe(title,`<div class="perm-card"><p class="note" style="margin:0 0 14px;line-height:1.5">${body}</p><div class="row" style="margin:0;justify-content:flex-end;gap:8px">${secondaryLabel?`<button type="button" class="btn sm o" data-perm="no">${h(secondaryLabel)}</button>`:""}<button type="button" class="btn sm" data-perm="yes">${h(primaryLabel)}</button></div></div>`,ev=>{
      let btn=ev.target.closest("[data-perm]");
      if(!btn)return;
      let val=btn.dataset.perm==="yes";
      settle(val);
      if(dlg.dataset.pseq===seq&&dlg.open)dlg.close();
    });
    dlg.dataset.pseq=seq;
    setTimeout(()=>{
      if(dlg.dataset.pseq!==seq||done)return;
      dlg.addEventListener("close",()=>{if(dlg.dataset.pseq===seq)settle(!1)},{once:!0});
    },0);
  });
}
async function xAskPerm(kind,opts={}){
  if(!window.isSecureContext){
    await xPermSheet("Secure connection needed",kind==="mic"?"Voice input needs HTTPS. You can still type messages to BOBO normally.":"Device notifications need HTTPS. You can still use Boringo and optional Telegram alerts normally.","Got it","");
    return "unsupported";
  }
  if(kind==="mic"){
    if(!opts.denied&&navigator.permissions?.query){
      try{
        let st=await navigator.permissions.query({name:"microphone"});
        if(st.state==="granted")return "granted";
        if(st.state==="denied")opts={...opts,denied:!0};
      }catch{}
    }
    if(opts.denied){
      await xPermSheet("Microphone is blocked","Boringo can\u2019t hear your voice until Microphone access is allowed. Open your browser\u2019s site settings (tap the lock/settings icon beside the address bar), set <b>Microphone</b> to <b>Allow</b>, and reload. Typing with BOBO works as usual.","Type instead","");
      return "denied";
    }
    try{if(sessionStorage.getItem("bc_perm_mic_no")==="1"&&!opts.explicit)return "dismissed"}catch{}
    let ok=await xPermSheet("Allow microphone for voice input?","BOBO uses your microphone only while you\u2019re recording a voice note to transcribe it into text. Everything else works by typing if you prefer.","Allow microphone","Not now");
    if(!ok){try{sessionStorage.setItem("bc_perm_mic_no","1")}catch{}return "dismissed"}
    return "prompt";
  }
  if(kind==="notif"){
    if(!ya()){
      let ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
      await xPermSheet("Notifications unavailable",ios?"On iPhone and iPad, install Boringo to your Home Screen (Share \u2192 Add to Home Screen) to enable device alerts. Optional Telegram alerts also work on every device.":"This browser doesn\u2019t support device notifications. Boringo and optional Telegram alerts still work normally.","Got it","");
      return "unsupported";
    }
    if(Notification.permission==="granted")return "granted";
    if(Notification.permission==="denied"||opts.denied){
      await xPermSheet("Notifications are blocked","To get alerts when Boringo is closed, open your browser\u2019s site settings (tap the lock/settings icon beside the address bar), set <b>Notifications</b> to <b>Allow</b>, and reload. Optional Telegram alerts and the rest of Boringo keep working.","Got it","");
      return "denied";
    }
    let ok=await xPermSheet("Allow reminders on this device?","Receive alerts before scheduled tasks, deadlines, and workouts even when Boringo is closed. You can turn them off anytime in Settings.","Allow notifications","Not now");
    if(!ok){try{localStorage.setItem("bc_remcard","1")}catch{}return "dismissed"}
    return "prompt";
  }
  return "unsupported";
}
async function Ua(){
  let pr=await xAskPerm("notif");
  if(pr==="dismissed")throw Object.assign(new Error("Notifications skipped for now."),{skipped:!0});
  if(pr==="denied"||pr==="unsupported")throw Object.assign(new Error("Notifications unavailable."),{denied:!0});
  if(await Notification.requestPermission()!=="granted"){
    await xAskPerm("notif",{denied:!0});
    throw Object.assign(new Error("Notifications are blocked."),{denied:!0});
  }
  await xDevice();let e=await navigator.serviceWorker.ready,{key:t}=await be("/push/key"),a=Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-t.length%4)%4)),n=>n.charCodeAt(0)),old=await e.pushManager.getSubscription();if(old){let ok=old.options?.applicationServerKey?new Uint8Array(old.options.applicationServerKey):null;let same=ok&&ok.length===a.length&&ok.every((b,i)=>b===a[i]);same||(await old.unsubscribe().catch(()=>{}),old=null)}let s=old||await e.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:a});await be("/push/sub",s.toJSON());try{localStorage.setItem("bc_push","1")}catch{}xZone();await J().catch(()=>{});return!0
}let _lastPushChk=0;async function xEnsurePush(){try{if(!ke()||!("Notification"in window)||Notification.permission!=="granted"||!("serviceWorker"in navigator)||!("PushManager"in window))return!1;try{if(localStorage.getItem("bc_push")==="0")return!1}catch{}let e=await navigator.serviceWorker.ready,{key:t}=await be("/push/key");if(!t)return!1;let a=Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-t.length%4)%4)),n=>n.charCodeAt(0)),old=await e.pushManager.getSubscription();if(old?.options?.applicationServerKey){let ok=new Uint8Array(old.options.applicationServerKey),same=ok.length===a.length&&ok.every((b,i)=>b===a[i]);same||(await old.unsubscribe().catch(()=>{}),old=null)}let s=old||await e.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:a});await be("/push/sub",s.toJSON());try{localStorage.setItem("bc_push","1")}catch{}xZone();J().catch(()=>{});_lastPushChk=Date.now();return!0}catch{return!1}}
async function Wa(){try{localStorage.setItem("bc_push","0")}catch{}let e=await navigator.serviceWorker.getRegistration(),t=await e?.pushManager.getSubscription();if(t){try{await be("/push/unsub",{endpoint:t.endpoint})}catch{}await t.unsubscribe()}}var Ka=()=>be("/push/test",{}),xPushStatus=()=>be("/push/status"),xTestDelayed=(delaySec=30,channel="push")=>be("/push/test-delayed",{delaySec,channel}),R=new Map;function ba(e,t,a,s,{n=0,sub:r=""}={}){t=Math.max(0,Math.min(1,t));let o=R.has(e)?R.get(e):0;return`<button class="box${t>=1?" full":t>0?" part":""}" data-fk="${h(e)}" data-to="${t}" style="--p:${o}${n>1?`;--n:${n}`:""}" ${s} aria-pressed="${t>=1}" aria-label="${h(a)}${t>=1?", done":""}">
    <span class="bx${n>1?" segs":""}"><i></i></span><b>${h(a)}</b>${r?`<small>${h(r)}</small>`:""}</button>`}function Ra(e,t,a,s,n,r=()=>({})){let list=Array.isArray(e)&&e.length&&e[0]?.mem?e.flatMap(o=>o.mem):e||[];return list.length?`<div class="gboxes flat"><div class="gbb">${list.map(i=>{let l=r(i);return ba(`${n}|${i.id}`,l.p??(t(i.id)?1:0),i.name,s(i),l)}).join("")}</div></div>`:""}function Xa(e=document){let t=[...e.querySelectorAll("[data-fk][data-to]")];requestAnimationFrame(()=>requestAnimationFrame(()=>t.forEach(a=>{let s=+a.dataset.to;a.style.setProperty("--p",s),R.set(a.dataset.fk,s)})))}function Za(e,t,a=1,s=""){t=Math.max(0,Math.min(1,t||0));let n=R.has(e)?R.get(e):0;return`<span class="lq${t>=1?" full":""} ${s}" data-fk="${h(e)}" data-to="${t}" style="--p:${n};--n:${Math.max(1,Math.min(60,a))}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t*100)}"><i></i></span>`}function Qa(e,t,a="",s=""){t=Math.max(0,Math.min(1,t||0));let n=R.has(e)?R.get(e):0;return`<span class="orb${t>=1?" full":""} ${s}" data-fk="${h(e)}" data-to="${t}" style="--p:${n}"><i></i><span>${a}</span></span>`}document.addEventListener("click",e=>{if(!e.target.closest(".seg [data-tab]"))return;let t=b.mn;t.classList.remove("swap"),t.offsetWidth,t.classList.add("swap"),clearTimeout(t._sw),t._sw=setTimeout(()=>t.classList.remove("swap"),450)},!0);function ka(e){let t=oe("Keep Boringo free",`<div class="about">${b.face("happy","lg")}</div>
    <p class="lead sm" style="text-align:center;margin-inline:auto">Boringo shows one small sponsored card at the end of some screens. Never while you tick, train or plan.</p>
    <div class="srows">
      <button class="srow" data-ad="p"><span><b>Ads that match my interests</b><small>Google may use cookies to show more relevant ads</small></span></button>
      <button class="srow" data-ad="n"><span><b>General ads only</b><small>Non-personalised ads</small></span></button>
      <button class="srow" data-ad="prem"><span><b>No ads: go Premium</b><small>${ye()?"":h(P.premium.price)+". "}Support Boringo and remove every ad</small></span></button></div>
    <p class="note">Change this any time in Settings \u2192 Ads &amp; privacy. <a class="lnk" href="privacy.html">Privacy policy</a></p>`,a=>{let s=a.target.closest("[data-ad]");if(s){if(s.dataset.ad==="prem")return St();ta(s.dataset.ad),t.close(),F("Saved. Thank you for supporting Boringo."),e&&e()}})}function St(){
  let cur=xGetTier(),signed=ze(),busy=!1,msg="",msgOk=!1,cad="annual";
  let draw=()=>{
    let pill=(t)=>cur===t?'<span class="plan-cur">Current</span>':t==="pro"?'<span class="plan-rec">Most popular</span>':t==="premium"?'<span class="plan-rec">Best value</span>':"";
    let cta=(t,lbl)=>cur===t?'<button type="button" class="btn sm o wide" disabled>Active plan</button>':`<button type="button" class="btn sm${t==="pro"?"":" o"} wide" data-plan-go="${t}"${busy?" disabled":""}>${busy?"Opening\u2026":lbl}</button>`;
    let html=`<div class="plan-sheet">
      <div class="plan-top">
        <p class="note" style="margin:0">Keep your core commitment loop free for life. Upgrade when you want deeper pacing, ad-free focus, and richer coaching.</p>
        <div class="plan-cad" role="group" aria-label="Billing preference">
          <button type="button" data-cad="monthly" aria-pressed="${cad==="monthly"}" class="${cad==="monthly"?"on":""}">Monthly</button>
          <button type="button" data-cad="annual" aria-pressed="${cad==="annual"}" class="${cad==="annual"?"on":""}">Annual <small>Save more yearly</small></button>
        </div>
      </div>
      ${msg?`<p class="rmsg ${msgOk?"ok":"warn"}">${h(msg)}</p>`:""}
      <div class="plan-cards plan-grid3">
        <article class="plan-card${cur==="free"?" active":""}">
          <div class="plan-h"><b>Free</b>${pill("free")}</div>
          <small class="plan-sub">Build the habit of showing up</small>
          <p class="plan-note"><b>$0</b> / forever · Core loop + light ads</p>
          <ul>
            <li>${ee("check")}<span>1 active target &amp; up to 3 motivators</span></li>
            <li>${ee("check")}<span>Full 1-tap ticking &amp; missed recovery</span></li>
            <li>${ee("check")}<span>Current-month consistency calendar</span></li>
            <li>${ee("check")}<span>Web Push + in-app reminders</span></li>
            <li>${ee("check")}<span>Offline local BOBO + 10 msgs/day</span></li>
            <li>${ee("check")}<span>Ring share card (1 style)</span></li>
            <li>${ee("check")}<span>Free library ebooks · Paid books at normal price</span></li>
          </ul>
          ${cur==="free"?'<button type="button" class="btn sm o wide" disabled>Your current plan</button>':""}
        </article>
        <article class="plan-card pro featured${cur==="pro"?" active":""}">
          <div class="plan-h"><b>Pro</b>${pill("pro")}</div>
          <small class="plan-sub">For serious, consistent follow-through</small>
          <p class="plan-note">${cad==="annual"?"<b>$39 / yr</b> ($3.25/mo · save ~35%)":"<b>$4.99 / mo</b> · cancel anytime"}</p>
          <ul>
            <li>${ee("check")}<span><b>Zero ads everywhere</b></span></li>
            <li>${ee("check")}<span>Up to 5 targets &amp; <b>unlimited motivators</b></span></li>
            <li>${ee("check")}<span><b>All 3 share styles</b> (Ring, Glass, Editorial)</span></li>
            <li>${ee("check")}<span><b>Full Drift &amp; Pace Radar</b> (strongest &amp; riskiest days)</span></li>
            <li>${ee("check")}<span><b>Past-months archive, 6-month trend &amp; CSV export</b></span></li>
            <li>${ee("check")}<span>Expanded BOBO planning (40 msgs/day)</span></li>
            <li>${ee("check")}<span><b>50% off all paid Library ebooks</b> (+ all free books)</span></li>
          </ul>
          ${cta("pro","Notify me / Join Pro")}
        </article>
        <article class="plan-card prem${cur==="premium"?" active":""}">
          <div class="plan-h"><b>Premium</b>${pill("premium")}</div>
          <small class="plan-sub">Full intelligence &amp; unlimited goals</small>
          <p class="plan-note">${cad==="annual"?"<b>$79 / yr</b> ($6.58/mo · save ~34%)":"<b>$9.99 / mo</b> · cancel anytime"}</p>
          <ul>
            <li>${ee("check")}<span><b>Everything in Pro</b></span></li>
            <li>${ee("check")}<span><b>Unlimited active targets</b></span></li>
            <li>${ee("check")}<span><b>Deep AI coaching</b> (120 msgs/day)</span></li>
            <li>${ee("check")}<span>Snap &amp; Plan photo breakdowns</span></li>
            <li>${ee("check")}<span>Voice notes &amp; web research</span></li>
            <li>${ee("check")}<span>Priority milestone dossier &amp; early features</span></li>
            <li>${ee("check")}<span><b>All paid Library ebooks included free</b></span></li>
          </ul>
          ${cta("premium","Notify me / Join Premium")}
        </article>
      </div>
      <p class="note plan-foot">Billed via Paddle.com · 14-day refund window. <a class="lnk" href="/pricing.html">Pricing</a> &middot; <a class="lnk" href="/terms.html">Terms</a> &middot; <a class="lnk" href="/privacy.html">Privacy</a> &middot; <a class="lnk" href="/refund.html">Refunds</a></p>
    </div>`;
    let dlg=oe("Boringo Plans",html,async ev=>{
      let cb=ev.target.closest("[data-cad]");
      if(cb){cad=cb.dataset.cad;draw();return}
      let b0=ev.target.closest("[data-plan-go]");if(!b0)return;
      if(!ze()){dlg.close();openAuthSheet({onDone:()=>St()});return}
      let plan=b0.dataset.planGo;busy=!0;msg="";draw();
      try{
        let r=await fetch("/api/billing/checkout",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+ke()},body:JSON.stringify({plan,cadence:cad})});
        let d=await r.json().catch(()=>({}));
        if(d.url){location.href=d.url;return}
        msg=d.message||d.error||"Early access noted — checkout isn’t live yet, and no charge was made.";
        msgOk=d.configured===!1;
      }catch{msg="Could not save interest right now. Please try again.";msgOk=!1}
      busy=!1;draw();
    });
    dlg.classList.add("wide-sheet");
    dlg.addEventListener("close",()=>dlg.classList.remove("wide-sheet"),{once:!0});
  };
  draw();
}
function Va(e){try{localStorage.removeItem("bc_premium")}catch{}if(Pe()){document.querySelectorAll(".adzone").forEach(z0=>z0.remove());return{show(){}}}let a=()=>ca(e,{prefs:Y(),start:b.g("start"),onPremium:St,onAsk:()=>{let n=document.getElementById("mn");if(document.querySelector(".adzone")||!/^(index|progress)$/.test(document.body.dataset.p))return;let r=0;try{r=+localStorage.getItem("bc_adask2")||0}catch{}if(Date.now()<r)return;let o=document.createElement("aside");o.className="adzone adask",o.innerHTML='<div><b>Boringo is free</b><small>Choose how the one sponsored card works, or remove it.</small></div><button class="btn sm o" data-y>Choose</button><button class="ib sm" data-n aria-label="Not now">\u2715</button>',n.after(o),o.querySelector("[data-n]").onclick=()=>{try{localStorage.setItem("bc_adask2",Date.now()+7*864e5)}catch{}o.remove()},o.querySelector("[data-y]").onclick=()=>ka(()=>(o.remove(),Object.assign(s,a())))}}),s=a();return{show:n=>s.show(n)}}var xHab=[["bed","Make the bed",2,"07:00"],["water","Drink a glass of water",2,"07:30"],["stretch","Stretch",2,"07:45"],["words","Learn 5 new words",5,"12:30"],["walk","Walk 10 minutes",10,"18:00"],["tidy","Tidy one thing",2,"19:00"],["love","Message someone I love",2,"20:00"],["plan","Plan tomorrow",2,"21:00"],["read","Read one page",2,"21:30"],["calm","Breathe or pray",2,"22:00"]];
function xStart(e,t=!1){let a=se().free;for(let s of e){let n=xHab.find(o=>o[0]===s),r=z("dtask","h-"+s);n&&(!r||r.arch)&&A("dtask",{...(r||{name:n[1],min:n[2],at:n[3],days:[0,1,2,3,4,5,6].filter(o=>o!==a),from:ce(),o:50}),id:"h-"+s,arch:!1},t?{seed:!0}:{})}}
function xCheer(e,t){let a=K(se(),t).items.filter(s=>!s.done).length;return a?`${e.title} done. ${a} left`:`${e.title} done. That\u2019s everything!`}
function xRequeue(){y.since=0;y.outbox=Object.entries(y.items).flatMap(([e,t])=>Object.values(t).map(a=>({kind:e,id:a.id,u:a.u,data:a})));mt()}
async function xAdopt(e,meta={}){let t=ke(),a=xAnon(),prevOwner=xAuthInfo()?.owner||"",newOwner=meta.owner||meta.user?.owner||"",switched=!!(newOwner&&prevOwner!==newOwner),hasRealLocal=Object.values(y.items).some(k=>Object.values(k||{}).some(it2=>(+it2?.u||0)>1e3));re&&await re;if(t&&a&&t!==e){if(hasRealLocal&&meta.hasServerData){try{let mr=await fetch("/api/account/import-device",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+e},body:JSON.stringify({fromToken:t})});if(mr.ok){let mj=await mr.json();if(mj.preserved>0)F(`Kept ${mj.preserved} local item${mj.preserved===1?"":"s"} alongside your account.`)}}catch{}}else if(!hasRealLocal){try{await fetch("/api/account/delete",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+t},body:'{"confirm":"delete"}'})}catch{}}}try{localStorage.setItem("bc_rtok",e),localStorage.removeItem("bc_anon");setTimeout(()=>xEnsurePush().catch(()=>{}),400);let _rf=localStorage.getItem("bc_ref");if(_rf){localStorage.removeItem("bc_ref");fetch("/api/referral/claim",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+e},body:JSON.stringify({slug:_rf})}).catch(()=>{})}if(switched)localStorage.removeItem("bc_bobo");if(meta.user){localStorage.setItem("bc_user",JSON.stringify(meta.user));if(meta.user.shareSlug)localStorage.setItem("bc_share_slug",meta.user.shareSlug);if(typeof meta.user.shareEnabled==="boolean")localStorage.setItem("bc_share_en",meta.user.shareEnabled?"1":"0");try{let _v=JSON.parse(localStorage.getItem("bc_visit")||"null")||{};if(meta.user.name)_v.name=meta.user.name;if(meta.user.avatar)_v.avatar=meta.user.avatar;_v.lastAt=Date.now();localStorage.setItem("bc_visit",JSON.stringify(_v))}catch{}}}catch{}if(switched||meta.hasServerData||!prevOwner)y.since=0;if(switched&&((prevOwner&&!a)||(meta.hasServerData))){y.items={},y.outbox=[],y.since=0,mt();try{localStorage.removeItem("bc_bobo_local")}catch{}try{b.hold({pat:0,xat:0,xm:0,road:null,ck:{},name:meta.user?.name||"",avatar:meta.user?.avatar||"",goal:"",stage:"",dlabel:"My goal",date:"",start:""})}catch{}}else if(!meta.hasServerData){xRequeue()}try{let s=await(await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription();s&&await be("/push/sub",s.toJSON())}catch{}if(switched)dispatchEvent(new CustomEvent("bobo:auth-change",{detail:{owner:newOwner}}));if(navigator.onLine)try{await J(),Ve(),De()}catch{}ae()}
var xAuthInfo=()=>{try{return JSON.parse(localStorage.getItem("bc_user")||"null")||null}catch{return null}};
async function xSignOut(clearLocal=!0){let tk=ke();if(tk)try{await fetch("/api/logout",{method:"POST",headers:{authorization:"Bearer "+tk}})}catch{}try{localStorage.removeItem("bc_rtok"),localStorage.removeItem("bc_anon"),localStorage.removeItem("bc_user"),localStorage.removeItem("bc_bobo"),localStorage.removeItem("bc_pending_link"),localStorage.removeItem("bc_share_slug"),localStorage.removeItem("bc_share_en");if(clearLocal){localStorage.removeItem("bc2"),localStorage.removeItem("bc1"),localStorage.removeItem("bc_bobo_local"),localStorage.removeItem("bc_visit"),localStorage.removeItem("bc_place"),localStorage.removeItem("bc_regions"),localStorage.removeItem("bc_push"),localStorage.removeItem("bc_ln"),y=zt(),le++;try{b.save({theme:"auto",size:"m",zoom:"off"}),b.ap?.()}catch{}}}catch{}dispatchEvent(new CustomEvent("bobo:auth-change",{detail:{owner:""}}));ae()}
var _gsiLoad=null;
function xLoadGsi(){return window.google?.accounts?.id?Promise.resolve(!0):_gsiLoad||(_gsiLoad=new Promise(res=>{let sc=document.createElement("script");sc.src="https://accounts.google.com/gsi/client",sc.async=!0,sc.defer=!0,sc.onload=()=>res(!!window.google?.accounts?.id),sc.onerror=()=>res(!1),document.head.appendChild(sc)}))}
async function xPostGoogle(cred,onDone){let tok=ke(),r=await fetch("/api/auth/google",{method:"POST",headers:{"content-type":"application/json",...(tok?{authorization:"Bearer "+tok}:{})},body:JSON.stringify({credential:cred,...((()=>{try{let rf=localStorage.getItem("bc_ref");return rf?{ref:rf}:{}}catch{return{}}})())})}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Could not sign in with Google.");await xAdopt(j.token,j);let dirty=!1;if(j.user?.name&&!b.g("name"))b.st("name",j.user.name),dirty=!0;if(j.user?.avatar&&!b.g("avatar"))b.st("avatar",j.user.avatar),dirty=!0;if(dirty)b.st("pat",Date.now()),b.prof();await J();F(j.linked?"Google linked to your account":"Signed in with Google");let _ret="";try{_ret=sessionStorage.getItem("bc_return")||"";if(_ret)sessionStorage.removeItem("bc_return")}catch{}if(onDone)onDone(j);else if(_ret&&_ret.startsWith("/s/"))location.href=_ret;return j}
async function xInitOneTap(clientId,onDone,opts={}){if(!clientId||(!opts.allowSignedIn&&ze()))return!1;let ok=await xLoadGsi();if(!ok)return!1;try{window.google.accounts.id.initialize({client_id:clientId,auto_select:!1,cancel_on_tap_outside:!0,callback:async resp=>{if(!resp?.credential)return;try{await xPostGoogle(resp.credential,onDone)}catch(err){F(err.message||"Could not sign in with Google.")}}});opts.buttonEl&&window.google.accounts.id.renderButton(opts.buttonEl,{type:"standard",theme:document.documentElement.dataset.t==="dark"?"filled_black":"outline",size:"large",text:"continue_with",shape:"pill",width:Math.min(340,Math.max(220,opts.buttonEl.clientWidth||280))});opts.prompt!==!1&&!ze()&&window.google.accounts.id.prompt()}catch{return!1}return!0}
async function openGoogleGuideSheet(opts={}){let gCid=opts.googleClientId||"";if(!gCid){try{let hl=await(await fetch("/api/health",{cache:"no-store"})).json();gCid=hl.googleClientId||""}catch{}}let html=`<div class="gg-card">
  <div class="gg-hero"><span class="gg-mark" aria-hidden="true"><img src="/icons/boringo.svg?v=217" alt=""></span><span class="gg-arrow" aria-hidden="true"><svg class="ic" width="18" height="18" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span><span class="gg-g" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.5v2.9h3.9c2.3-2.1 3.5-5.1 3.5-8.6z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-2.9c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4V6.5H1.3C.5 8.1 0 10 0 12s.5 3.9 1.3 5.5l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.3 2.6 1.3 6.5l4 3.1c.9-2.9 3.6-4.8 6.7-4.8z"/></svg></span></div>
  <p class="gg-lead">Continue securely with Google to sync Boringo across your phone and computer.</p>
  <ul class="gg-list">
    <li><svg class="ic" width="16" height="16" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>Imports your name, email, and profile photo (you can crop or change it anytime)</span></li>
    <li><svg class="ic" width="16" height="16" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>Keeps every task, workout, and reminder already on this device</span></li>
    <li><svg class="ic" width="16" height="16" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>Never accesses your Gmail, Drive, or contacts</span></li>
  </ul>
  <div class="gbtn-wrap gg-slot" id="gg-slot"><small class="note">${gCid?"Loading Google sign-in button\u2026":"Google Sign-In is not configured on this server yet."}</small></div>
  <p class="note" style="text-align:center;margin-top:8px">Tap the button above to open Google\u2019s own sign-in screen.</p>
  <div class="auth-links" style="margin-top:10px"><button type="button" class="lnk" data-gg-alt>Use email or Telegram instead</button></div>
</div>`;
  let dlg=oe(opts.allowLink?"Link your Google account":"Continue with Google",html,ev=>{
    if(ev.target.closest("[data-gg-alt]")){dlg.close();openAuthSheet({mode:"signin",allowGuest:opts.allowGuest,onDone:opts.onDone,onGuest:opts.onGuest})}
  });
  let slot=dlg.querySelector("#gg-slot");
  if(slot&&gCid){
    xInitOneTap(gCid,j=>{dlg.close(),opts.onDone&&opts.onDone(j)},{buttonEl:slot,prompt:!1,allowSignedIn:!!opts.allowLink}).then(ok=>{
      if(!ok){slot.innerHTML='<p class="note">Could not load Google Sign-In. Check your connection or use Email or Telegram.</p>'}
      else{let sm=slot.querySelector("small");sm&&sm.remove()}
    });
  }
  return dlg;
}
async function openAuthSheet(opts={}){let mode=opts.mode||"signin",busy=!1,err="",okMsg="",gCid="",bot="";try{let hl=await(await fetch("/api/health",{cache:"no-store"})).json();gCid=hl.googleClientId||"",bot=hl.bot||""}catch{}let render=()=>{let signed=ze(),u=xAuthInfo()||{},isReset=mode==="reset",html=`<div class="auth-wrap">
  ${err?`<p class="rmsg no auth-err" role="alert">${h(err)}</p>`:""}
  ${okMsg?`<p class="rmsg ok">${h(okMsg)}</p>`:""}
  ${isReset?`<div class="auth-reset">
    ${signed?`<p class="note" style="margin-top:0">Set or update your Boringo password while signed in.</p>
      <form id="pwresetf" autocomplete="off">
        ${u.hasPassword?`<label class="l" for="au-curp">Current password</label><input class="in" id="au-curp" type="password" required autocomplete="current-password" placeholder="Your current password">`:""}
        <label class="l" for="au-newp">New password</label><input class="in" id="au-newp" type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="At least 8 characters">
        <button class="btn wide" type="submit" style="margin-top:14px"${busy?" disabled":""}>${busy?"Saving\u2026":"Save new password"}</button>
      </form>`
    :`<p class="note" style="margin-top:0">Email password reset links aren\u2019t active yet. If you linked Google, sign back in with one tap below and update your password inside Settings.</p>
      <div class="auth-qbtns">
        ${gCid?`<button type="button" class="btn o wide" data-gguide><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.5v2.9h3.9c2.3-2.1 3.5-5.1 3.5-8.6z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-2.9c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4V6.5H1.3C.5 8.1 0 10 0 12s.5 3.9 1.3 5.5l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.3 2.6 1.3 6.5l4 3.1c.9-2.9 3.6-4.8 6.7-4.8z"/></svg>Continue with Google</button>`:""}
        
      </div>`}
    <div class="auth-links" style="margin-top:12px"><button type="button" class="lnk" data-am="signin">\u2190 Back to Log in</button></div>
  </div>`:`
  ${(!signed&&gCid)||opts.allowLink?`<div class="auth-qbtns">
    ${gCid?`<button type="button" class="btn o wide auth-gbtn" data-gguide><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.5v2.9h3.9c2.3-2.1 3.5-5.1 3.5-8.6z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-2.9c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4V6.5H1.3C.5 8.1 0 10 0 12s.5 3.9 1.3 5.5l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.3 2.6 1.3 6.5l4 3.1c.9-2.9 3.6-4.8 6.7-4.8z"/></svg>Continue with Google</button>`:""}
    ${bot&&!signed?`<button type="button" class="btn o wide" data-tgauth>${ee("send")}Continue with Telegram</button>`:""}
  </div><div class="auth-or"><span>or with email</span></div>`:""}
  <div class="seg wide" role="group" aria-label="Account mode"><button type="button" data-am="signin" aria-pressed="${mode==="signin"}">Log in</button><button type="button" data-am="register" aria-pressed="${mode==="register"}">Sign up</button></div>
  <form id="authf" autocomplete="on">
    ${mode==="register"?`<label class="l" for="au-n">Name (optional)</label><input class="in" id="au-n" maxlength="60" autocomplete="given-name" placeholder="What should Boringo call you?">`:""}
    <label class="l" for="au-e">Email</label><input class="in" id="au-e" type="email" required autocomplete="email" inputmode="email" placeholder="you@example.com">
    <label class="l" for="au-p">Password</label><input class="in" id="au-p" type="password" required minlength="${mode==="register"?8:1}" maxlength="128" autocomplete="${mode==="register"?"new-password":"current-password"}" placeholder="${mode==="register"?"At least 8 characters":"Your password"}">
    ${mode==="signin"?`<div class="auth-forgot"><button type="button" class="lnk" data-am="reset">Forgot password?</button></div>`:""}
    <button class="btn wide" type="submit" style="margin-top:12px"${busy?" disabled":""}>${busy?"Please wait\u2026":mode==="register"?"Create account":"Log in"}</button>
  </form>
  ${opts.allowGuest&&!signed?`<div class="auth-links"><button type="button" class="lnk sub" data-guest>Continue as guest</button></div>`:""}
  <p class="note" style="text-align:center;margin-top:12px">Your tasks on this device stay safe when you sign in. <a class="lnk" href="/privacy.html">Privacy</a> \xB7 <a class="lnk" href="/terms.html">Terms</a></p>`}
  </div>`;
  let dlg=oe(isReset?"Reset password":mode==="register"?"Create account":"Log in to Boringo",html,async ev=>{
    let am=ev.target.closest("[data-am]");if(am){mode=am.dataset.am,err="",okMsg="",render();return}
    if(ev.target.closest("[data-gguide]")){dlg.close();openGoogleGuideSheet({googleClientId:gCid,allowLink:opts.allowLink,allowGuest:opts.allowGuest,onDone:opts.onDone,onGuest:opts.onGuest});return}
    if(ev.target.closest("[data-guest]")){dlg.close(),opts.onGuest&&opts.onGuest();return}
    if(ev.target.closest("[data-tgauth]")){dlg.close(),Ya(()=>{opts.onDone&&opts.onDone()});return}
  });
  let rpf=dlg.querySelector("#pwresetf");
  rpf&&(rpf.onsubmit=async ev=>{ev.preventDefault();if(busy)return;err="";okMsg="";busy=!0;let curP=dlg.querySelector("#au-curp")?.value||"",newP=dlg.querySelector("#au-newp").value;try{let r=await fetch("/api/auth/password",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+ke()},body:JSON.stringify({currentPassword:curP,newPassword:newP})}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Could not update password.");if(j.user)localStorage.setItem("bc_user",JSON.stringify(j.user));busy=!1;okMsg="Password updated.";render()}catch(z){busy=!1,err=z.message,render()}});
  let f=dlg.querySelector("#authf");
  f&&(f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;err="";okMsg="";busy=!0;let email=dlg.querySelector("#au-e").value.trim(),password=dlg.querySelector("#au-p").value,name=dlg.querySelector("#au-n")?.value.trim()||"";dlg.querySelector("button[type=submit]").disabled=!0;dlg.querySelector("button[type=submit]").textContent="Please wait\u2026";try{let tok=ke(),r=await fetch(mode==="register"?"/api/auth/register":"/api/auth/login",{method:"POST",headers:{"content-type":"application/json",...(tok?{authorization:"Bearer "+tok}:{})},body:JSON.stringify({email,password,...(name?{name}:{}),...((()=>{try{let rf=localStorage.getItem("bc_ref");return rf?{ref:rf}:{}}catch{return{}}})())})}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Authentication failed.");await xAdopt(j.token,j);let dirty=!1;if(j.user?.name&&!b.g("name"))b.st("name",j.user.name),dirty=!0;if(j.user?.avatar&&!b.g("avatar"))b.st("avatar",j.user.avatar),dirty=!0;if(dirty)b.st("pat",Date.now()),b.prof();await J();dlg.close();F(mode==="register"?"Account created":"Signed in");let _ret="";try{_ret=sessionStorage.getItem("bc_return")||"";if(_ret)sessionStorage.removeItem("bc_return")}catch{}if(opts.onDone)opts.onDone(j);else if(_ret&&_ret.startsWith("/s/"))location.href=_ret}catch(z){busy=!1,err=z.message,render()}})};
  render()}
function openAvatarEditor(onDone){
  let cur=b.g("avatar","");if(!cur){try{cur=JSON.parse(localStorage.getItem("bc_user")||"null")?.avatar||""}catch{}}
  let S=220,img=null,zoom=1,ox=0,oy=0,dragging=!1,lx=0,ly=0,busy=!1,tainted=!1,err="";
  let html=`<div class="ave-wrap">
    <div class="ave-stage"><canvas id="ave-cv" width="${S}" height="${S}" aria-label="Profile photo crop preview"></canvas><span class="ave-ring" aria-hidden="true"></span></div>
    <p class="note" id="ave-hint" style="text-align:center;margin:8px 0 0">${cur?"Drag to position, pinch or slide to zoom.":"Choose a photo to crop into a circle."}</p>
    <p class="rmsg no" id="ave-err" style="display:none;margin-top:8px"></p>
    <div class="ave-zoom"><span class="l" style="margin:0">Zoom</span><input type="range" id="ave-z" min="1" max="3" step="0.02" value="1" aria-label="Zoom level"><small id="ave-zv">1.0\xD7</small></div>
    <div class="ave-actions">
      <label class="btn o sm" for="ave-file">Choose photo<input type="file" id="ave-file" accept="image/*" hidden></label>
      <button type="button" class="btn o sm" data-ave="reset">Reset</button>
      ${cur?'<button type="button" class="btn o sm danger" data-ave="clear">Remove</button>':""}
    </div>
    <div class="row" style="margin-top:14px"><button type="button" class="btn wide" data-ave="save">Save photo</button></div>
  </div>`;
  let dlg=oe("Edit profile photo",html,async ev=>{
    let act=ev.target.closest("[data-ave]")?.dataset.ave;if(!act||busy)return;
    let errEl=dlg.querySelector("#ave-err");
    let showErr=m=>{err=m||"";if(errEl){errEl.textContent=err;errEl.style.display=err?"block":"none"}};
    if(act==="reset"){zoom=1,ox=0,oy=0;let zEl=dlg.querySelector("#ave-z");zEl&&(zEl.value="1");let zv=dlg.querySelector("#ave-zv");zv&&(zv.textContent="1.0\xD7");draw();showErr("");return}
    if(act==="clear"){
      busy=!0;showErr("");
      try{
        if(ke()){let r=await fetch("/api/account/avatar",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+ke()},body:JSON.stringify({avatar:""})}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Could not remove photo.");j.user&&localStorage.setItem("bc_user",JSON.stringify(j.user))}
        b.st("avatar","");b.st("pat",Date.now());b.prof();J().catch(()=>{});dlg.close();F("Profile photo removed");onDone&&onDone("")
      }catch(x){busy=!1;showErr(x.message)}
      return;
    }
    if(act==="save"){
      if(!img){showErr("Choose a photo first.");return}
      if(tainted){showErr("Choose a photo from your device to crop and save it.");return}
      busy=!0;showErr("");
      let btn=dlg.querySelector('[data-ave="save"]');btn&&(btn.disabled=!0,btn.textContent="Saving\u2026");
      try{
        let out=document.createElement("canvas");out.width=256;out.height=256;
        let ctx=out.getContext("2d");renderTo(ctx,256);
        let dataUrl=out.toDataURL("image/jpeg",0.86);
        if(dataUrl.length>215000)dataUrl=out.toDataURL("image/jpeg",0.72);
        if(ke()){
          let r=await fetch("/api/account/avatar",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+ke()},body:JSON.stringify({avatar:dataUrl})}),j=await r.json().catch(()=>({}));
          if(!r.ok)throw new Error(j.error||"Could not save photo.");
          j.user&&localStorage.setItem("bc_user",JSON.stringify(j.user));
        }else{
          let u={};try{u=JSON.parse(localStorage.getItem("bc_user")||"{}")}catch{}u.avatar=dataUrl;localStorage.setItem("bc_user",JSON.stringify(u));
        }
        b.st("avatar",dataUrl);b.st("pat",Date.now());try{let _v=JSON.parse(localStorage.getItem("bc_visit")||"null")||{};_v.avatar=dataUrl;localStorage.setItem("bc_visit",JSON.stringify(_v))}catch{}b.prof();J().catch(()=>{});dlg.close();F("Profile photo saved");onDone&&onDone(dataUrl)
      }catch(x){busy=!1;btn&&(btn.disabled=!1,btn.textContent="Save photo");showErr(x.message||"Could not save photo.")}
    }
  });
  let cv=dlg.querySelector("#ave-cv"),ctx=cv.getContext("2d");
  let clamp=()=>{if(!img)return;let base=Math.max(S/img.naturalWidth,S/img.naturalHeight)*zoom,dw=img.naturalWidth*base,dh=img.naturalHeight*base,mx=Math.max(0,(dw-S)/2),my=Math.max(0,(dh-S)/2);ox=Math.max(-mx,Math.min(mx,ox));oy=Math.max(-my,Math.min(my,oy))};
  let renderTo=(c,size)=>{c.clearRect(0,0,size,size);let isDk=document.documentElement.dataset.t==="dark"||(document.documentElement.dataset.t!=="light"&&matchMedia?.("(prefers-color-scheme:dark)").matches);c.fillStyle=isDk?"#1c2222":"#e7eeed";c.fillRect(0,0,size,size);if(!img)return;let k=size/S,base=Math.max(S/img.naturalWidth,S/img.naturalHeight)*zoom,dw=img.naturalWidth*base*k,dh=img.naturalHeight*base*k;c.drawImage(img,(size-dw)/2+ox*k,(size-dh)/2+oy*k,dw,dh)};
  let draw=()=>{clamp();renderTo(ctx,S)};
  let loadSrc=(src,isRemote=!1)=>{let im=new Image();if(isRemote)im.crossOrigin="anonymous";im.onload=()=>{img=im;zoom=1;ox=0;oy=0;tainted=!1;if(isRemote){try{let tc=document.createElement("canvas");tc.width=2;tc.height=2;tc.getContext("2d").drawImage(im,0,0,2,2);tc.toDataURL()}catch{tainted=!0}}let zEl=dlg.querySelector("#ave-z");zEl&&(zEl.value="1");let zv=dlg.querySelector("#ave-zv");zv&&(zv.textContent="1.0\xD7");draw()};im.onerror=()=>{if(isRemote&&!tainted){let im2=new Image();im2.onload=()=>{img=im2;zoom=1;ox=0;oy=0;tainted=!0;draw()};im2.src=src}};im.src=src};
  if(cur)loadSrc(cur,/^https:\/\//.test(cur));else draw();
  let fileIn=dlg.querySelector("#ave-file");
  fileIn&&(fileIn.onchange=()=>{let fl=fileIn.files?.[0];if(!fl)return;let rd=new FileReader();rd.onload=()=>loadSrc(rd.result,!1);rd.readAsDataURL(fl)});
  let zIn=dlg.querySelector("#ave-z");
  zIn&&(zIn.oninput=()=>{zoom=+zIn.value||1;let zv=dlg.querySelector("#ave-zv");zv&&(zv.textContent=zoom.toFixed(1)+"\xD7");draw()});
  cv.addEventListener("pointerdown",e=>{if(!img)return;dragging=!0;lx=e.clientX;ly=e.clientY;cv.setPointerCapture?.(e.pointerId)});
  cv.addEventListener("pointermove",e=>{if(!dragging||!img)return;ox+=e.clientX-lx;oy+=e.clientY-ly;lx=e.clientX;ly=e.clientY;draw()});
  let up=()=>{dragging=!1};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  return dlg;
}
async function xDevice(){if(ke())return;let e=await fetch("/api/device",{method:"POST"}),t=await e.json().catch(()=>({}));if(!e.ok||!t.token)throw new Error(t.error||"Could not reach the server. Try again when you\u2019re online.");try{localStorage.setItem("bc_rtok",t.token),localStorage.setItem("bc_anon","1")}catch{}xRequeue();xZone();await J()}
function xZone(){try{if(!localStorage.getItem("bc_onb")&&!ke())return;let e=Intl.DateTimeFormat().resolvedOptions().timeZone;e&&z("prefs","tz")?.tz!==e&&A("prefs",{id:"tz",tz:e})}catch{}}
/* Reminders from the phone itself: they work with no internet while Boringo is open or in the background.
   They carry the same tag as the server's, so the same reminder never shows twice. */
var xRem=()=>({am:!0,amAt:"08:00",pm:!0,pmAt:"20:30",tasks:!0,gym:!0,gymAt:"18:00",weekly:!0,weeklyAt:"20:00",qon:!1,qf:"22:30",qt:"07:00",chan:"both",lead:0,atTime:!0,...(Y().remind||{})});
function xShowInAppAlert({title="Boringo",body="",href="/",kind="info"}){
  document.querySelectorAll(".inapp-ntf").forEach(el=>el.remove());
  let el=document.createElement("aside");
  el.className="inapp-ntf k-"+kind;
  el.setAttribute("role","status");
  el.setAttribute("aria-live","polite");
  el.innerHTML=`<span class="inapp-ico">${ee(kind==="miss"?"flag":kind==="task"?"clock":"bell")}</span><a href="${h(href)}" class="inapp-body"><b>${h(title)}</b><small>${h(body)}</small></a><button type="button" class="ib sm" aria-label="Dismiss">\u2715</button>`;
  el.querySelector("button").onclick=()=>el.remove();
  el.querySelector("a").onclick=()=>el.remove();
  document.body.appendChild(el);
  clearTimeout(window.__ntfT);
  window.__ntfT=setTimeout(()=>{el.classList.add("bye");setTimeout(()=>el.remove(),260)},6500);
}
async function xSendLocalTest(channel="both"){
  let title="Boringo test reminder",body="This is how your reminders look.";
  if(channel==="inapp"||channel==="both")xShowInAppAlert({title,body:"Internal in-app alert delivered right inside Boringo.",href:"/",kind:"info"});
  if((channel==="push"||channel==="both")&&("Notification"in window)&&Notification.permission==="granted"){
    try{
      let reg=await navigator.serviceWorker?.ready;
      if(reg?.showNotification){await reg.showNotification(title,{body,icon:"/icons/icon-192.png",badge:"/icons/badge-96.png",tag:"boringo-local-test-"+Date.now(),data:{url:"/"}});return{ok:!0,external:!0}}
      new Notification(title,{body,icon:"/icons/icon-192.png"});return{ok:!0,external:!0};
    }catch{return{ok:!0,external:!1}}
  }
  return{ok:!0,external:!1};
}
async function xLocal(){
  try{
    let e=xRem();if(e.off)return;
    let t=ce(),a=ha();
    if(e.qon&&(e.qf<=e.qt?a>=e.qf&&a<e.qt:a>=e.qf||a<e.qt))return;
    let s=o=>{let c=(+a.slice(0,2)*60+ +a.slice(3))-(+o.slice(0,2)*60+ +o.slice(3));return c>=0&&c<=10};
    let n=JSON.parse(localStorage.getItem("bc_ln")||"{}");n.d!==t&&(n={d:t});
    let st0=se(),r=K(st0,t),o=[];
    if(e.tasks!==!1)for(let c of r.items)c.k==="t"&&c.at&&!c.done&&s(c.at)&&o.push(["task:"+c.id+":"+t,c.title,c.task.min<=5?`Only ${c.task.min} min start.`:`${c.task.min} min · one tap marks it done.`,"/", "t|"+c.id, "task"]);
    for(let rm of (st0.reminders||[]).filter(x=>!x.arch&&x.title&&x.at)){
      let dueToday=((rm.days||[]).includes(tt(t))||rm.on===t)&&(!rm.from||rm.from<=t)&&(!rm.until||t<=rm.until);
      dueToday&&s(rm.at)&&o.push(["rem:"+rm.id+":"+t,rm.title,rm.note||("Reminder at "+rm.at),"/settings#reminders","","rem"]);
    }
    let left=r.items.filter(c=>!c.done);
    e.am!==!1&&left.length&&s(e.amAt)&&o.push(["am:"+t,"Your day",`${left.length} action${left.length===1?"":"s"} today. Start small: ${left[0].title}.`,"/","","info"]);
    e.pm!==!1&&left.length&&s(e.pmAt)&&o.push(["pm:"+t,r.done?"Almost there":"Quiet evening check-in",r.done?`${left.length} left today.`:"One small step keeps your commitment moving.","/","","info"]);
    o=o.filter(c=>!n[c[0]]);if(!o.length)return;
    let cr=v?.svc?.cron||0,skipExt=cr&&Date.now()-cr<3e5;
    let canExt=("Notification"in window)&&Notification.permission==="granted"&&localStorage.getItem("bc_push")!=="0"&&!skipExt;
    let reg=canExt?await navigator.serviceWorker?.ready.catch(()=>null):null;
    for(let c of o){
      n[c[0]]=1;
      if(!document.hidden)xShowInAppAlert({title:c[1],body:c[2],href:c[3],kind:c[5]||"info"});
      if(canExt){
        if(reg?.showNotification)await reg.showNotification(c[1],{body:c[2],icon:"/icons/icon-192.png",badge:"/icons/badge-96.png",tag:c[0],data:{url:c[3],do:c[4]},actions:c[4]?[{action:"done",title:"Done"}]:[]}).catch(()=>{});
        else try{new Notification(c[1],{body:c[2],icon:"/icons/icon-192.png",tag:c[0]})}catch{}
      }
    }
    localStorage.setItem("bc_ln",JSON.stringify(n));
  }catch{}
}
var xDo=new URLSearchParams(location.search).get("do");
function xBoot(){xZone();setInterval(xLocal,3e4);setTimeout(xLocal,3e3);if(xDo){let[e,t]=xDo.split("|");history.replaceState(null,"",location.pathname);setTimeout(()=>{let a=K(se(),ce()),s=a.items.find(n=>n.k===e&&n.id===t);s&&!s.done&&(Pa(ce(),e,t,a.targetIds,!0),b.burst())},700)}
let e=()=>xEnsurePush();setTimeout(e,1200);navigator.serviceWorker?.addEventListener("message",t=>t.data==="resubscribe"?e():t.data==="sync"&&J())}
document.addEventListener("click",e=>{e.target.closest("[data-starter]")&&(xStart(["water","walk","read"]),$t(12),b.burst(),F("3 tiny habits added. Change them any time in Tasks."))});

function xToggleTask(ds,taskId,done){
  let cur=z("tday",ds)||{id:ds,t:{}},tmap={...cur.t||{}};
  for(let k of Object.keys(tmap))if(k.startsWith(taskId+"|"))delete tmap[k];
  if(done)tmap[taskId+"|_self"]=[1,Date.now()];
  A("tday",{...cur,id:ds,t:tmap});
}
function xTargets(){
  let pf=Y()||{},arr=Array.isArray(pf.targets)?pf.targets.filter(t=>t&&t.id):[];
  let legLabel=(b.g("dlabel","")||"").trim(),legGoal=(b.g("goal","")||"").trim(),legDate=b.g("date","")||"",legStart=b.g("start","")||ce();
  if(!arr.length&&(legLabel||legGoal||legDate)){
    arr=[{id:"main",title:legLabel||legGoal||"My target",why:legGoal&&legLabel?legGoal:"",date:legDate,start:legStart,motIds:[],active:!0}];
  }
  return arr;
}
function xActiveTarget(){
  let arr=xTargets();
  return arr.find(t=>t.active)||arr[0]||null;
}
function xSaveTargets(arr,activeId){
  let list=(arr||[]).map((t,i)=>({...t,active:activeId?t.id===activeId:(t.active||i===0)}));
  let act=list.find(t=>t.active)||list[0];
  let pf=Y()||{};
  A("prefs",{...pf,id:"prefs",targets:list});
  if(act){b.st("dlabel",act.title||"");b.st("goal",act.why||act.title||"");b.st("date",act.date||"");b.st("start",act.start||ce());b.st("pat",Date.now());b.tick?.()}
}

function xTaskStates(e,ds){
  let tasks=(e.tasks||[]).filter(t=>!t.arch&&t.name),missed=[],seen=new Set;
  // Scan past 3 non-rest days for missed scheduled actions
  for(let back=1;back<=3;back++){
    let d=I(ds,-back);
    if(e.rest?.[d]||At(e,d))continue;
    let stD=K(e,d);
    for(let it of stD.items){
      if(!it.done&&!it.skip&&!seen.has(it.id)){
        seen.add(it.id);
        missed.push({id:it.id,title:it.title,date:d,kind:"missed",label:back===1?"Yesterday":back+" days ago",task:it.task,mots:it.mots||[]});
      }
    }
  }
  // Overdue deadline tasks (due < today and not completed today)
  let todayDay=K(e,ds);
  for(let tk of tasks){
    if(tk.due&&/^\d{4}-\d{2}-\d{2}$/.test(tk.due)&&tk.due<ds&&!seen.has(tk.id)){
      let isDoneToday=todayDay.items.find(x=>x.id===tk.id)?.done;
      if(!isDoneToday){
        seen.add(tk.id);
        missed.push({id:tk.id,title:tk.name,date:tk.due,kind:"overdue",label:"Due "+tk.due,task:tk,mots:[]});
      }
    }
  }
  let skippedToday=todayDay.items.filter(x=>x.skip);
  // Upcoming next 4 days
  let upcoming=[];
  for(let fwd=1;fwd<=4;fwd++){
    let d=I(ds,fwd),stF=K(e,d);
    let label=fwd===1?"Tomorrow":new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
    let dueSoon=tasks.filter(tk=>tk.due===d).map(tk=>({id:tk.id,title:tk.name,due:!0}));
    let items=stF.items.filter(it=>!dueSoon.some(x=>x.id===it.id)).slice(0,4).map(it=>({id:it.id,title:it.title,at:it.at||"",min:it.task?.min||15,due:!1}));
    if(items.length||dueSoon.length)upcoming.push({ds:d,label,items:[...dueSoon,...items]});
  }
  return{missed,skippedToday,upcoming};
}
function xSkipTask(ds,taskId,skip=!0){
  let cur=z("tday",ds)||{id:ds,t:{}},sk={...(cur.sk||{})};
  if(skip)sk[taskId]=1;else delete sk[taskId];
  let next={...cur,id:ds};
  if(Object.keys(sk).length)next.sk=sk;else delete next.sk;
  A("tday",next);
}
function xMoveMissedToToday(missedDs,taskId){
  let cur=z("tday",missedDs)||{id:missedDs,t:{}},sk={...(cur.sk||{})};
  sk[taskId]=1;
  A("tday",{...cur,id:missedDs,sk});
  let tk=z("dtask",taskId);
  if(tk&&!tk.arch){
    let wd=tt(ce());
    let days=Array.isArray(tk.days)?[...new Set([...tk.days,wd])].sort():[0,1,2,3,4,5,6];
    A("dtask",{...tk,days,due:tk.due&&tk.due<ce()?ce():tk.due});
  }
}
function xTickSound(){
  try{
    if(b.g("sound","on")==="off")return;
    let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    let ctx=window.__bcAC||(window.__bcAC=new AC());
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    let now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type="triangle";osc.frequency.setValueAtTime(620,now);osc.frequency.exponentialRampToValueAtTime(1180,now+0.055);
    gain.gain.setValueAtTime(0.001,now);gain.gain.exponentialRampToValueAtTime(0.075,now+0.01);gain.gain.exponentialRampToValueAtTime(0.001,now+0.11);
    osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+0.12);
  }catch{}
}
function xDriftInsights(e,ds){
  const wdNames=["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"];
  let buckets=wdNames.map(()=>({d:0,a:0}));
  let activeDays=0,totalDays=0,recovered=0;
  for(let i=0;i<28;i++){
    let d=I(ds,-i),q=K(e,d);
    if(q.rest||!q.all)continue;
    totalDays++;
    let b0=buckets[tt(d)];b0.a++;
    if(q.done>0){activeDays++;b0.d++}
    if(e.t?.[d]?.sk)recovered+=Object.keys(e.t[d].sk).length;
  }
  let rates=buckets.map((b0,idx)=>({idx,name:wdNames[idx],a:b0.a,rate:b0.a?Math.round((b0.d/b0.a)*100):null})).filter(x=>x.a>=2);
  rates.sort((a,b0)=>b0.rate-a.rate);
  let rate=totalDays?Math.round((activeDays/totalDays)*100):0;
  let pace=rate>=75?"On pace":rate>=45?"Needs steady nudge":"Fresh restart";
  return{rate,activeDays,totalDays,pace,strongest:rates[0]||null,weakest:rates.length>1?rates[rates.length-1]:null,recovered};
}
export{xTaskStates as nc,xSkipTask as oc,xMoveMissedToToday as pc,xTickSound as qc,xDriftInsights as rc,xShowInAppAlert as sc,xSendLocalTest as tc,xGetTier as ic,xToggleTask as jc,xTargets as kc,xActiveTarget as lc,xSaveTargets as mc,V as Ub,xDevice as Tb,xAdopt as Pb,xStart as Qb,xHab as Rb,xRem as Sb,xPushStatus as Vb,xTestDelayed as Wb,openAuthSheet as Xb,xAuthInfo as Yb,xSignOut as Zb,xInitOneTap as _b,openGoogleGuideSheet as ac,openAvatarEditor as bc,xAskPerm as cc,xShareStreakCard as dc,openShareSheet as ec,xSharePrefs as fc,xSaveSharePrefs as gc,syncPublicShareCard as hc,I as a,Mt as b,Tt as c,wa as d,Et as e,$a as f,st as g,nt as h,va as i,ot as j,Oe as k,Bt as l,Ne as m,je as n,he as o,Ie as p,H as q,At as r,lt as s,Dt as t,qe as u,Ce as v,Lt as w,Sa as x,xa as y,K as z,Ma as A,Ta as B,Ea as C,jt as D,Ca as E,Ba as F,Aa as G,ke as H,ze as I,pt as J,z as K,pe as L,A as M,J as N,Y as O,_t as P,se as Q,Da as R,ht as S,Jt as T,La as U,Yt as V,Ut as W,Oa as X,Rt as Y,Ae as Z,ft as _,kt as $,ta as aa,Pe as ba,na as ca,b as da,Te as ea,Na as fa,h as ga,ee as ha,$t as ia,ce as ja,_e as ka,da as la,ja as ma,Ia as na,Ve as oa,qa as pa,Fa as qa,ua as ra,ma as sa,et as ta,za as ua,F as va,Pa as wa,_a as xa,oe as ya,pa as za,Ha as Aa,vt as Ba,Ja as Ca,Ya as Da,ya as Ea,Ga as Fa,Ua as Ga,Wa as Ha,Ka as Ia,Ra as Ja,Xa as Ka,Za as La,Qa as Ma,St as Na,Va as Oa};
