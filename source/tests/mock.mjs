import http from "http";
let q={groq:[],grok:[],gemini:[],research:[]}, log=[], tg=[], push=[]; 
http.createServer((req,res)=>{let b="";req.on("data",c=>b+=c).on("end",async()=>{
 const send=(s,o,h={})=>{res.writeHead(s,{"content-type":"application/json",...h});res.end(JSON.stringify(o))};
 if(req.url==="/ctl"){const j=JSON.parse(b||"{}");if(j.reset){q={groq:[],grok:[],gemini:[],research:[]};log=[];tg=[];push=[]}for(const k in j)if(q[k])q[k].push(...j[k]);return send(200,{log,tg,push,left:q})}
 const u=req.headers["x-url"]||"";
 if(u.includes("push.gone.test")){push.push({u,status:410,auth:req.headers["x-auth"],enc:req.headers["x-content-encoding"]});return send(410,{error:"gone"})}
 if(u.includes("push.err.test")){push.push({u,status:503,auth:req.headers["x-auth"],enc:req.headers["x-content-encoding"]});return send(503,{error:"temp"})}
 if(u.includes("push.example.test")){push.push({u,status:201,auth:req.headers["x-auth"],enc:req.headers["x-content-encoding"],topic:req.headers["x-topic"]||"",bytes:b.length});return send(201,{ok:true})}
 const j=b?JSON.parse(b):{};
 if(u.includes("api.telegram.org")){tg.push({m:u.split("/").pop(),...j});return send(200,{ok:true,result:{username:"boringo_test_bot"}})}
 const p=u.includes("api.x.ai")?"grok":u.includes("groq.com")?(j.tools?.[0]?.type==="browser_search"?"research":"groq"):u.includes("generativelanguage")?"gemini":null;
 if(!p){log.push({p:"web",u});return send(u.includes("bad")?404:200,{})}
 log.push({p,u,auth:req.headers["x-auth"],bytes:b.length,body:j});
 let r=q[p].shift()??{text:"(mock default)"};
 if(r.delay)await new Promise(f=>setTimeout(f,r.delay));
 if(r.status)return send(r.status,{error:{message:"secret-echo"}},r.ra?{"retry-after":String(r.ra)}:{});
 if(p==="gemini"&&u.includes("/interactions"))return send(200,{id:"int-"+Date.now(),steps:[{type:"model_output",content:[{type:"text",text:r.text||"Transcribed text"}]}],usage:{total_input_tokens:50,total_output_tokens:15}});
 if(p==="gemini")return send(200,{candidates:[{content:{role:"model",parts:[...(r.text?[{text:r.text}]:[]),...(r.calls||[]).map((c,i)=>({functionCall:{id:"g"+i+Math.random().toString(36).slice(2,6),name:c[0],args:c[1]},...(i?{}:{thoughtSignature:"SIG"})}))]},...(r.ground?{groundingMetadata:r.ground}:{})}],usageMetadata:{promptTokenCount:100,candidatesTokenCount:20}});
 send(200,{choices:[{message:{role:"assistant",content:r.text||null,...(r.calls?{tool_calls:r.calls.map((c,i)=>({id:"c"+i+Math.random().toString(36).slice(2,6),type:"function",function:{name:c[0],arguments:typeof c[1]==="string"?c[1]:JSON.stringify(c[1])}}))}:{})}}],usage:{prompt_tokens:100,completion_tokens:20}});
})}).listen(8799,()=>console.log("mock"));
