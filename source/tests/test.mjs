import assert from "assert";
const B="http://127.0.0.1:8790", ctl=(o)=>fetch("http://127.0.0.1:8799/ctl",{method:"POST",body:JSON.stringify(o)}).then(r=>r.json());
let pass=0,fail=0; const T=async(n,f)=>{try{await f();pass++;console.log("ok   "+n)}catch(e){fail++;console.log("FAIL "+n+"\n     "+String(e.stack).split("\n").slice(0,4).join("\n     "))}};
const call=async(t,p,b,h={})=>{const r=await fetch(B+"/api"+p,{method:b?"POST":"GET",headers:{"content-type":"application/json",...(t?{authorization:"Bearer "+t}:{}),...h},body:b?JSON.stringify(b):undefined});const x=await r.text();return{s:r.status,j:x.startsWith("{")&&!x.includes("\n{")?JSON.parse(x):x}};
const RID=()=>Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
const chat=async(t,text,x={})=>{const r=await fetch(B+"/api/bobo/chat",{method:"POST",headers:{authorization:"Bearer "+t,"content-type":"application/json"},body:JSON.stringify({rid:RID(),text,page:"index",...x})});const l=(await r.text()).trim().split("\n").map(x=>JSON.parse(x));const e=l.at(-1);return{...e,steps:l.filter(x=>x.t==="step").map(x=>x.text),raw:l}};
const items=async(t)=>{const r=await call(t,"/sync",{since:0,ops:[]});return r.j.changes};
const get=async(t,k,id)=>(await items(t)).find(x=>x.kind===k&&(!id||x.id===id));
const day=(n=0)=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const mk=async()=>{const t=(await call(null,"/device",{})).j.token;await call(t,"/sync",{since:0,ops:[{kind:"prefs",id:"tz",u:Date.now(),data:{tz:"UTC"}},{kind:"prefs",id:"prefs",u:Date.now(),data:{free:-1}}]});return t};
const today=day();
await ctl({reset:1});let a=await mk(), b=await mk();
await T("no session is refused",async()=>assert.equal((await call(null,"/bobo")).s,401));
await T("needs the person's agreement first",async()=>{const r=await chat(a,"hi");assert.equal(r.code,"consent");assert.equal((await ctl({})).log.length,0)});
for(const t of[a,b])await call(t,"/bobo/consent",{ok:true});
await ctl({reset:1});
let conv,taskId,act;
await T("create tasks through a tool call, stored in the real table",async()=>{
  await ctl({groq:[{calls:[["create_tasks",{tasks:[{name:"Read notes",minutes:30,time:"18:00",date:day(1)},{name:"Call Dad",date:day(1)},{name:"Pay rent",date:day(1),due:day(2)}]}]]},{text:"Added three."}]});
  const r=await chat(a,"Create three important tasks for tomorrow");assert.equal(r.t,"done");console.log("     D1 queries in this request:",await(await fetch(B+"/__count")).text());conv=r.msg.conv;act=r.msg.acts[0];
  assert.equal(r.msg.acts.length,1);assert.equal(act.state,"ok");assert.deepEqual(r.steps,["Adding to your plan"]);
  const l=(await items(a)).filter(x=>x.kind==="dtask");assert.equal(l.length,3);const t=l.find(x=>x.data.name==="Read notes");taskId=t.id;assert.equal(t.data.on,day(1));assert.equal(t.data.at,"18:00");assert.equal(t.data.min,30)});
await T("prompt: key in header only, no motivator names, size",async()=>{const{log}=await ctl({});const g=log[0];assert.equal(g.auth,"Bearer gk");assert(!g.u.includes("gk"));assert(!JSON.stringify(g.body).includes("Future me"));assert.equal(g.body.model,"openai/gpt-oss-120b");console.log("     request bytes",g.bytes,"~tokens",Math.round(g.bytes/4.2),"second",log[1].bytes)});
await T("conversation continues with receipts in context",async()=>{await ctl({reset:1,groq:[{text:"Yes."}]});await chat(a,"Did you add them?",{conv});const{log}=await ctl({});const s=JSON.stringify(log[0].body.messages);assert(s.includes("Create three important tasks")&&s.includes("receipts: done")&&s.includes(taskId))});
await T("undo removes what was created, twice is harmless",async()=>{const r=await call(a,"/bobo/undo",{id:act.id});assert.equal(r.j.state,"undone");assert.equal((await items(a)).filter(x=>x.kind==="dtask"&&!x.del).length,0);assert.equal((await call(a,"/bobo/undo",{id:act.id})).j.state,"undone")});
await T("Groq 500 falls back to Gemini, foreign calls get the documented signature",async()=>{
  await ctl({reset:1,groq:[{calls:[["create_tasks",{tasks:[{name:"Study",time:"17:00",minutes:45,date:today}]}]]},{status:500}],gemini:[{text:"Planned."}]});
  const r=await chat(a,"study at 17");assert.equal(r.msg.status,"ok");assert.equal(r.msg.text,"Planned.");
  const{log}=await ctl({});assert.deepEqual(log.map(x=>x.p),["groq","groq","gemini"]);assert.equal(log[2].auth,"mk");
  const c=log[2].body.contents;const k=c.find(x=>x.parts.some(p=>p.functionCall));assert.equal(k.parts[0].thoughtSignature,"skip_thought_signature_validator");assert(c.some(x=>x.parts.some(p=>p.functionResponse?.response?.result?.ok)));
  assert.equal((await items(a)).filter(x=>x.kind==="dtask"&&x.data?.name==="Study").length,1)});
