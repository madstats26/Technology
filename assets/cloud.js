/* Sign-in, progress sync, classes, tasks and live battles.
   Two back ends with the same functions:
   - "cloud": Supabase (when assets/config.js has a URL and key)
   - "demo":  everything kept in this browser, so the features can be tried before the database is set up */
(function(T){
"use strict";
if(!T||T.cloud)return;
var CFG=window.TECH_CONFIG||{},CLOUD=!!(CFG.supabaseUrl&&CFG.supabaseKey);
var C=T.cloud={mode:CLOUD?"cloud":"demo",ms:!!(CLOUD&&CFG.microsoft)};
var BASE=T.BASE||"";
function lget(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lset(k,v){try{T._applying=true;localStorage.setItem(k,JSON.stringify(v))}catch(e){}T._applying=false}
function uid(){return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==="x"?r:(r&3|8)).toString(16)})}
var WORDS=["BLUE","RED","GOLD","GREEN","SILVER","ORANGE","PURPLE","BRONZE","GEAR","CAM","LEVER","BOLT","SPRING","PULLEY","CIRCUIT","MOTOR","ROBOT","SENSOR","LASER","BRIDGE","TOWER","ROCKET","MAGNET","SOCKET"];
C.makeCode=function(){return T.pick(WORDS.slice(0,8))+"-"+T.pick(WORDS.slice(8))+"-"+(10+Math.floor(Math.random()*90))};

/* ---------- who is signed in ---------- */
C.me=function(){return lget("tech-cloud-me",null)};
function setMe(m){lset("tech-cloud-me",m&&m.role?m:null);C.chip();return m}

/* ---------- the data we sync ---------- */
function collect(){var data={},st=lget("tech-cloud-stamps",{});for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(T.SYNC_RE.test(k)&&!T.SYNC_SKIP.test(k)){try{data[k]=JSON.parse(localStorage.getItem(k))}catch(e){data[k]=localStorage.getItem(k)}}}return {data:data,stamps:st}}
function mergeProgress(a,b){a=a||{};b=b||{};var o={games:{},badges:{},days:[]};[a,b].forEach(function(p){Object.keys(p.badges||{}).forEach(function(k){if(!o.badges[k]||p.badges[k]<o.badges[k])o.badges[k]=p.badges[k]});(p.days||[]).forEach(function(d){if(o.days.indexOf(d)<0)o.days.push(d)})});
 var gk={};Object.keys(a.games||{}).concat(Object.keys(b.games||{})).forEach(function(k){gk[k]=1});Object.keys(gk).forEach(function(k){var x=(a.games||{})[k],y=(b.games||{})[k];o.games[k]=!x?y:!y?x:((y.plays||0)>(x.plays||0)?y:x)});o.days.sort();return o}
/* apply remote data where it is newer; returns true if anything changed */
function apply(remote){if(!remote||!remote.data)return false;var st=lget("tech-cloud-stamps",{}),rs=remote.stamps||{},changed=false;
 Object.keys(remote.data).forEach(function(k){if(!T.SYNC_RE.test(k)||T.SYNC_SKIP.test(k))return;var rv=remote.data[k];
  if(k==="tech-progress"){var lv=lget(k,null),m=mergeProgress(lv,rv);if(JSON.stringify(m)!==JSON.stringify(lv)){lset(k,m);changed=true}return}
  if((rs[k]||0)>(st[k]||0)||localStorage.getItem(k)===null){var s=typeof rv==="string"?rv:JSON.stringify(rv);if(localStorage.getItem(k)!==s){T._applying=true;try{localStorage.setItem(k,s)}catch(e){}T._applying=false;changed=true}st[k]=Math.max(rs[k]||0,st[k]||0)}});
 lset("tech-cloud-stamps",st);return changed}

/* ======================= DEMO BACK END ======================= */
var D={db:function(){var d=lget("tech-demo-db",{classes:[],students:[],progress:{},tasks:[],done:[],results:[]});d.exams=d.exams||[];d.keys=d.keys||{};d.xres=d.xres||[];d.plans=d.plans||[];return d},put:function(db){lset("tech-demo-db",db)},
 device:function(){var d=localStorage.getItem("tech-demo-device");if(!d){d=uid();T._applying=true;localStorage.setItem("tech-demo-device",d);T._applying=false}return d}};
