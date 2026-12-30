(function () {
  'use strict';
  const API='https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec?portal=admin';
  const GOOGLE='https://script.google.com/a/macros/tkueca.org/s/AKfycbzG1zKTUHFqAtfp7Pw0DgquzewW1Cz12l-2Hg_wCiVvAMPDx39fLeVUCmtzFLL7Dz02LQ/exec';
  const OWNER='1041@tkueca.org',FLOW='tkufnt-admin-login-v1';
  const $=id=>document.getElementById(id);
  const site=location.origin==='https://website.1041.workers.dev'?'production':location.origin==='https://1041-tkufnt.github.io'&&location.pathname.startsWith('/website/')?'backup':null;
  let session=null,timer=null,epoch=0,readyResolve;
  const ready=new Promise(resolve=>{readyResolve=resolve;});
  function note(text,error=false){$('admin-auth-status').textContent=text;$('admin-auth-status').className=error?'error':'';}
  function end(text='已登出管理介面。'){
    epoch++;session=null;clearTimeout(timer);$('admin-workspace').hidden=true;$('admin-login').hidden=false;$('admin-logout').hidden=true;$('identity').textContent='管理員尚未登入';
    window.dispatchEvent(new Event('admin-session-ended'));note(text);
    if($('officer-admin')){$('officer-admin').hidden=true;$('login-main').hidden=false;}
  }
  async function send(payload,signal){
    const response=await fetch(API,{method:'POST',body:JSON.stringify(payload),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal});
    if(!response.ok)throw new Error('服務暫時無法連線，請稍後再試。');
    const result=await response.json();
    if(!result||result.success!==true){const error=new Error(result?.message||'更新失敗，請重試。');error.code=result?.code;throw error;}return result;
  }
  async function request(op,payload={}){
    const current=session,version=epoch;
    if(!current||current.expiresAt<=Date.now()){end('管理員登入已過期，請重新登入。');throw new Error('管理員登入已過期。');}
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),90000);
    try {const result=await send({...payload,op,site,token:current.token},controller.signal);if(version!==epoch||session!==current)throw new Error('登入狀態已變更。');return result;}
    catch(error){if(error.code==='AUTH_REQUIRED')end(error.message);throw error;}
    finally{clearTimeout(timeout);}
  }
  async function fileBase64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const value=String(reader.result),comma=value.indexOf(',');if(comma<0)reject(new Error('讀取檔案失敗。'));else resolve(value.slice(comma+1));};reader.onerror=()=>reject(new Error('讀取檔案失敗。'));reader.readAsDataURL(file);});}
  async function call(name,args){
    if(name==='cmsBootstrap')return (await request('bootstrap')).data;
    if(['registrationsList','registrationConfig','registrationReview','registrationEmailRetry'].includes(name))return await request(name,args[0]||{});
    if(name==='siteSettingsGet'||name==='siteSettingsSave')return await request(name,args[0]||{});
    if(name==='membersList')return (await request('membersList')).members;
    if(name==='memberCreate'||name==='memberReset'||name==='memberRole')return await request(name,args[0]);
    if(name==='announcementRemove')return (await request('attachmentRemove',args[0])).record;
    if(name==='announcementUpload'){
      const payload={...args[0]},file=payload.file;delete payload.file;
      if(!file||file.size<1||file.size>8*1024*1024)throw new Error('請選擇 8 MB 以內的附件。');
      return (await request('attachmentUpload',{...payload,filename:file.name,base64:await fileBase64(file)})).record;
    }
    if(name==='cmsTrashRecord')return (await request(args[0].op,args[0])).record;
    if(name==='cmsSaveRecord')return (await request('save',{type:args[0],input:args[1],id:args[2],revision:args[3]})).record;
    if(name==='cmsUploadMaterial'){
      const form=args[0],file=form.elements.file.files[0];
      if(!file||file.size>8*1024*1024||!file.name.toLowerCase().endsWith('.zip'))throw new Error('請選擇 8 MB 以內的 ZIP 檔案。');
      return (await request('upload',{id:form.elements.id.value,revision:form.elements.revision.value,filename:file.name,base64:await fileBase64(file)})).record;
    }
    throw new Error('不支援的管理操作。');
  }
  function randomHex(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
  async function begin(){
    $('google-login').disabled=true;
    try {
      if(!site)throw new Error('請從正式官網登入管理介面。');
      const state=randomHex(),verifier=randomHex(),bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
      const challenge=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
      sessionStorage.setItem(FLOW,JSON.stringify({state,verifier,site,createdAt:Date.now()}));
      const url=new URL(GOOGLE);url.search=new URLSearchParams({admin:'1',portal:'login',state,challenge,site}).toString();
      location.assign(url.href);
    }catch(error){note(error.message||'無法開始登入，請確認瀏覽器允許網站暫存資料。',true);$('google-login').disabled=false;}
  }
  async function finish(){
    const parameters=new URLSearchParams(location.hash.slice(1));
    if(!parameters.has('code')&&!parameters.has('state'))return;
    const code=parameters.get('code'),state=parameters.get('state');
    history.replaceState(null,'',location.pathname+location.search);
    $('google-login').disabled=true;note('正在確認 Google 登入身分…');
    try {
      let flow;try{flow=JSON.parse(sessionStorage.getItem(FLOW));}finally{sessionStorage.removeItem(FLOW);}
      if(!site||!flow||flow.site!==site||flow.state!==state||!/^[a-f0-9]{64}$/.test(code||'')||!/^[a-f0-9]{64}$/.test(flow.verifier||'')||!Number.isFinite(flow.createdAt)||Date.now()-flow.createdAt>300000||flow.createdAt>Date.now())throw new Error('登入確認不符或已過期，請從此頁重新登入。');
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
      const started=performance.now();
      let result;try{result=await send({op:'exchange',site,code,state,verifier:flow.verifier},controller.signal);}finally{clearTimeout(timeout);}
      if(result.owner!==OWNER||!/^[a-f0-9]{64}$/.test(result.token||'')||!Number.isFinite(result.expiresAt)||result.expiresAt<=0)throw new Error('管理員驗證未通過。');
      // Server enforces its absolute expiry. Use elapsed time for the local UI timer,
      // so a different device clock cannot reject an otherwise valid Google login.
      const localExpiresAt=Date.now()+Math.max(0,1800000-(performance.now()-started));
      session={token:result.token,expiresAt:localExpiresAt,role:'owner'};
      $('identity').textContent='管理員：'+OWNER;$('admin-login').hidden=true;$('admin-workspace').hidden=false;$('admin-logout').hidden=false;
      timer=setTimeout(()=>end('管理員登入已過期，請重新登入。'),localExpiresAt-Date.now());
      note('社團 Google 帳號已驗證。');readyResolve({owner:OWNER});
    }catch(error){end(error.message||'登入確認失敗，請重試。');}
    finally{$('google-login').disabled=false;}
  }
  $('google-login').addEventListener('click',begin);
  $('admin-logout').addEventListener('click',async()=>{const current=session;end();if(current){try{await send({op:'logout',site,token:current.token});}catch(_){note('此頁已登出；伺服器端登入最遲於三十分鐘後失效。');}}});
  async function identifyMember(current){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
    let result;try{result=await send({op:'memberIdentity',memberToken:current.token},controller.signal);}finally{clearTimeout(timeout);}
    if(!['member','officer'].includes(result.role))throw new Error('身分資料不正確。');
    return result;
  }
  async function useMemberSession(current){
    if(!site)throw new Error('請從正式官網登入。');
    const version=++epoch,controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
    let result;try{result=await send({op:'officerExchange',site,memberToken:current.token},controller.signal);}finally{clearTimeout(timeout);}
    if(version!==epoch)throw new Error('登入狀態已變更。');
    if(result.role!=='officer'||!/^\d{9}$/.test(result.studentId||'')||!/^[a-f0-9]{64}$/.test(result.token||'')||!Number.isFinite(result.expiresAt)||result.expiresAt<=Date.now())throw new Error('幹部驗證未通過。');
    session={token:result.token,expiresAt:Math.min(current.expiresAt,result.expiresAt),role:'officer',canDelete:result.canDelete===true,canRestore:result.canRestore===true,name:result.name,studentId:result.studentId};
    $('identity').textContent='幹部：'+result.name+' · '+result.studentId;$('admin-login').hidden=true;$('admin-workspace').hidden=false;$('admin-logout').hidden=false;
    if($('officer-admin')){$('officer-admin').hidden=false;$('login-main').hidden=true;}
    clearTimeout(timer);timer=setTimeout(()=>end('登入已逾時，請重新登入。'),Math.max(0,session.expiresAt-Date.now()));
    readyResolve({role:'officer'});window.dispatchEvent(new Event('admin-session-started'));
  }
  const allowed=key=>!!session&&session.expiresAt>Date.now()&&(session.role==='owner'||session.role==='officer'&&session[key]===true);
  window.FntAdmin=Object.freeze({ready,call,identifyMember,useMemberSession,endMemberSession(){if(session?.role==='officer')end();else epoch++;},canDeleteContent:()=>allowed('canDelete'),canRestoreContent:()=>allowed('canRestore'),canViewTrash:()=>allowed('canDelete')||allowed('canRestore'),canManageMembers:()=>session?.role==='owner'&&session.expiresAt>Date.now(),isActive:()=>!!session&&session.expiresAt>Date.now()});
  if(!site){$('google-login').disabled=true;note('請從正式官網開啟管理介面。',true);}
  else if(new URLSearchParams(location.search).get('signin')==='google'&&!new URLSearchParams(location.hash.slice(1)).has('code')&&!new URLSearchParams(location.hash.slice(1)).has('state')) {
    history.replaceState(null,'',location.pathname+location.hash);
    begin();
  } else finish();
})();