await T("after the failure Groq rests, next message goes straight to Gemini; its own signature is returned",async()=>{
  await ctl({reset:1,gemini:[{calls:[["get_day",{date:today}]]},{text:"One thing."}]});await chat(a,"what's on today");const{log}=await ctl({});assert.deepEqual(log.map(x=>x.p),["gemini","gemini"]);assert(JSON.stringify(log[1].body).includes('"thoughtSignature":"SIG"'))});
await T("both providers down after a change: nothing lost, retry does not repeat it",async()=>{
  await new Promise(f=>setTimeout(f,20500));
  const rid=RID();await ctl({reset:1,groq:[{calls:[["create_tasks",{tasks:[{name:"Laundry",date:today}]}]]},{status:500}],gemini:[{status:503}]});
  const r=await chat(a,"laundry today",{rid});assert.equal(r.msg.status,"fail");assert.equal(r.msg.acts.length,1);assert(!JSON.stringify(r).includes("secret-echo"));
  await ctl({reset:1,groq:[{calls:[["create_tasks",{tasks:[{name:"Laundry",date:today}]}]]},{text:"It's on your list."}],gemini:[{calls:[["create_tasks",{tasks:[{name:"Laundry",date:today}]}]]},{text:"It's on your list."}]});
  const r2=await chat(a,"laundry today",{rid});assert.equal(r2.msg.status,"ok");assert.equal((await items(a)).filter(x=>x.kind==="dtask"&&x.data?.name==="Laundry").length,1);
  const r3=await chat(a,"laundry today",{rid});assert.equal(r3.msg.text,"It's on your list.")});
await T("rate limit with a short wait is retried once when both are limited",async()=>{await new Promise(f=>setTimeout(f,20500));await ctl({reset:1,groq:[{status:429,ra:2},{text:"Hello."}],gemini:[{status:429,ra:30},{text:"Hello."}]});const r=await chat(b,"hello");assert.equal(r.msg.status,"ok")});
await new Promise(f=>setTimeout(f,30500));
await T("wrong key: clear message, no detail leaked",async()=>{await ctl({reset:1,groq:[{status:401}],gemini:[{status:403}]});const r=await chat(b,"hello");assert.equal(r.msg.status,"fail");assert.match(r.msg.text,/refused/);assert(!r.msg.text.includes("401"))});
export{};
// 401 puts both to rest for 5 minutes: they are still tried when nothing else is left.
let g1={groq:[],gemini:[]};const both=(l)=>ctl({reset:1,groq:l,gemini:l});
await T("delete asks first; No keeps, Yes removes, history of ticks stays",async()=>{
  const id=(await items(a)).find(x=>x.kind==="dtask"&&x.data?.name==="Study").id;
  await both([{calls:[["mark_done",{date:today,ids:[id]}]]},{text:"Done."}]);const m=await chat(a,"study done");assert.equal(m.msg.acts[0].state,"ok");const td=await get(a,"tday",today);assert.equal(Object.values(td.data.t).filter(x=>x[0]).length,4);
  await both([{calls:[["delete_tasks",{ids:[id]}]]},{text:"Confirm below."}]);let r=await chat(a,"delete study");assert.equal(r.msg.acts[0].state,"wait");assert(!(await get(a,"dtask",id)).data.arch);
  assert.equal((await call(b,"/bobo/answer",{id:r.msg.acts[0].id,yes:true})).s,404);
  assert.equal((await call(a,"/bobo/answer",{id:r.msg.acts[0].id,yes:false})).j.state,"no");assert(!(await get(a,"dtask",id)).data.arch);
  await both([{calls:[["delete_tasks",{ids:[id]}]]},{text:"Confirm below."}]);r=await chat(a,"delete study");const y=await call(a,"/bobo/answer",{id:r.msg.acts[0].id,yes:true});assert.equal(y.j.state,"ok");assert.equal((await get(a,"dtask",id)).data.arch,true);
  await call(a,"/bobo/undo",{id:r.msg.acts[0].id});assert(!(await get(a,"dtask",id)).data.arch);
  await call(a,"/bobo/undo",{id:m.msg.acts[0].id});assert.equal(Object.values((await get(a,"tday",today)).data.t).filter(x=>x[0]).length,0)});
