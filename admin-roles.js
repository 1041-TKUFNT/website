(function(){
  'use strict';
  const get=id=>document.getElementById(id),form=get('member-role-form');
  if(!form)return;
  let selected=null,busy=false,generation=0;
  function note(text,error=false){get('role-status').textContent=text;get('role-status').className=error?'error':'';}
  function hide(){generation++;selected=null;form.reset();form.hidden=true;busy=false;form.inert=false;note('');}
  function show(record){
    hide();if(!record||!window.FntAdmin.canManageMembers()||!['member','officer'].includes(record.role)||!/^[a-f0-9]{64}$/.test(record.roleRevision||''))return;
    selected={...record};form.hidden=false;get('member-role').value=record.role;
    get('role-account').textContent=record.name+' · '+record.studentId+'（目前：'+(record.role==='officer'?'幹部':'社員')+'）';
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!selected||!window.FntAdmin.canManageMembers())return;
    const role=get('member-role').value;
    if(role===selected.role){note('這位社員已是所選身分。');return;}
    if(!get('role-confirm').checked){note('請先確認權限變更。',true);return;}
    if(window.FntMembers?.isPasswordBusy()||window.FntMembers?.isPasswordDirty()){note('請先完成或重新載入密碼表單，再變更身分。',true);return;}
    const version=++generation,payload={studentId:selected.studentId,role,roleRevision:selected.roleRevision,confirmed:true};
    busy=true;form.inert=true;note('正在更新身分…');
    try{
      const result=await window.FntAdmin.call('memberRole',[payload]);
      if(version!==generation||!window.FntAdmin.isActive())return;
      const record=result.record;
      if(!record||record.studentId!==payload.studentId||record.role!==role||!/^[a-f0-9]{64}$/.test(record.roleRevision||''))throw Error('更新結果需核對，請重新載入社員名單。');
      window.FntMembers.updateRole(record);show(record);note(role==='officer'?'已設為幹部，下次登入可使用內容管理。':'已改回社員，原有幹部管理登入已失效。');
    }catch(error){if(version===generation)note((error.message||'權限更新結果尚未確認。')+' 請重新載入名單核對。',true);}
    finally{if(version===generation){busy=false;form.inert=false;get('role-confirm').checked=false;}}
  });
  window.addEventListener('admin-session-ended',hide);
  window.FntRoles=Object.freeze({show,hide,isBusy:()=>busy,isDirty:()=>!!selected&&(get('member-role').value!==selected.role||get('role-confirm').checked)});
})();
