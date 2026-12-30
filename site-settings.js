(function(){
  'use strict';
  const API='https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec?portal=admin';
  const safe=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
  async function load(){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch(API,{method:'POST',body:JSON.stringify({op:'siteSettingsPublic'}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!response.ok)throw Error();const result=await response.json();if(!result.success||!result.settings)return;
      const data=result.settings;
      for(const key of ['feeText','feeNote'])if(typeof data[key]==='string')document.querySelectorAll('[data-setting="'+key+'"]').forEach(n=>{n.textContent=data[key]|| (key==='feeText'?'待公告':'');});
      document.querySelectorAll('[data-setting-link]').forEach(n=>{const url=safe(data[n.dataset.settingLink]);n.hidden=!url;if(url)n.href=url;});
      document.querySelectorAll('[data-site-links]').forEach(container=>{container.replaceChildren();const links=[{label:'社團官網',url:data.clubUrl},{label:'營隊官網',url:data.campUrl},...(Array.isArray(data.links)?data.links:[])];for(const link of links){const url=safe(link.url);if(!url||typeof link.label!=='string')continue;const a=document.createElement('a');a.textContent=link.label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';container.append(a);}container.hidden=!container.childElementCount;});
    }catch{}finally{clearTimeout(timer);}
  }
  load();
})();