await T("isolation: another account cannot read, rename, delete, undo or change",async()=>{
  assert.equal((await call(b,"/bobo/open?id="+conv)).s,404);assert.equal((await call(b,"/bobo/rename",{id:conv,title:"x"})).s,404);await call(b,"/bobo/delete",{id:conv});assert.equal((await call(a,"/bobo/open?id="+conv)).s,200);
  const r=await chat(b,"hi",{conv});assert.equal(r.code,"gone");
  await both([{calls:[["update_tasks",{changes:[{id:taskId,name:"hacked"}]}]]},{text:"No such task."}]);const h=await chat(b,"rename it");assert.equal(h.msg.acts.length,0);assert.equal((await call(b,"/bobo/undo",{id:act.id})).s,404)});
await T("bad arguments and unknown tools never reach the data",async()=>{
  const n=(await items(b)).length;await both([{calls:[["create_tasks",{tasks:[{name:"x",time:"99:99"}]}],["run_sql",{q:"DROP TABLE items"}],["create_tasks",{tasks:[{name:"y",date:"2026-02-31"}]}],["constructor",{}]]},{text:"I couldn't."}]);
  const r=await chat(b,"break");assert.equal(r.msg.acts.length,0);assert.equal((await items(b)).length,n)});
await T("four-day workout plan is stored on the right dates with catalogue exercises; wrong names plan nothing",async()=>{
  const ds=[1,2,4,5].map(day);await both([{calls:[["plan_workouts",{days:[{date:ds[0],exercises:[{name:"Bench pres"}]}]}]]},{calls:[["plan_workouts",{days:ds.map((d,i)=>({date:d,exercises:[{name:i%2?"squats":"push ups",amount:12},{name:"Plank"}]}))}]]},{text:"Planned."}]);
  const r=await chat(a,"four day plan");assert.equal(r.msg.acts.length,1);for(const d of ds){const g=await get(a,"gday",d);assert.equal(g.data.p.length,2)}assert.equal((await get(a,"ex","L-plank")).data.unit,"s");
  await call(a,"/bobo/undo",{id:r.msg.acts[0].id});assert.equal((await get(a,"gday",ds[0])).data.p.length,0)});
await T("overlaps and free time are computed from the timetable",async()=>{
  await both([{calls:[["create_tasks",{tasks:[{name:"Lab",time:"10:00",minutes:90,date:day(3)},{name:"Gym class",time:"11:00",minutes:60,date:day(3)}]}]]},{calls:[["find_free_time",{date:day(3),minutes:60}]]},{text:"They overlap."}]);await chat(a,"add lab and class");
  const{log}=await ctl({});const s=JSON.stringify(log.at(-1).body);assert(s.includes("overlaps Gym class (11:00)"),"overlap");assert(s.includes("07:00-10:00")&&s.includes("12:00-22:30"),"free")});
await T("moving a repeating task to one date is refused with choices",async()=>{
  await both([{calls:[["create_tasks",{tasks:[{name:"Piano",days:["mon","wed"]}]}]]},{text:"ok"}]);await chat(a,"piano");const id=(await items(a)).find(x=>x.data?.name==="Piano").id;
  await both([{calls:[["update_tasks",{changes:[{id,date:day(2)}]}]]},{text:"Which?"}]);const r=await chat(a,"move piano");assert.equal(r.msg.acts.length,0);assert.equal((await get(a,"dtask",id)).data.days.length,2)});
const a0=a;a=await mk();await call(a,"/bobo/consent",{ok:true});
await T("progress uses real records",async()=>{
  const id="hist1",ops=[{kind:"dtask",id,u:Date.now(),data:{name:"German",min:10,at:"20:00",days:[0,1,2,3,4,5,6],from:day(-10)}}];for(let i=1;i<=10;i++)if(i%2)ops.push({kind:"tday",id:day(-i),u:Date.now(),data:{t:Object.fromEntries(["n00","n01","n02","n03"].map(p=>[id+"|"+p,[1,Date.now()]]))}});await call(a,"/sync",{since:0,ops});
  await both([{calls:[["get_progress",{days:14}]]},{text:"Half."}]);await chat(a,"how was my week");const{log}=await ctl({});const s=JSON.stringify(log.at(-1).body);assert(/German[^}]*of 10 days/.test(s),s.slice(-900));assert(s.includes("by_weekday_percent"))});
