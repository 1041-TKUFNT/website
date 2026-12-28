(function(){
 'use strict';
 const API='https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec?portal=admin';
 const site=location.origin==='https://website.1041.workers.dev'?'production':location.origin==='https://1041-tkufnt.github.io'&&location.pathname.startsWith('/website/')?'backup':null;
 const host=document.getElementById('nonmember-registration');if(!host||!site)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 async function send(op,payload={}){const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);try{const response=await fetch(API,{method:'POST',body:JSON.stringify({...payload,op,site}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctl.signal});if(!response.ok)throw new Error('報名服務暫時無法連線。');const result=await response.json();if(!result.success)throw new Error(result.message||'報名服務暫時無法使用。');return result;}finally{clearTimeout(timer);}}
 async function load(){
  host.replaceChildren(el('h2','非社員社課報名'),el('p','免登入申請，送出後須由幹部審核；通過才算報名成功。'));
  const status=el('p','正在讀取開放報名課程…');status.setAttribute('role','status');host.append(status);
  try{const result=await send('registrationCourses');status.textContent='';const rows=result.courses;
   if(!rows.length){status.textContent='目前沒有開放非社員報名的社課。';return;}
   const label=el('label','報名社課'),select=el('select');select.required=true;select.append(new Option('請選擇社課',''));rows.forEach(c=>{const o=new Option(c.title+' · '+c.date+(c.unavailable?'（'+c.unavailable+'）':''),c.id);o.disabled=!!c.unavailable;select.append(o);});label.append(select);host.append(label);
   const form=el('form');form.hidden=true;form.className='registration-form';host.append(form);
   const detail=el('p');detail.className='registration-course-detail';form.append(detail);
   const fieldGrid=el('div');fieldGrid.className='registration-fields';form.append(fieldGrid);
   const inputs={};[['name','姓名','text',80],['studentId','學號（9 碼）','text',9],['email','Email（接收審核結果通知）','email',254]].forEach(([key,text,type,max])=>{const l=el('label',text),i=el('input');i.name=key;i.type=type;i.required=true;i.maxLength=max;i.autocomplete=key==='name'?'name':key==='email'?'email':'off';if(key==='studentId'){i.pattern='[0-9]{9}';i.inputMode='numeric';}if(key==='email')l.className='registration-field-wide';l.append(i);fieldGrid.append(l);inputs[key]=i;});
   const honey=el('input');honey.name='website';honey.type='text';honey.tabIndex=-1;honey.autocomplete='off';honey.className='registration-trap';honey.setAttribute('aria-hidden','true');form.append(honey);
   const privacyWrap=el('details'),privacySummary=el('summary','資料使用說明（請先閱讀）');privacyWrap.className='registration-privacy-wrap';
   const privacy=el('p','資料用途：社課報名審核、聯繫及寄送審核結果通知，僅供社團授權幹部查閱。不提供則無法受理申請。需更正、取消申請或詢問資料處理，請私訊官方 IG @tku_fnt。Email 與學號為自行填寫，並未驗證身分；不會自動建立社員帳號或開放私人教材。');privacy.className='registration-privacy';privacyWrap.append(privacySummary,privacy);form.append(privacyWrap);
   const consentLabel=el('label'),consent=el('input');consent.type='checkbox';consent.required=true;consentLabel.className='registration-consent';consentLabel.append(consent,document.createTextNode('我已閱讀資料使用說明，同意用於本次報名與通知。'));form.append(consentLabel);
   const challengeRow=el('div');challengeRow.className='registration-challenge';form.append(challengeRow);
   const q=el('label','驗證題'),answer=el('input');answer.type='text';answer.inputMode='numeric';answer.pattern='[0-9]{1,2}';answer.required=true;answer.maxLength=2;q.append(answer);challengeRow.append(q);
   const refresh=el('button','換一題');refresh.type='button';challengeRow.append(refresh);
   const submit=el('button','送出申請（等待審核）');submit.type='submit';submit.disabled=true;form.append(submit);
   const note=el('p');note.setAttribute('role','status');form.append(note);let challengeId='',requestId='',working=false,epoch=0;
   async function challenge(){if(working)return;const version=++epoch,courseId=select.value;submit.disabled=true;refresh.disabled=true;challengeId='';try{const r=await send('registrationChallenge',{courseId});if(version!==epoch)return;challengeId=r.challengeId;q.firstChild.textContent='驗證題：'+r.question;answer.value='';note.textContent='請作答後送出。';submit.disabled=false;}catch(e){if(version===epoch)note.textContent=e.message;}finally{if(version===epoch)refresh.disabled=false;}}
   select.onchange=()=>{epoch++;challengeId='';requestId=crypto.randomUUID();form.reset();form.hidden=!select.value;const c=rows.find(r=>r.id===select.value);if(c){detail.textContent=[c.title,c.date,c.time,c.place,c.capacity?'非社員名額 '+c.capacity+' 人':'未設名額限制',c.deadline?'截止 '+c.deadline.replace('T',' ')+'（台灣時間）':'上課前截止'].filter(Boolean).join(' · ');challenge();}};
   refresh.onclick=challenge;
   form.onsubmit=async e=>{e.preventDefault();if(working||!challengeId)return;working=true;submit.disabled=true;select.disabled=true;refresh.disabled=true;note.textContent='正在送出，請勿重複操作…';const payload={courseId:select.value,name:inputs.name.value.trim(),studentId:inputs.studentId.value.trim(),email:inputs.email.value.trim(),consent:consent.checked,website:honey.value,answer:answer.value.trim(),challengeId,requestId};try{const r=await send('registrationSubmit',payload);form.replaceChildren(el('h3','已收到申請，待幹部審核'),el('p',r.message),el('p','申請編號：'+r.receipt),el('p','請保存此編號；審核結果將以 Email 通知，請留意垃圾郵件。需更正、取消或確認進度，請私訊官方 IG @tku_fnt。'));select.disabled=true;}catch(error){note.textContent=error.name==='AbortError'?'連線逾時，結果尚未確認。請保留本頁，再次送出相同資料可核對同一筆申請；或聯絡社團。':error.message;submit.disabled=false;select.disabled=false;refresh.disabled=false;}finally{working=false;}};
  }catch(e){status.textContent='報名課程暫時無法載入。';const b=el('button','重新載入報名課程');b.type='button';b.onclick=load;host.append(b);}
 }
 load();
})();
