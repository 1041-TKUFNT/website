(function(){
  'use strict';
  const get=id=>document.getElementById(id),panel=get('site-settings-panel'),form=get('site-settings-form');if(!panel||!form)return;
  let record=null,busy=false,dirty=false,version=0;
  const fields=['feeText','feeNote','clubUrl','campUrl'];
  function note(text,error=false){get('site-settings-status').textContent=text;get('site-settings-status').className=error?'error':'';}
  function values(){const result={links:[]};fields.forEach(key=>result[key]=get('setting-'+key).value.trim());for(let i=0;i<6;i++){const label=get('setting-label-'+i).value.trim(),url=get('setting-url-'+i).value.trim();if(label||url)result.links.push({label,url});}return result;}
  function fill(data){record=data;fields.forEach(key=>get('setting-'+key).value=data.values[key]??({clubUrl:'https://website.1041.workers.dev/',campUrl:'https://website.1041.workers.dev/camp',feeText:'待公告（開學社大與 IG 同步公布）',feeNote:'社費主要用於採購電子零件耗材、3D 列印線材與雷射切割用板材；課堂開發板與工具可於課堂借用。'}[key]));for(let i=0;i<6;i++){get('setting-label-'+i).value=data.values.links?.[i]?.label||'';get('setting-url-'+i).value=data.values.links?.[i]?.url||'';}get('site-settings-last-edit').textContent=data.updatedAt?'最後更新：'+data.updatedBy+' · '+new Date(data.updatedAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}):'尚未自訂；目前顯示官網既有資料。';dirty=false;}
  function hide(){version++;panel.hidden=true;record=null;busy=false;dirty=false;form.inert=false;}
  async function load(){if(busy||!window.FntAdmin.canManageMembers())return;const v=++version;busy=true;form.inert=true;note('正在載入網站設定…');try{const result=await window.FntAdmin.call('siteSettingsGet',[]);if(v!==version||panel.hidden)return;fill(result.record);note('');}catch(error){if(v===version)note(error.message||'載入失敗，請重試。',true);}finally{if(v===version){busy=false;form.inert=false;}}}
  function show(){if(!window.FntAdmin.canManageMembers())return;panel.hidden=false;load();}
  form.addEventListener('input',()=>dirty=true);
  form.addEventListener('submit',async event=>{event.preventDefault();if(busy||!record||!window.FntAdmin.canManageMembers())return;const v=version;busy=true;form.inert=true;note('正在儲存網站設定…');try{const result=await window.FntAdmin.call('siteSettingsSave',[{input:values(),revision:record.revision}]);if(v!==version||panel.hidden)return;fill(result.record);note('已儲存。訪客重新整理頁面即可看到更新。');}catch(error){if(v===version)note((error.message||'儲存未確認。')+' 請先核對再重試。',true);}finally{if(v===version){busy=false;form.inert=false;}}});
  get('site-settings-reload').addEventListener('click',()=>{if(!dirty||confirm('放棄未儲存的網站設定並重新載入？'))load();});
  window.addEventListener('admin-session-ended',hide);
  window.FntSettings=Object.freeze({show,hide,isBusy:()=>busy,isDirty:()=>dirty});
})();
