(function(){
 'use strict';
 let data=null,busy=false,dirty=false,selected='',generation=0;
 const $=id=>document.getElementById(id),panel=document.createElement('section');panel.id='registrations-panel';panel.className='panel';panel.hidden=true;$('admin-workspace').append(panel);
 function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
 function notificationText(n){if(!n)return '通知：舊紀錄尚未寄送審核通知。';const names={queued:'待寄送',sending:'寄送中／結果待核對',sent:'已送出（不代表已送達或閱讀）',failed:'未送出',uncertain:'寄送結果待確認'};return 'Email 通知：'+(names[n.status]||'狀態待核對')+(n.sentAt?' · '+new Date(n.sentAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}):'')+(n.error?' · '+n.error:'');}
 function message(text){$('registration-admin-status').textContent=text;}
 async function call(op,payload){if(busy)return;busy=true;panel.querySelectorAll('button').forEach(b=>b.disabled=true);const gen=generation;try{const result=await window.FntAdmin.call(op,[payload]);if(gen!==generation)return;dirty=false;if(await load()){const n=result.notification;message(n?'審核結果已保留；'+notificationText(n):'報名設定已儲存。');}}catch(e){if(gen===generation)message(e.message||'更新失敗。');}finally{if(gen===generation){busy=false;panel.querySelectorAll('button').forEach(b=>b.disabled=false);}}}
 async function load(){const gen=generation;try{const result=await window.FntAdmin.call('registrationsList',[]);if(gen!==generation||!window.FntAdmin.isActive())return;data=result;draw();return true;}catch(e){if(gen===generation)message(e.message||'讀取失敗。');return false;}}
 function draw(){
  panel.replaceChildren(el('h2','非社員社課報名'));
  panel.append(el('p','申請送出後皆為待審核；通過才算報名成功。審核後會自動寄 Email 通知。若未送出，可在名單重寄；結果待確認時請先核對信箱。姓名、學號與 Email 為申請者填寫，尚未驗證身分。'));
  const status=el('p');status.id='registration-admin-status';status.setAttribute('role','status');panel.append(status);
  if(!data){status.textContent='正在載入…';return;}
  const label=el('label','選擇社課'),select=el('select');select.id='registration-course';
  select.append(new Option('請選擇社課',''));data.courses.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).forEach(c=>select.append(new Option((c.date||'日期未定')+' · '+c.title+' · '+c.status,c.id)));select.value=selected;
  select.onchange=()=>{if(busy||dirty&&!confirm('尚未儲存報名設定，要放棄修改嗎？')){select.value=selected;return;}selected=select.value;dirty=false;draw();};label.append(select);panel.append(label);
  if(!selected)return;
  const cfg=data.settings.find(r=>r.id===selected)||{enabled:false,capacity:null,deadline:'',revision:''};
  const form=el('form');form.className='registration-settings';
  const open=el('select');open.append(new Option('關閉報名','false'),new Option('開放非社員報名','true'));open.value=String(cfg.enabled);
  const capacity=el('input');capacity.type='number';capacity.min='1';capacity.max='1000';capacity.value=cfg.capacity||'';
  const deadline=el('input');deadline.type='datetime-local';deadline.value=cfg.deadline||'';
  [['報名開關',open],['非社員名額（留空不限）',capacity],['截止時間（台灣時間，留空至上課前）',deadline]].forEach(([text,input])=>{const l=el('label',text);l.append(input);form.append(l);});
  const save=el('button','儲存報名設定');save.type='submit';form.append(save);form.oninput=form.onchange=()=>{dirty=true;};
  form.onsubmit=e=>{e.preventDefault();call('registrationConfig',{courseId:selected,enabled:open.value==='true',capacity:capacity.value,deadline:deadline.value,revision:cfg.revision});};panel.append(form);
  const rows=data.registrations.filter(r=>r.courseId===selected),approved=rows.filter(r=>r.status==='approved').length;
  panel.append(el('h3','申請名單'),el('p','待審核 '+rows.filter(r=>r.status==='pending').length+' 人 · 已核准 '+approved+' 人'+(cfg.capacity?'／名額 '+cfg.capacity+' 人':'')));
  const refresh=el('button','重新載入報名名單');refresh.type='button';refresh.onclick=()=>{if(busy||dirty&&!confirm('尚未儲存報名設定，要放棄修改嗎？'))return;dirty=false;load();};panel.append(refresh);
  const list=el('div');list.className='registration-applicants';panel.append(list);
  rows.slice().sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.submittedAt.localeCompare(a.submittedAt)).forEach(r=>{
   const article=el('article');article.append(el('h4',r.name+' · '+r.studentId),el('p',r.email),el('strong',({pending:'待審核（尚未報名成功）',approved:'已核准（報名成功）',rejected:'未通過／核准已撤回'})[r.status]||'狀態待確認'),el('p','申請：'+new Date(r.submittedAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})));
   if(r.reviewedAt)article.append(el('small','審核：'+r.reviewedBy+' · '+new Date(r.reviewedAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})));
   if(r.status!=='pending'){const notice=el('p',notificationText(r.notification));notice.className='registration-mail-status';article.append(notice);}
   const actions=el('div');actions.className='actions';
   if(r.status!=='pending'&&r.notification?.status!=='sent'){
    const uncertain=['sending','uncertain'].includes(r.notification?.status),recent=r.notification?.status==='sending'&&Date.now()-Date.parse(r.notification.attemptedAt||0)<300000;
    if(!recent){const retry=el('button',uncertain?'核對後重寄（可能重複）':'寄送／重寄通知');retry.type='button';retry.onclick=()=>{if(busy)return;if(dirty){message('請先儲存報名設定。');return;}const text=uncertain?'先確認信箱仍未收到。重寄可能造成重複通知，是否仍要寄送至 '+r.email+'？':'確認寄送目前審核結果至 '+r.email+'？';if(confirm(text))call('registrationEmailRetry',{id:r.id,revision:r.revision,confirmed:true,confirmDuplicateRisk:uncertain});};actions.append(retry);}
   }
   [['approved','核准報名'],['rejected',r.status==='approved'?'撤回核准':'不通過']].filter(([d])=>r.status!==d).forEach(([decision,text])=>{const b=el('button',text);b.type='button';b.onclick=()=>{if(busy)return;if(dirty){message('請先儲存報名設定，再審核申請。');return;}if(confirm('確認對 '+r.name+'（'+r.studentId+'）執行「'+text+'」？將寄 Email 通知至 '+r.email+'。'))call('registrationReview',{id:r.id,revision:r.revision,decision});};actions.append(b);});article.append(actions);list.append(article);
  });if(!rows.length)list.append(el('p','目前沒有這堂課的申請。'));
 }
 window.FntRegistrations={show(){panel.hidden=false;if(!data)draw();load();},hide(){panel.hidden=true;dirty=false;},isDirty:()=>dirty,isBusy:()=>busy};
 window.addEventListener('admin-session-ended',()=>{generation++;data=null;selected='';dirty=false;busy=false;panel.replaceChildren();panel.hidden=true;});
})();