await T("research: invented links are dropped, live ones shown, no plan data in the request",async()=>{
  await ctl({reset:1,groq:[{calls:[["research",{question:"spaced repetition for engineering"}]]},{text:"Use spaced practice."}],gemini:[{calls:[["research",{question:"spaced repetition for engineering"}]]},{text:"Use spaced practice."}],research:[{text:"Practise in spaced sessions【1†L1】.\n\nSources:\nhttps://good.example.org/a\nhttps://bad.example.org/b"}]});
  const r=await chat(a,"best method?");console.log("     sources",JSON.stringify(r.msg.src));const{log}=await ctl({});const q=log.find(x=>x.p==="research");if(q){assert.deepEqual(r.msg.src.map(x=>x.u),["https://good.example.org/a"]);assert(!JSON.stringify(q.body).includes("Laundry"))}else throw new Error("research not attempted: "+log.map(x=>x.p))});
await T("reminders, quiet hours, goal, meals, rest day, library, people",async()=>{
  await both([{calls:[["set_reminders",{morning:"7:00",quiet_from:"22:30",quiet_to:"06:30"}],["set_goal",{goal:"Pass exams",date:day(90)}],["set_meal",{date:day(1),meal:"lunch",status:"booked"}],["set_rest_day",{date:day(6),rest:true}],["save_to_library",{title:"Roark's formulas",url:"example.com/r",status:"reading"}]]},{calls:[["add_person",{name:"Coach"}]]},{text:"All set."}]);
  const r=await chat(a,"setup"),cn=await(await fetch(B+"/__count")).text();assert.equal(r.msg.acts.length,5);console.log("     D1 queries with 5 changes:",cn);
  const p=(await get(a,"prefs","prefs")).data;assert.equal(p.remind.amAt,"07:00");assert.equal(p.remind.qon,true);assert.equal(p.profile.goal,"Pass exams");assert.equal(p.rest[day(6)],1);assert.equal((await get(a,"meal",day(1))).data.s.l,"booked");const l=(await get(a,"prefs","lib")).data;assert.equal(l.mylib.length,1);assert(!(await get(a,"circle")),"sixth change must be refused");});
a=a0;
await T("history, rename, delete one, delete all",async()=>{
  let l=(await call(a,"/bobo")).j;assert(l.ready&&l.ok&&l.convs.length>5);await call(a,"/bobo/rename",{id:conv,title:"Tomorrow"});assert.equal((await call(a,"/bobo/open?id="+conv)).j.title,"Tomorrow");assert.equal((await call(a,"/bobo/open?id="+conv)).j.msgs.length,4);
  await call(a,"/bobo/delete",{id:conv});assert.equal((await call(a,"/bobo/open?id="+conv)).s,404);await call(a,"/bobo/delete",{all:true});assert.equal((await call(a,"/bobo")).j.convs.length,0);assert((await items(a)).filter(x=>x.kind==="dtask").length>3)});
// Telegram
const hook="h".repeat(20);let up=1000;const tg=(from,text,cb)=>call(null,"/telegram/webhook",{update_id:++up,...(cb?{callback_query:{id:"q",from:{id:from,first_name:"T"},data:cb,message:{message_id:5,chat:{id:from,type:"private"}}}}:{message:{text,from:{id:from,first_name:"T"},chat:{id:from,type:"private"}}})},{"x-telegram-bot-api-secret-token":hook});
await T("Telegram: forged webhook refused",async()=>assert.equal((await call(null,"/telegram/webhook",{message:{}},{"x-telegram-bot-api-secret-token":"no"})).s,403));
let tk;
await T("Telegram: linking a device asks first, then the app gets the same account",async()=>{
  await ctl({reset:1});await tg(777,"/start");await call(null,"/health");const s=(await call(null,"/link/start",{})).j;await tg(777,"/start l_"+s.key);assert.equal((await call(null,"/link/status?key="+s.key)).j.state,"waiting");
  const l=(await ctl({})).tg.filter(x=>x.m==="sendMessage").at(-1);await tg(777,null,l.reply_markup.inline_keyboard[0][0].callback_data);const d=(await call(null,"/link/status?key="+s.key)).j;assert.equal(d.state,"done");tk=d.token});
