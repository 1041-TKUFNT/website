(function(){
 'use strict';
 let data=null,busy=false,dirty=false,selected='',generation=0;
 const $=id=>document.getElementById(id),panel=document.createElement('section');panel.id='registrations-panel';panel.className='panel';panel.hidden=true;$('admin-workspace').append(panel);
 function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
 function message(text){$('registration-admin-status').textContent=text;}
 async function call(op,payload){if(busy)return;busy=true;panel.querySelectorAll('button').forEach(b=>b.disabled=true);const gen=generation;try{await window.FntAdmin.call(op,[payload]);if(gen!==generation)return;dirty=false;await load();}catch(e){if(gen===generation)message(e.message||'更新失敗。');}finally{if(gen===generation){busy=false;panel.querySelectorAll('button').forEach(b=>b.disabled=false);}}}
 async function load(){const gen=generation;try{const result=await window.FntAdmin.call('registrationsList',[]);if(gen!==generation||!window.FntAdmin.isActive())return;data=result;draw();}catch(e){if(gen===generation)message(e.message||'讀取失敗。');}}
 function draw(){
  panel.replaceChildren(el('h2','非社員社課報名'));
  panel.append(el('p','申請送出後皆為待審核；通過才算報名成功。不會自動寄信，請由幹部另行聯繫。姓名、學號與 Email 為申請者填寫，尚未驗證身分。'));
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
   const actions=el('div');actions.className='actions';
   [['approved','核准報名'],['rejected',r.status==='approved'?'撤回核准':'不通過']].filter(([d])=>r.status!==d).forEach(([decision,text])=>{const b=el('button',text);b.type='button';b.onclick=()=>{if(busy)return;if(dirty){message('請先儲存報名設定，再審核申請。');return;}if(confirm('確認對 '+r.name+'（'+r.studentId+'）執行「'+text+'」？此操作不會自動寄信。'))call('registrationReview',{id:r.id,revision:r.revision,decision});};actions.append(b);});article.append(actions);list.append(article);
  });if(!rows.length)list.append(el('p','目前沒有這堂課的申請。'));
 }
 window.FntRegistrations={show(){panel.hidden=false;if(!data)draw();load();},hide(){panel.hidden=true;dirty=false;},isDirty:()=>dirty,isBusy:()=>busy};
 window.addEventListener('admin-session-ended',()=>{generation++;data=null;selected='';dirty=false;busy=false;panel.replaceChildren();panel.hidden=true;});
})();