function P(v){return Promise.resolve(v)}
function E(msg){return Promise.reject(new Error(msg))}
var demo={
 whoami:function(){return P(C.me()||{role:null})},
 teacherDemo:function(){return P(setMe({role:"teacher",name:"Mr Madden (demo)",demo:true}))},
 signInCode:function(code){var db=D.db(),s=db.students.filter(function(x){return x.code===String(code).trim().toUpperCase()})[0];if(!s)return E("That code was not found. Check it with your teacher.");var c=db.classes.filter(function(x){return x.id===s.class_id})[0];
  return P(setMe({role:"student",name:s.name,student_id:s.id,class_id:s.class_id,class_name:c&&c.name,year:c&&c.year,demo:true}))},
 signInEmail:function(){return E("Email sign-in starts working once the site is connected to its database.")},
 signInPassword:function(){return E("Password sign-in starts working once the site is connected to its database.")},
 setPassword:function(){return E("Passwords start working once the site is connected to its database.")},
 signInMicrosoft:function(){return E("Microsoft sign-in starts working once the site is connected to its database. For now, try a class code.")},
 signOut:function(){setMe(null);return P()},
 push:function(){var m=C.me();if(!m||m.role!=="student")return P();var db=D.db(),x=collect();db.progress[m.student_id]={data:x.data,stamps:x.stamps,updated_at:new Date().toISOString()};D.put(db);return P()},
 pull:function(){var m=C.me();if(!m||m.role!=="student")return P(false);return P(apply(D.db().progress[m.student_id]))},
 classes:function(){return P(D.db().classes)},
 createClass:function(name,year){var db=D.db(),c={id:uid(),name:name,year:year,created_at:new Date().toISOString()};db.classes.push(c);D.put(db);return P(c)},
 updateClass:function(id,patch){var db=D.db();db.classes.forEach(function(c){if(c.id===id)Object.assign(c,patch)});D.put(db);return P()},
 deleteClass:function(id){var db=D.db();db.classes=db.classes.filter(function(c){return c.id!==id});db.students.forEach(function(s){if(s.class_id===id)s.class_id=null});db.tasks=db.tasks.filter(function(t){return t.class_id!==id});D.put(db);return P()},
 students:function(classId){return P(D.db().students.filter(function(s){return classId===null?!s.class_id:s.class_id===classId}))},
 addStudents:function(classId,names){var db=D.db(),used={};db.students.forEach(function(s){used[s.code]=1});var out=names.map(function(n){var code;do{code=C.makeCode()}while(used[code]);used[code]=1;return {id:uid(),class_id:classId,name:n,code:code,created_at:new Date().toISOString()}});db.students=db.students.concat(out);D.put(db);return P(out)},
 updateStudent:function(id,patch){var db=D.db();db.students.forEach(function(s){if(s.id===id)Object.assign(s,patch)});D.put(db);return P()},
 deleteStudent:function(id){var db=D.db();db.students=db.students.filter(function(s){return s.id!==id});delete db.progress[id];D.put(db);return P()},
 progress:function(ids){var db=D.db();return P(ids.map(function(id){var p=db.progress[id];return p?{student_id:id,data:p.data,updated_at:p.updated_at}:null}).filter(Boolean))},
 tasks:function(classId){var db=D.db(),m=C.me();var cid=classId||(m&&m.class_id);return P(db.tasks.filter(function(t){return t.class_id===cid}).sort(function(a,b){return (a.due||"")<(b.due||"")?-1:1}))},
 createTask:function(t){var db=D.db();t.id=uid();t.created_at=new Date().toISOString();db.tasks.push(t);D.put(db);return P(t)},
 deleteTask:function(id){var db=D.db();db.tasks=db.tasks.filter(function(t){return t.id!==id});db.done=db.done.filter(function(d){return d.task_id!==id});D.put(db);return P()},
 done:function(taskIds){var db=D.db();return P(db.done.filter(function(d){return taskIds.indexOf(d.task_id)>=0}))},
 myDone:function(){var db=D.db(),m=C.me();return P(db.done.filter(function(d){return m&&d.student_id===m.student_id}))},
 markDone:function(taskId,on){var db=D.db(),m=C.me();if(!m)return E("Sign in first");db.done=db.done.filter(function(d){return !(d.task_id===taskId&&d.student_id===m.student_id)});if(on!==false)db.done.push({task_id:taskId,student_id:m.student_id,done_at:new Date().toISOString()});D.put(db);return P()},
 results:function(classId){return P(D.db().results.filter(function(r){return r.class_id===classId}).reverse())},
 saveBattle:function(classId,title,results){var db=D.db();db.results.push({id:uid(),class_id:classId,title:title,results:results,created_at:new Date().toISOString()});D.put(db);return P()},
 exams:function(classId){return P(D.db().exams.filter(function(e){return e.class_id===classId}).sort(function(a,b){return (a.due||"9999")<(b.due||"9999")?-1:1}))},
 examKey:function(id){return P(D.db().keys[id]||[])},
 saveExam:function(ex,key){var db=D.db(),row;if(ex.id){db.exams.forEach(function(e){if(e.id===ex.id){Object.assign(e,ex);row=e}})}else{row=Object.assign({id:uid(),released:false,created_at:new Date().toISOString()},ex);db.exams.push(row)}if(key)db.keys[row.id]=key;D.put(db);return P(row)},
 deleteExam:function(id){var db=D.db();db.exams=db.exams.filter(function(e){return e.id!==id});delete db.keys[id];db.xres=db.xres.filter(function(r){return r.exam_id!==id});D.put(db);return P()},
 examResults:function(ids){return P(D.db().xres.filter(function(r){return ids.indexOf(r.exam_id)>=0}))},
 setResult:function(examId,studentId,patch){var db=D.db(),r=db.xres.filter(function(x){return x.exam_id===examId&&x.student_id===studentId})[0];if(!r){r={exam_id:examId,student_id:studentId,answers:null,marks:null,score:null,needs_marking:false,submitted_at:null};db.xres.push(r)}Object.assign(r,patch,{updated_at:new Date().toISOString()});D.put(db);return P(r)},
 clearResult:function(examId,studentId){var db=D.db();db.xres=db.xres.filter(function(x){return !(x.exam_id===examId&&x.student_id===studentId)});D.put(db);return P()},
 myExams:function(){var db=D.db(),m=C.me();if(!m||m.role!=="student")return P([]);return P(db.exams.filter(function(e){return e.students.indexOf(m.student_id)>=0&&(e.kind==="online"||e.released)}).map(function(e){var r=db.xres.filter(function(x){return x.exam_id===e.id&&x.student_id===m.student_id})[0]||{};
   var now=Date.now(),open=(!e.opens_at||now>=Date.parse(e.opens_at))&&(!e.closes_at||now<=Date.parse(e.closes_at)+6e5);
   return {id:e.id,title:e.title,kind:e.kind,max_marks:e.max_marks,due:e.due,created_at:e.created_at,released:e.released,opens_at:e.opens_at||null,closes_at:e.closes_at||null,server_now:new Date().toISOString(),questions:(e.kind==="online"&&!r.submitted_at&&open)||e.released?e.questions:null,submitted_at:r.submitted_at||null,score:e.released?(r.score===undefined?null:r.score):null,marks:e.released?r.marks||null:null,answers:e.released?r.answers||null:null,key:e.released?db.keys[e.id]||null:null}}))},
 submitExam:function(id,ans){var db=D.db(),m=C.me();if(!m||m.role!=="student")return E("Sign in first.");var e=db.exams.filter(function(x){return x.id===id&&x.kind==="online"&&x.students.indexOf(m.student_id)>=0})[0];if(!e)return E("That exam was not found.");
   if(e.opens_at&&Date.now()<Date.parse(e.opens_at))return E("This exam isn't open yet.");if(e.closes_at&&Date.now()>Date.parse(e.closes_at)+6e5)return E("This exam has closed.");
   if(db.xres.some(function(x){return x.exam_id===id&&x.student_id===m.student_id&&x.submitted_at}))return E("You have already handed in this exam.");
   var mk=C.markExam(e.questions,db.keys[id]||[],ans);db.xres=db.xres.filter(function(x){return !(x.exam_id===id&&x.student_id===m.student_id)});db.xres.push({exam_id:id,student_id:m.student_id,answers:ans,marks:mk.marks,score:mk.score,needs_marking:mk.pending,submitted_at:new Date().toISOString(),updated_at:new Date().toISOString()});D.put(db);return P({submitted:true})},
 plans:function(classId){return P(D.db().plans.filter(function(p){return p.class_id===classId}))},
 savePlan:function(classId,unitId,patch){var db=D.db(),r=db.plans.filter(function(p){return p.class_id===classId&&p.unit_id===unitId})[0];if(!r){r={class_id:classId,unit_id:unitId,starts:null,done:false,notes:null};db.plans.push(r)}Object.assign(r,patch,{updated_at:new Date().toISOString()});D.put(db);return P(r)},
 listDocs:function(){return P([])},
 uploadDoc:function(){return E("Documents can be stored once the site is connected to its database.")},
 docUrl:function(){return E("Documents can be stored once the site is connected to its database.")},
 deleteDoc:function(){return P()},
 channel:function(pin,on){var bc=new BroadcastChannel("tech-battle-"+pin);bc.onmessage=function(e){on(e.data)};return P({send:function(t,p){var m=Object.assign({t:t},p||{});bc.postMessage(m)},close:function(){bc.close()}})}
};