await T("Telegram: consent, natural language, confirm, undo, shared history with the app",async()=>{
  await ctl({reset:1});await tg(777,"Remind me to study at 18:00");let t=(await ctl({})).tg;assert.match(t.at(-1).text,/I’m BOBO/);
  await both([{calls:[["create_tasks",{tasks:[{name:"Study",time:"18:00"}]}]]},{text:"I'll remind you at **18:00**."}]);await tg(777,null,"bo:on");
  assert.equal((await items(tk)).filter(x=>x.kind==="dtask").length,1);t=(await ctl({})).tg.at(-1);assert(t.text.includes("I'll remind you at 18:00."));const id=(await items(tk)).find(x=>x.kind==="dtask").id;
  await both([{calls:[["delete_tasks",{ids:[id]}]]},{text:"Sure?"}]);await tg(777,"delete it");t=(await ctl({})).tg.at(-1);await tg(777,null,t.reply_markup.inline_keyboard[0][0].callback_data);assert.equal((await get(tk,"dtask",id)).data.arch,true);
  t=(await ctl({})).tg.at(-1);await tg(777,null,t.reply_markup.inline_keyboard[0][0].callback_data);assert(!(await get(tk,"dtask",id)).data.arch);
  const c=(await call(tk,"/bobo")).j.convs;assert.equal(c.length,1);assert.equal(c[0].src,"telegram")});
await T("Telegram: the same update delivered twice acts once",async()=>{await both([{calls:[["create_tasks",{tasks:[{name:"Once"}]}]]},{text:"ok"}]);up++;const body={update_id:up,message:{text:"add once",from:{id:777},chat:{id:777,type:"private"}}};const h={"x-telegram-bot-api-secret-token":hook};await Promise.all([call(null,"/telegram/webhook",body,h),call(null,"/telegram/webhook",body,h)]);assert.equal((await items(tk)).filter(x=>x.data?.name==="Once").length,1);assert(!(await ctl({})).tg.some(x=>/went wrong/.test(x.text||"")))});
await T("Telegram: old commands still work",async()=>{await ctl({reset:1});for(const c of["/today","/done","/next","/week","/progress","/workout","/remind","/habits","/help","/streak"])assert.equal((await tg(777,c)).s,200);const t=(await ctl({})).tg.filter(x=>x.m==="sendMessage");assert.equal(t.length,10);assert(!t.some(x=>/went wrong/.test(x.text)))});
await T("Telegram: /bobo off returns to quick tasks",async()=>{await tg(777,"/bobo off");await ctl({reset:1});await tg(777,"Read 20m 07:00");const r=await ctl({});assert.match(r.tg.at(-1).text,/Add as a task/);assert.equal(r.log.length,0)});
await T("wrong pairing codes no longer cancel other people's codes; guesses are limited",async()=>{await ctl({reset:1});await tg(777,"/link");const code=/\d{6}/.exec((await ctl({})).tg.at(-1).text)[0];for(let i=0;i<8;i++)await call(null,"/pair",{code:"000000"});assert.equal((await call(null,"/pair",{code})).s,200);for(let i=0;i<4;i++)await call(null,"/pair",{code:"000000"});assert.equal((await call(null,"/pair",{code:"000000"})).s,429)});
await T("scheduled reminders: quiet hours hold them, otherwise they go out",async()=>{
  const hm=new Date().toISOString().slice(11,16);const set=(q)=>call(tk,"/sync",{since:0,ops:[{kind:"prefs",id:"tz",u:Date.now(),data:{tz:"UTC"}},{kind:"prefs",id:"prefs",u:Date.now(),data:{free:-1,remind:{am:false,pm:false,gym:false,qon:q,qf:"00:00",qt:"23:59"}}},{kind:"dtask",id:"rq",u:Date.now(),data:{name:"Now task",min:5,at:hm,on:today,days:[],from:today}}]});
  await set(true);await ctl({reset:1});await call(null,"/cron",{},{"x-cron-key":"ck"});assert.equal((await ctl({})).tg.length,0);await set(false);await call(null,"/cron",{},{"x-cron-key":"ck"});assert((await ctl({})).tg.some(x=>/Now task/.test(x.text)))});
await T("daily limit per person",async()=>{let r;for(let i=0;i<40;i++){r=await chat(b,"x"+i);if(r.t==="error")break}assert.equal(r.code,"limit")});
await T("deleting the account removes conversations",async()=>{await call(tk,"/account/delete",{confirm:"delete"});assert.equal((await call(tk,"/bobo")).s,401)});
console.log(`\n${pass} passed, ${fail} failed`);
