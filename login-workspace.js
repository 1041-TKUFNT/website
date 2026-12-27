(function(){
  'use strict';
  const get=id=>document.getElementById(id),admin=get('officer-admin'),main=get('login-main'),open=get('officer-open-admin');
  if(!admin||!main||!open)return;
  get('officer-member-view').addEventListener('click',()=>{if(window.FntAdmin.isActive()){admin.hidden=true;main.hidden=false;open.hidden=false;}});
  open.addEventListener('click',()=>{if(window.FntAdmin.isActive()){admin.hidden=false;main.hidden=true;}});
  window.addEventListener('admin-session-started',()=>{open.hidden=false;});
  window.addEventListener('admin-session-ended',()=>{open.hidden=true;});
})();