/* ======================= SUPABASE BACK END ======================= */
var sbP=null;
function sb(){if(sbP)return sbP;sbP=new Promise(function(res,rej){if(window.supabase&&window.supabase.createClient)return res();var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";s.onload=res;s.onerror=function(){rej(new Error("Couldn't reach the sign-in service. Check the internet connection."))};document.head.appendChild(s)}).then(function(){return window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce"}})});return sbP}
function q(p){return p.then(function(r){if(r.error)throw new Error(r.error.message);return r.data})}
var cloud={
 whoami:function(){return sb().then(function(c){return c.auth.getSession().then(function(s){if(!s.data.session)return setMe(null)||{role:null};
   /* an expired or rejected sign-in: try to renew it once; if that fails, sign out on this device so the page offers sign-in instead of hanging */
   var who=function(){return c.rpc("whoami").then(function(r){if(r.error&&/jwt|token/i.test(r.error.message))return c.auth.refreshSession().then(function(rr){if(rr.error||!rr.data||!rr.data.session)throw {expired:true};return q(c.rpc("whoami"))});if(r.error)throw new Error(r.error.message);return r.data})};
   return who().then(function(m){
   if(!m.role&&s.data.session.user&&s.data.session.user.email)return q(c.rpc("claim_email")).then(setMe);return setMe(m.role?m:null)||m}).catch(function(e){if(e&&e.expired)return c.auth.signOut({scope:"local"}).catch(function(){}).then(function(){setMe(null);if(T.toast)T.toast("Your sign-in had expired. Please sign in again.");return {role:null}});throw e})})})},
 signInMicrosoft:function(){sessionStorage.setItem("tech-cloud-new","1");return sb().then(function(c){return q(c.auth.signInWithOAuth({provider:"azure",options:{scopes:"email openid profile",redirectTo:location.href.split("#")[0].split("?")[0]}}))})},
 signInPassword:function(email,pw){return sb().then(function(c){return c.auth.signInWithPassword({email:email,password:pw}).then(function(r){if(r.error)throw new Error(/invalid/i.test(r.error.message)?"That email and password don't match. If you haven't set a password yet, use the email link first.":r.error.message);return cloud.whoami()})})},
 setPassword:function(pw){return sb().then(function(c){return q(c.auth.updateUser({password:pw}))})},
 signInEmail:function(email){return sb().then(function(c){return q(c.auth.signInWithOtp({email:email,options:{emailRedirectTo:location.href.split("#")[0].split("?")[0],shouldCreateUser:true}}))})},
 signInCode:function(code){return sb().then(function(c){return c.auth.getSession().then(function(s){return s.data.session?null:q(c.auth.signInAnonymously())}).then(function(){return q(c.rpc("claim_code",{c:code}))}).then(setMe)})},
 signOut:function(){return sb().then(function(c){return c.auth.signOut()}).then(function(){setMe(null)})},
 push:function(){var m=C.me();if(!m||m.role!=="student")return P();var x=collect();return sb().then(function(c){return q(c.from("progress").upsert({student_id:m.student_id,data:x.data,stamps:x.stamps,updated_at:new Date().toISOString()}))})},
 pull:function(){var m=C.me();if(!m||m.role!=="student")return P(false);return sb().then(function(c){return q(c.from("progress").select("data,stamps").eq("student_id",m.student_id).maybeSingle())}).then(apply)},
 classes:function(){return sb().then(function(c){return q(c.from("classes").select("*").order("created_at"))})},
 createClass:function(name,year){return sb().then(function(c){return c.auth.getUser().then(function(u){return q(c.from("classes").insert({teacher:u.data.user.id,name:name,year:year}).select().single())})})},
 updateClass:function(id,patch){return sb().then(function(c){return q(c.from("classes").update(patch).eq("id",id))})},
 deleteClass:function(id){return sb().then(function(c){return q(c.from("classes").delete().eq("id",id))})},
 students:function(classId){return sb().then(function(c){var r=c.from("students").select("*").order("name");return q(classId===null?r.is("class_id",null):r.eq("class_id",classId))})},
 addStudents:function(classId,names){return sb().then(function(c){var rows=names.map(function(n){return {class_id:classId,name:n,code:C.makeCode()}});return q(c.from("students").insert(rows).select())})},
 updateStudent:function(id,patch){return sb().then(function(c){return q(c.from("students").update(patch).eq("id",id))})},
 deleteStudent:function(id){return sb().then(function(c){return q(c.from("students").delete().eq("id",id))})},
 progress:function(ids){if(!ids.length)return P([]);return sb().then(function(c){return q(c.from("progress").select("student_id,data,updated_at").in("student_id",ids))})},
 tasks:function(classId){return sb().then(function(c){var r=c.from("tasks").select("*").order("due",{ascending:true});return q(classId?r.eq("class_id",classId):r)})},
 createTask:function(t){return sb().then(function(c){return q(c.from("tasks").insert(t).select().single())})},
 deleteTask:function(id){return sb().then(function(c){return q(c.from("tasks").delete().eq("id",id))})},
 done:function(taskIds){if(!taskIds.length)return P([]);return sb().then(function(c){return q(c.from("task_done").select("*").in("task_id",taskIds))})},
 myDone:function(){return sb().then(function(c){return q(c.from("task_done").select("task_id,done_at"))})},
 markDone:function(taskId,on){var m=C.me();return sb().then(function(c){return on===false?q(c.from("task_done").delete().eq("task_id",taskId).eq("student_id",m.student_id)):q(c.from("task_done").upsert({task_id:taskId,student_id:m.student_id}))})},
 results:function(classId){return sb().then(function(c){return q(c.from("battle_results").select("*").eq("class_id",classId).order("created_at",{ascending:false}).limit(20))})},
 saveBattle:function(classId,title,results){return sb().then(function(c){return q(c.from("battle_results").insert({class_id:classId,title:title,results:results}))})},
 exams:function(classId){return sb().then(function(c){return q(c.from("exams").select("*").eq("class_id",classId).order("due",{ascending:true,nullsFirst:false}))})},
 examKey:function(id){return sb().then(function(c){return q(c.from("exam_keys").select("key").eq("exam_id",id).maybeSingle())}).then(function(r){return r?r.key:[]})},
 saveExam:function(ex,key){return sb().then(function(c){var body=Object.assign({},ex);delete body.id;delete body.created_at;var p=ex.id?q(c.from("exams").update(body).eq("id",ex.id).select().single()):q(c.from("exams").insert(body).select().single());
   return p.then(function(row){return key?q(c.from("exam_keys").upsert({exam_id:row.id,key:key})).then(function(){return row}):row})})},
 deleteExam:function(id){return sb().then(function(c){return q(c.from("exams").delete().eq("id",id))})},
 examResults:function(ids){if(!ids.length)return P([]);return sb().then(function(c){return q(c.from("exam_results").select("*").in("exam_id",ids))})},
 setResult:function(examId,studentId,patch){return sb().then(function(c){return q(c.from("exam_results").upsert(Object.assign({exam_id:examId,student_id:studentId,updated_at:new Date().toISOString()},patch)).select().single())})},
 clearResult:function(examId,studentId){return sb().then(function(c){return q(c.from("exam_results").delete().eq("exam_id",examId).eq("student_id",studentId))})},
 myExams:function(){return sb().then(function(c){return q(c.rpc("my_exams"))}).then(function(r){return r||[]})},
 submitExam:function(id,ans){return sb().then(function(c){return q(c.rpc("submit_exam",{e:id,ans:ans}))})},
 plans:function(classId){return sb().then(function(c){return q(c.from("class_plans").select("*").eq("class_id",classId))})},
 savePlan:function(classId,unitId,patch){return sb().then(function(c){return q(c.from("class_plans").upsert(Object.assign({class_id:classId,unit_id:unitId,updated_at:new Date().toISOString()},patch)).select().single())})},
 listDocs:function(){return sb().then(function(c){return q(c.storage.from("planning").list("",{limit:500,sortBy:{column:"name",order:"asc"}}))}).then(function(r){return (r||[]).filter(function(f){return f.id&&f.name!==".emptyFolderPlaceholder"})})},
 uploadDoc:function(file){var safe=String(file.name).replace(/[^A-Za-z0-9 ._()-]+/g,"_").replace(/^\.+/,"")||"document";
   return sb().then(function(c){var up=function(n){return c.storage.from("planning").upload(n,file,{upsert:false,contentType:file.type||undefined}).then(function(r){if(r.error&&/exist|duplicate/i.test(r.error.message)){var i=n.lastIndexOf(".");return up((i>0?n.slice(0,i):n)+" (new)"+(i>0?n.slice(i):""))}if(r.error)throw new Error(r.error.message);return r.data})};return up(safe)})},
 docUrl:function(name){return sb().then(function(c){return q(c.storage.from("planning").createSignedUrl(name,3600))}).then(function(d){return d.signedUrl})},
 deleteDoc:function(name){return sb().then(function(c){return q(c.storage.from("planning").remove([name]))})},
 channel:function(pin,on){return sb().then(function(c){var ch=c.channel("battle-"+pin,{config:{broadcast:{self:false}}});ch.on("broadcast",{event:"m"},function(e){on(e.payload)});return new Promise(function(res){ch.subscribe(function(st){if(st==="SUBSCRIBED")res({send:function(t,p){ch.send({type:"broadcast",event:"m",payload:Object.assign({t:t},p||{})})},close:function(){c.removeChannel(ch)}})})})})}
};
var B=CLOUD?cloud:demo;
Object.keys(demo).forEach(function(k){if(!C[k])C[k]=function(){return (B[k]||demo[k]).apply(null,arguments)}});
C.teacherDemo=function(){return CLOUD?E("The demo teacher view is only available before the site is connected."):demo.teacherDemo()};

/* ---------- exams: marking (used in demo mode; the database marks real exams the same way) and grades ---------- */
C.markExam=function(qs,key,ans){var marks=[],score=0,pending=false,norm=function(v){return String(v==null?"":v).trim().replace(/\s+/g," ").toLowerCase()},isNum=function(v){return /^\s*-?\d+(\.\d+)?\s*$/.test(String(v==null?"":v))};
 (qs||[]).forEach(function(qq,i){var m=+qq.m||1,k=(key||[])[i],a=(ans||[])[i],got=0;
  if(qq.type==="written"){got=null;pending=true}
  else if(a===null||a===undefined||!k){got=0}
  else if(qq.type==="mcq"){if(String(a)===String(k.a))got=m}
  else if(qq.type==="num"){if(isNum(a)&&isNum(k.a)&&Math.abs(parseFloat(a)-parseFloat(k.a))<=(+k.tol||0)+1e-9)got=m}
  else if(qq.type==="text"){if((k.a||[]).some(function(t){return norm(t)===norm(a)}))got=m}
  marks.push(got);score+=got||0});
 return {marks:marks,score:score,pending:pending}};
/* Junior Cycle descriptors for 1st-3rd year, Leaving Cert higher level grades for 5th-6th year */
C.grade=function(pct,year){if(pct===null||pct===undefined||isNaN(pct))return "";var y=String(year).toLowerCase();
 if(y==="5"||y==="6"){var g=pct>=90?1:pct>=80?2:pct>=70?3:pct>=60?4:pct>=50?5:pct>=40?6:pct>=30?7:8;return "H"+g}
 if(y==="1"||y==="2"||y==="3")return pct>=90?"Distinction":pct>=75?"Higher Merit":pct>=55?"Merit":pct>=40?"Achieved":pct>=20?"Partially Achieved":"Not Graded";
 return ""};

/* ---------- signing in on a shared device ---------- */
C.localHas=function(){var x=collect().data;return Object.keys(x).some(function(k){return k!=="tech-year"&&k!=="tech-cloud-stamps"})};
C.wipeLocal=function(){var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(T.SYNC_RE.test(k)&&!T.SYNC_SKIP.test(k))ks.push(k)}T._applying=true;ks.forEach(function(k){localStorage.removeItem(k)});localStorage.removeItem("tech-cloud-stamps");localStorage.removeItem("tech-cloud-tasks");T._applying=false};
C.remote=function(){var m=C.me();if(!m||m.role!=="student")return P(null);if(!CLOUD)return P(D.db().progress[m.student_id]||null);return sb().then(function(c){return q(c.from("progress").select("data,stamps").eq("student_id",m.student_id).maybeSingle())})};
/* keepLocal: true = add this device's progress to the account; false = start from the account only */
C.adopt=function(keepLocal){return C.remote().then(function(r){if(!keepLocal)C.wipeLocal();apply(r);sessionStorage.setItem("tech-cloud-pulled","1");sessionStorage.removeItem("tech-cloud-new");return C.push()})};
C.signOutAll=function(){return C.push().catch(function(){}).then(function(){return C.signOut()}).then(function(){C.wipeLocal();sessionStorage.removeItem("tech-cloud-pulled")})};

/* ---------- tasks into "What's due" ---------- */
C.refreshTasks=function(){var m=C.me();if(!m||m.role!=="student"){lset("tech-cloud-tasks",[]);return P([])}
 var tk=m.class_id?Promise.all([C.tasks(),C.myDone()]):P([[],[]]);
 return Promise.all([tk,C.myExams().catch(function(){return []})]).then(function(z){var r=z[0],done={};r[1].forEach(function(d){done[d.task_id]=1});var list=r[0].map(function(t){return {id:t.id,date:t.due||"",title:t.title,note:(t.note?t.note+" · ":"")+(done[t.id]?"done ✓":"set by your teacher"),url:t.url,who:["all"],done:!!done[t.id]}});
  (z[1]||[]).forEach(function(e){if(e.kind!=="online"||e.submitted_at||e.released)return;var closed=e.closes_at&&Date.now()>Date.parse(e.closes_at)+6e5;if(closed)return;
   var d=e.opens_at?String(e.opens_at).slice(0,10):e.closes_at?String(e.closes_at).slice(0,10):(e.due||"");
   list.push({id:"exam-"+e.id,exam:true,date:d,title:"Exam: "+e.title,note:e.opens_at&&Date.now()<Date.parse(e.opens_at)?"online exam · opens "+new Date(e.opens_at).toLocaleString("en-IE",{weekday:"short",hour:"2-digit",minute:"2-digit"}):"online exam · to do",url:BASE+"exams.html#sit="+e.id,who:["all"],done:false})});
  lset("tech-cloud-tasks",list);return list})};

/* ---------- automatic sync ---------- */
var pt=null;C.dirty=function(){var m=C.me();if(!m||m.role!=="student")return;clearTimeout(pt);pt=setTimeout(function(){C.push().catch(function(){})},4000)};
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&pt){clearTimeout(pt);pt=null;C.push().catch(function(){})}});
C.start=function(){var m=C.me();var go=CLOUD?C.whoami():P(m);return go.then(function(me){C.chip();if(!me||me.role!=="student")return;
  if(sessionStorage.getItem("tech-cloud-new"))return;
  var first=!sessionStorage.getItem("tech-cloud-pulled");sessionStorage.setItem("tech-cloud-pulled","1");
  return (first?C.pull():P(false)).then(function(changed){C.refreshTasks().catch(function(){});if(changed&&!/account\.html/.test(location.pathname)){location.reload();return}C.push().catch(function(){})})}).catch(function(e){if(window.console)console.warn("Sync:",e.message)})};

/* ---------- the sign-in chip in the header ---------- */
C.chip=function(){var m=C.me(),bar=document.querySelector(".brand")||document.querySelector(".sjc");if(!bar)return;var a=bar.querySelector(".acct");
 if(!a){a=document.createElement("a");a.className="acct";a.href=BASE+"account.html";a.style.cssText="margin-left:auto;font:700 .8rem Archivo,sans-serif;text-transform:none;letter-spacing:0;white-space:nowrap";bar.appendChild(a)}
 var nm=m?String(m.name||"").replace(/\s*\(demo\)$/,""):"";a.textContent=m?(m.role==="teacher"?"🧑‍🏫 "+nm:"👤 "+nm.split(" ")[0])+(m.demo?" (demo)":""):"👤 Sign in"};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",C.start);else C.start();
})(window.TECH);
