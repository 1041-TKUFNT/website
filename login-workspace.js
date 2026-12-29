(function(){
  'use strict';
  const get=id=>document.getElementById(id),admin=get('officer-admin'),main=get('login-main'),open=get('officer-open-admin');
  if(!admin||!main||!open)return;
  const top=()=>window.scrollTo?.({top:0,behavior:'instant'});
  get('officer-member-view').addEventListener('click',()=>{if(window.FntAdmin.isActive()){admin.hidden=true;main.hidden=false;open.hidden=false;top();}});
  open.addEventListener('click',()=>{if(window.FntAdmin.isActive()){admin.hidden=false;main.hidden=true;top();}});
  window.addEventListener('admin-session-started',()=>{open.hidden=false;top();});
  window.addEventListener('admin-session-ended',()=>{open.hidden=true;});
})();
