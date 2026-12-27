(function(){
  'use strict';
  const get=id=>document.getElementById(id),form=get('member-admin-form');
  let rows=[],selected=null,loaded=false,busy=false,dirty=false,generation=0;
  function note(text,error=false){get('members-status').textContent=text;get('members-status').className=error?'error':'';}
  function clearPasswords(){get('member-new-password').value='';get('member-confirm-password').value='';get('member-confirm-operation').checked=false;}
  function setBusy(value){busy=value;form.inert=value;get('member-search').disabled=value;document.querySelectorAll('#members-panel button,#tabs button,#admin-logout').forEach(b=>b.disabled=value);}
  function mayLeave(){return !busy&&!window.FntRoles?.isBusy()&&(!(dirty||window.FntRoles?.isDirty())||confirm('社員表單尚未送出，要放棄變更嗎？'));}
  function drawList(){
    const query=get('member-search').value.trim().toLowerCase();get('member-admin-list').replaceChildren();
    rows.filter(r=>(r.studentId+' '+r.name).toLowerCase().includes(query)).forEach(row=>{
      const button=document.createElement('button'),info=document.createElement('small');button.type='button';button.textContent=row.name+' · '+row.studentId;button.className=selected?.studentId===row.studentId?'active':'';info.textContent=row.status+' · '+(row.role==='officer'?'幹部':'社員');button.append(info);
      button.addEventListener('click',()=>{if(!mayLeave())return;selected={...row};drawForm();drawList();});get('member-admin-list').append(button);
    });
    if(!get('member-admin-list').childElementCount)get('member-admin-list').textContent=rows.length?'沒有符合的社員。':'目前沒有社員，請按「新增社員」。';
    get('member-count').textContent='共 '+rows.length+' 位社員';
  }
  function drawForm(){
    window.FntRoles?.show(selected);
    form.reset();clearPasswords();dirty=false;form.hidden=false;const reset=!!selected;
    get('member-admin-heading').textContent=reset?'重設社員密碼':'新增社員';
    get('member-admin-id').value=selected?.studentId||'';get('member-admin-id').readOnly=reset;
    get('member-admin-name').value=selected?.name||'';get('member-admin-name').disabled=reset;
    get('member-current-state').textContent=reset?'目前狀態：'+selected.status+'。本次只重設密碼，不會變更啟用狀態。':'新增後即可使用學號與新密碼登入社員專區。';
    get('member-confirm-text').textContent=reset?'確認重設以上社員的密碼，原密碼及既有登入將失效。':'確認已核對社員身分，並開通社員公告與教材下載權限。';
    get('member-admin-submit').textContent=reset?'重設這位社員的密碼':'新增並開通社員';
  }
  async function load(){
    if(busy||!window.FntAdmin.isActive())return;const version=++generation;setBusy(true);note('正在載入社員名單…');
    try{
      const data=await window.FntAdmin.call('membersList',[]);if(version!==generation||!window.FntAdmin.isActive())return;
      if(!Array.isArray(data)||data.some(r=>typeof r.studentId!=='string'||typeof r.name!=='string'||typeof r.status!=='string'||!/^[a-f0-9]{64}$/.test(r.revision)))throw Error('名單格式不正確，請重新載入。');
      rows=data;loaded=true;selected=null;dirty=false;form.reset();form.hidden=true;drawList();note('選擇社員可重設密碼，或按「新增社員」。');
    }catch(error){if(version===generation&&window.FntAdmin.isActive())note(error.message||'社員名單暫時無法載入。',true);}
    finally{if(version===generation)setBusy(false);}
  }
  get('member-search').addEventListener('input',drawList);
  get('member-admin-new').addEventListener('click',()=>{if(!loaded||!mayLeave())return;selected=null;drawForm();drawList();note('請填寫學號、姓名及新密碼。');get('member-admin-id').focus();});
  get('member-admin-reload').addEventListener('click',()=>{if(mayLeave())load();});
  form.addEventListener('input',()=>{dirty=true;});form.addEventListener('change',()=>{dirty=true;});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!loaded||!window.FntAdmin.isActive())return;
    if(window.FntRoles?.isBusy()||window.FntRoles?.isDirty()){note('請先完成或重新載入身分設定，再更新密碼。',true);return;}
    const password=get('member-new-password').value;
    if(password!==get('member-confirm-password').value){note('兩次輸入的新密碼不一致。',true);clearPasswords();return;}
    if(password.length<12||password.length>128||password.trim()!==password||/[\u0000-\u001f\u007f]/.test(password)){note('新密碼須為 12–128 個字元，前後不可有空白。',true);clearPasswords();return;}
    if(!get('member-confirm-operation').checked){note('請先勾選確認操作。',true);return;}
    const operation=selected?'memberReset':'memberCreate',payload={studentId:get('member-admin-id').value.trim(),name:get('member-admin-name').value.trim(),password,revision:selected?.revision||'',confirmed:true};
    const version=++generation;clearPasswords();setBusy(true);note('正在安全更新帳號，請勿關閉頁面…');
    try{
      const result=await window.FntAdmin.call(operation,[payload]);if(version!==generation||!window.FntAdmin.isActive())return;
      const record=result.record;if(!record||record.studentId!==payload.studentId||typeof record.name!=='string'||!/^[a-f0-9]{64}$/.test(record.revision))throw Error('更新結果需核對，請重新載入名單。');
      const index=rows.findIndex(r=>r.studentId===record.studentId);if(index<0)rows.push(record);else rows[index]=record;
      selected=record;drawForm();drawList();note(result.warning||(operation==='memberCreate'?'社員帳號已新增，可使用剛設定的密碼登入。請個別告知社員，勿貼到公開群組。':'密碼已重設，原密碼與既有登入已失效。請個別告知社員新密碼。'),!!result.warning);
    }catch(error){if(version===generation&&window.FntAdmin.isActive()){dirty=false;note((error.message||'更新結果尚未確認。')+' 若等待逾時，請先重新載入名單核對。',true);}}
    finally{payload.password='';if(version===generation){clearPasswords();setBusy(false);}}
  });
  function hide(){window.FntRoles?.hide();clearPasswords();form.reset();form.hidden=true;dirty=false;selected=null;}
  window.addEventListener('admin-session-ended',()=>{generation++;rows=[];loaded=false;selected=null;dirty=false;setBusy(false);hide();get('member-search').value='';get('member-admin-list').replaceChildren();get('member-count').textContent='';get('members-status').textContent='';get('member-current-state').textContent='';get('members-panel').hidden=true;});
  window.FntMembers=Object.freeze({show(){if(!loaded)load();else{hide();drawList();}},hide,isBusy:()=>busy||!!window.FntRoles?.isBusy(),isDirty:()=>dirty||!!window.FntRoles?.isDirty(),isPasswordBusy:()=>busy,isPasswordDirty:()=>dirty,updateRole(record){const index=rows.findIndex(r=>r.studentId===record.studentId);if(index>=0)rows[index]=record;selected=record;drawList();}});
})();
