(function(){
  'use strict';
  const API='https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec?portal=admin';
  const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  async function request(payload){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000);try{const response=await fetch(API,{method:'POST',body:JSON.stringify(payload),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});if(!response.ok)throw Error('無法連線');const data=await response.json();if(data.success!==true)throw Error(data.message||'暫時無法取得資料');return data;}finally{clearTimeout(timer);}}
  function mount(container,item,type,token='',active=()=>true){
    if(!item||!/^row\d+$/.test(item.id||''))return;
    const area=document.createElement('div');area.className='announcement-attachments';
    const views=document.createElement('small');views.style.whiteSpace='nowrap';views.textContent='瀏覽 '+(Number.isSafeInteger(item.views)&&item.views>=0?item.views:0)+' 次';area.append(views);
    const attachments=(Array.isArray(item.attachments)?item.attachments:[]).slice(0,5);let menu;
    if(attachments.length){const dropdown=document.createElement('details'),summary=document.createElement('summary');dropdown.className='attachment-menu';summary.textContent='附件 '+attachments.length;menu=document.createElement('div');menu.className='attachment-popup';dropdown.append(summary,menu);area.append(dropdown);}
    attachments.forEach(file=>{
      if(typeof file.id!=='string'||typeof file.filename!=='string'||!Number.isFinite(file.size))return;
      const button=document.createElement('button');button.type='button';button.className='mode-btn';button.textContent=file.filename+'（'+(file.size/1024/1024).toFixed(2)+' MB）';
      button.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();if(!active())return;button.disabled=true;const label=button.textContent;button.textContent='正在驗證並準備附件…';try{
        const data=await request({op:'attachmentDownload',type,id:item.id,attachmentId:file.id,token});if(!active())return;
        if(typeof data.base64!=='string'||data.base64.length>11184812||!/^[a-f0-9]{64}$/.test(data.sha256||'')||typeof data.filename!=='string'||/[\\/\u0000-\u001f\u007f]/.test(data.filename)||data.mimeType!==file.mimeType)throw Error('附件資料格式不正確');
        const bytes=Uint8Array.from(atob(data.base64),x=>x.charCodeAt(0));if(bytes.length!==file.size||bytes.length>8388608)throw Error('附件大小不符');
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==data.sha256||!active())throw Error('附件驗證未通過');
        const url=URL.createObjectURL(new Blob([bytes],{type:data.mimeType})),link=document.createElement('a');link.href=url;link.download=data.filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);button.textContent='附件已備妥，可再次下載';
      }catch(_){if(active())button.textContent='下載失敗，請確認登入後再試';}finally{button.disabled=false;button.title=label;}});menu.append(button);
    });
    container.append(area);const requestId=id();let counted=false;
    const count=async()=>{if(counted||!active())return;counted=true;try{const data=await request({op:'announcementView',type,id:item.id,token,requestId});if(active()&&Number.isSafeInteger(data.count))views.textContent='瀏覽 '+data.count+' 次';}catch(_){views.title='瀏覽次數暫時無法更新';}};
    if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();count();}},{threshold:0.1});observer.observe(container);}else count();
  }
  window.FntAnnouncements=Object.freeze({list:(type,token='')=>request({op:'announcementList',type,token}),mount});
  const footer=document.querySelector('footer');
  if(footer){const total=document.createElement('span');total.style.marginLeft='12px';total.textContent='官網總瀏覽人次：載入中…';footer.append(total);request({op:'pageView',requestId:id()}).then(data=>{total.textContent=Number.isSafeInteger(data.count)?'官網總瀏覽人次：'+data.count:'官網總瀏覽人次：暫時無法取得';}).catch(()=>{total.textContent='官網總瀏覽人次：暫時無法取得';});}
})();
