(function(){
  'use strict';
  const get=id=>document.getElementById(id),form=get('member-role-form');
  if(!form)return;
  let selected=null,busy=false,generation=0;
  function permissions(){const officer=get('member-role').value==='officer';['role-can-delete','role-can-restore'].forEach(id=>{get(id).disabled=!officer;if(!officer)get(id).checked=false;});}
  function changed(){return !!selected&&(get('member-role').value!==selected.role||get('role-can-delete').checked!==(selected.canDelete===true)||get('role-can-restore').checked!==(selected.canRestore===true));}
  get('member-role').addEventListener('change',permissions);
  function note(text,error=false){get('role-status').textContent=text;get('role-status').className=error?'error':'';}
  function hide(){generation++;selected=null;form.reset();form.hidden=true;busy=false;form.inert=false;note('');}
  function show(record){
    hide();if(!record||!window.FntAdmin.canManageMembers()||!['member','officer'].includes(record.role)||!/^[a-f0-9]{64}$/.test(record.roleRevision||''))return;
    selected={...record};form.hidden=false;get('member-role').value=record.role;
    get('role-can-delete').checked=record.canDelete===true;get('role-can-restore').checked=record.canRestore===true;permissions();
    get('role-account').textContent=record.name+' · '+record.studentId+'（目前：'+(record.role==='officer'?'幹部':'社員')+'）';
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!selected||!window.FntAdmin.canManageMembers())return;
    const role=get('member-role').value;
    if(!changed()){note('身分與內容權限沒有變更。');return;}
    if(!get('role-confirm').checked){note('請先確認權限變更。',true);return;}
    if(window.FntMembers?.isPasswordBusy()||window.FntMembers?.isPasswordDirty()){note('請先完成或重新載入密碼表單，再變更身分。',true);return;}
    const canDelete=role==='officer'&&get('role-can-delete').checked,canRestore=role==='officer'&&get('role-can-restore').checked;
    const version=++generation,payload={studentId:selected.studentId,role,canDelete,canRestore,roleRevision:selected.roleRevision,confirmed:true};
    busy=true;form.inert=true;note('正在更新身分…');
    try{
      const result=await window.FntAdmin.call('memberRole',[payload]);
      if(version!==generation||!window.FntAdmin.isActive())return;
      const record=result.record;
      if(!record||record.studentId!==payload.studentId||record.role!==role||record.canDelete!==canDelete||record.canRestore!==canRestore||!/^[a-f0-9]{64}$/.test(record.roleRevision||''))throw Error('更新結果需核對，請重新載入社員名單。');
      window.FntMembers.updateRole(record);show(record);note(role==='officer'?'幹部身分與內容權限已更新，請本人重新登入後使用。':'已改回社員並移除刪除與還原權限，原有幹部管理登入已失效。');
    }catch(error){if(version===generation)note((error.message||'權限更新結果尚未確認。')+' 請重新載入名單核對。',true);}
    finally{if(version===generation){busy=false;form.inert=false;get('role-confirm').checked=false;}}
  });
  window.addEventListener('admin-session-ended',hide);
  window.FntRoles=Object.freeze({show,hide,isBusy:()=>busy,isDirty:()=>changed()||!!selected&&get('role-confirm').checked});
})();
