
'use strict';
const $=id=>document.getElementById(id),types={courses:'社課',announcements:'首頁公告',memberAnnouncements:'社員公告',events:'活動',camps:'營隊',materials:'教材',members:'社員管理',registrations:'非社員報名',settings:'網站設定'};
let data=null,type='courses',selected=null,dirty=false,busy=false,trashMode=false;
const storedType=t=>t==='camps'?'events':t;
const eventKind=r=>['event','camp'].includes(r.kind)?r.kind:/營隊|夏令營|冬令營/.test(r.title||'')?'camp':'event';
function splitEvents(result){const rows=result.events||[];return {...result,events:rows.filter(r=>eventKind(r)==='event'),camps:rows.filter(r=>eventKind(r)==='camp')};}
function storeRecord(record){if(type==='events'||type==='camps'){data.events=data.events.filter(r=>r.id!==record.id);data.camps=data.camps.filter(r=>r.id!==record.id);type=eventKind(record)==='camp'?'camps':'events';data[type].push(record);}else{const i=data[type].findIndex(r=>r.id===record.id);if(i<0)data[type].push(record);else data[type][i]=record;}}
let courseTimeEdited=false;
let courseGroupFilter=null;
const draftCourseGroups=new Set();
function courseGroupOptions(value){
  const names=[...new Set([...(data?.courses||[]).map(row=>window.FntSemester.canonical(row.group)),...draftCourseGroups,window.FntSemester.canonical(value)].filter(Boolean))];
  $('group').replaceChildren();const empty=document.createElement('option');empty.value='';empty.textContent='請選擇學期';$('group').append(empty);
  names.forEach(name=>{const option=document.createElement('option');option.value=name;option.textContent=window.FntSemester.label(name)+' · '+window.FntSemester.badge(name);$('group').append(option);});$('group').value=window.FntSemester.canonical(value);
}
function closeCourseGroupBuilder(){
  $('course-new-group').hidden=true;['course-new-year','course-new-term'].forEach(id=>{$(id).disabled=true;});$('course-new-group-status').textContent='';
}
function newCourseGroupName(year,term){
  if(!/^\d{2,3}$/.test(String(year))||Number(year)<10||Number(year)>999||!['1','2'].includes(term))return null;
  return Number(year)+'-'+term;
}
function courseRows(rows,group){return group?rows.filter(row=>window.FntSemester.canonical(row.group)===window.FntSemester.canonical(group)):rows;}
function defaultCourseGroup(rows){return window.FntSemester.defaultGroup(rows);}
function courseTimeParts(value){const m=String(value||'').trim().match(/^(\d{1,2}):([0-5]\d)\s*[-–—~～至]\s*(\d{1,2}):([0-5]\d)$/);return m&&+m[1]<24&&+m[3]<24?[m[1].padStart(2,'0')+':'+m[2],m[3].padStart(2,'0')+':'+m[4]]:['',''];}
function selectedCourseTime(){const start=$('courseStartTime').value,end=$('courseEndTime').value;return !courseTimeEdited?$('time').value:start&&end?start+' – '+end:'';}
const fields=['title','date','endDate','group','week','time','place','tag','label','target','fee','url','linkLabel','detail','order'];
function status(text,error=false){$('status').textContent=text;$('status').className=error?'error':'';}
function setBusy(value){busy=value;document.querySelectorAll('#admin-workspace button,#admin-logout').forEach(b=>b.disabled=value);$('editor').inert=value;$('upload').inert=value;$('announcement-upload').inert=value;}
function rpc(name,args,success){setBusy(true);window.FntAdmin.call(name,args).then(result=>{setBusy(false);if(window.FntAdmin.isActive())success(result);}).catch(error=>{setBusy(false);status(error.message||'更新失敗，請重試。',true);});}
function load(){if(busy)return;rpc('cmsBootstrap',[],result=>{data=splitEvents(result);dirty=false;selected=null;trashMode=false;$('identity').textContent=data.actor?.role==='officer'?'幹部：'+data.actor.name+' · '+data.actor.studentId:'最高管理員：'+data.owner;draw();status('資料已載入。');});}
function leave(){if(window.FntSettings?.isBusy())return false;if(window.FntMembers?.isBusy()||window.FntRegistrations?.isBusy())return false;return !(dirty||window.FntSettings?.isDirty()||window.FntMembers?.isDirty()||window.FntRegistrations?.isDirty())||confirm('目前有尚未儲存的變更，要放棄這些變更嗎？');}
function auditPerson(entry){return String(entry.name||entry.actor||'未提供姓名')+(entry.name&&entry.actor&&entry.name!==entry.actor?'（'+entry.actor+'）':'');}
function renderRecordAudit(record){
  $('record-audit-list').replaceChildren();$('record-audit').hidden=!record;
  if(!record){$('record-last-edit').textContent='';return;}
  const last=record.lastEdit;
  $('record-last-edit').textContent=!record.id?'儲存後，系統會自動記錄你的登入身分與時間。':last?'最後更新：'+auditPerson(last)+' · '+last.at+'（台灣時間）':'尚無可核對的更新者紀錄；之後從後台儲存會自動記錄。';
  const operations={save:'儲存內容',upload:'更換教材檔案',attachmentUpload:'上傳公告附件',attachmentRemove:'撤下公告附件',trash:'刪除內容',restore:'還原內容'};
  const entries=Array.isArray(record.auditHistory)?record.auditHistory:[];
  entries.slice(0,10).forEach(entry=>{const line=document.createElement('li');line.textContent=entry.at+' · '+auditPerson(entry)+' · '+(operations[entry.operation]||'更新內容');$('record-audit-list').append(line);});
  if(!entries.length){const line=document.createElement('li');line.textContent='目前沒有已確認的修改紀錄。';$('record-audit-list').append(line);}
}
function draw(){
  const canDelete=window.FntAdmin.canDeleteContent?.()===true,canRestore=window.FntAdmin.canRestoreContent?.()===true,canViewTrash=window.FntAdmin.canViewTrash?.()===true;
  if(!canViewTrash){trashMode=false;if(selected?.status==='已刪除')selected=null;}
  $('restore').hidden=!canRestore;
  $('content-state').replaceChildren();
  [['active','使用中'],...(canViewTrash?[['trash','已刪除（可還原）']]:[])].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;$('content-state').append(option);});
  closeCourseGroupBuilder();
  renderRecordAudit(null);
  $('editor').classList.toggle('course-compact',type==='courses');$('editor').classList.toggle('is-new',!selected?.id);
  $('detailWrap').open=type!=='courses';$('previewWrap').open=type!=='courses';$('courseNoteWrap').open=false;
  $('detail-summary').textContent=selected?.detail?'課程說明（已填寫，點開編輯）':'課程說明（選填）';
  $('announcement-upload').hidden=true;$('announcement-file').value='';$('announcement-file-list').replaceChildren();
  if((type==='members'||type==='settings')&&!window.FntAdmin.canManageMembers())type='courses';
  $('tabs').replaceChildren();Object.keys(types).filter(key=>!['members','settings'].includes(key)||window.FntAdmin.canManageMembers()).forEach(key=>{const b=document.createElement('button');b.type='button';b.textContent=types[key];b.className=key===type?'active':'';b.onclick=()=>{if(busy||!leave())return;type=key;trashMode=false;selected=null;dirty=false;draw();};$('tabs').append(b);});
  window.FntSettings?.hide();if(type==='settings'){$('content-layout').hidden=true;$('members-panel').hidden=true;window.FntMembers?.hide();window.FntRegistrations?.hide();window.FntSettings.show();return;}
  $('content-layout').hidden=type==='members'||type==='registrations';window.FntRegistrations?.hide();if(type==='registrations'){$('members-panel').hidden=true;window.FntMembers?.hide();window.FntRegistrations.show();return;}$('members-panel').hidden=type!=='members';
  if(type==='members'){window.FntMembers.show();return;}
  window.FntMembers?.hide();
  $('list').replaceChildren();$('trash-panel').hidden=true;$('content-state').value=trashMode?'trash':'active';$('add').hidden=trashMode;let rows=[...(data[type]||[])].filter(r=>trashMode?r.status==='已刪除':r.status!=='已刪除').sort((a,b)=>(a.order||0)-(b.order||0));
  $('course-list-filter').hidden=type!=='courses';
  if(type==='courses'){
    if(courseGroupFilter===null)courseGroupFilter=defaultCourseGroup(rows);
    const groups=[...new Set(rows.map(row=>window.FntSemester.canonical(row.group)))];
    $('course-group-filter').replaceChildren();
    [''].concat(groups.filter(Boolean)).forEach(group=>{const option=document.createElement('option');option.value=group;option.textContent=group?window.FntSemester.label(group)+' · '+window.FntSemester.badge(group):'全部學期';$('course-group-filter').append(option);});
    if(courseGroupFilter&&!groups.includes(courseGroupFilter))courseGroupFilter=defaultCourseGroup(rows);
    $('course-group-filter').value=courseGroupFilter;
    const total=rows.length;rows=courseRows(rows,courseGroupFilter);$('course-filter-count').textContent='顯示 '+rows.length+' / '+total+' 堂';
  }
  rows.forEach(row=>{const b=document.createElement('button'),s=document.createElement('small');b.type='button';b.textContent=row.title;b.className=selected&&selected.id===row.id?'active':'';s.textContent=[type==='courses'?window.FntSemester.label(row.group):row.group,row.status,row.date||'日期未定'].filter(Boolean).join(' · ');b.append(s);if(row.lastEdit){const who=document.createElement('small');who.className='audit-byline';who.textContent='更新：'+(row.lastEdit.name||row.lastEdit.actor)+' · '+row.lastEdit.at;b.append(who);}b.onclick=()=>{if(busy||!leave())return;selected={...row};dirty=false;draw();};$('list').append(b);});
  $('empty').hidden=!!selected;$('editor').hidden=!selected;$('upload').hidden=true;$('delete').hidden=!canDelete||!selected?.id;if(!selected)return;
  if(selected.status==='已刪除'){$('editor').hidden=true;$('trash-panel').hidden=false;$('trash-description').textContent='已刪除：'+selected.title+(selected.lastEdit?' · '+auditPerson(selected.lastEdit)+' · '+selected.lastEdit.at:'')+'。還原後先設為隱藏，確認內容後可重新發布。';return;}
  $('heading').textContent=(selected.id?'編輯':'新增')+types[type];courseGroupOptions(selected.group);fields.forEach(key=>{$(key).value=key==='group'?window.FntSemester.canonical(selected[key]):selected[key]??'';});$('statusField').value=selected.status||'隱藏';
  $('course-group-note').textContent='選擇既有學期，或按「新增學期」。';
  renderRecordAudit(selected);
  const ann=type==='announcements'||type==='memberAnnouncements',course=type==='courses',event=type==='events'||type==='camps',material=type==='materials';
  $('eventKind').value=event?(selected.kind||(type==='camps'?'camp':'event')):'event';
  courseTimeEdited=false;const timed=course||event,timeParts=courseTimeParts(selected.time);$('courseStartTime').value=timeParts[0];$('courseEndTime').value=timeParts[1];$('courseStartTime').disabled=!timed;$('courseEndTime').disabled=!timed;$('courseTimeWrap').hidden=!timed;$('timeTextWrap').hidden=timed;
  $('courseTimeHint').textContent=timed&&selected.time&&!timeParts[0]?'原時間：'+selected.time+'。未重新選擇時會保留原內容；選開始及結束時間即可更新。':'尚未確定可留空；結束早於開始視為隔日。';
  Object.entries({orderWrap:!ann,dateWrap:!material,endWrap:event,courseWrap:course,timePlace:course||event,tagWrap:ann,labelWrap:course,courseNoteWrap:course,eventWrap:event,materialNote:material}).forEach(([key,show])=>{$(key).hidden=!show;});
  $('order').required=!ann;$('group').required=course;
  if(ann&&selected.id){$('announcement-upload').hidden=false;(selected.attachments||[]).forEach(file=>{const line=document.createElement('p'),name=document.createElement('span'),remove=document.createElement('button');name.textContent=file.filename+'（'+(file.size/1024/1024).toFixed(2)+' MB） ';remove.type='button';remove.textContent='撤下附件';remove.onclick=()=>{if(busy||dirty){status('請先儲存文字變更，再管理附件。',true);return;}if(!confirm('撤下這份附件？Drive 原檔會保留。'))return;rpc('announcementRemove',[{type,id:selected.id,revision:selected.revision,attachmentRevision:selected.attachmentRevision,attachmentId:file.id}],saved);};line.append(name,remove);$('announcement-file-list').append(line);});$('announcement-attachment-note').textContent=type==='memberAnnouncements'?'社員附件須登入才能下載；每次下載皆會驗證社員資格並記錄。':'此公告顯示或置頂時，任何人都能下載附件；設為隱藏後停止提供下載。';}
  if(material&&selected.id){$('upload').hidden=false;$('upload').elements.id.value=selected.id;$('upload').elements.revision.value=selected.revision;$('fileInfo').textContent=selected.filename?'目前檔案：'+selected.filename:'尚未上傳檔案。';$('zip').value='';}
  preview();
}
function values(){const v={};fields.forEach(key=>{v[key]=$(key).value;});if(type==='courses'||type==='events'||type==='camps')v.time=selectedCourseTime();if(type==='events'||type==='camps')v.kind=$('eventKind').value;v.status=$('statusField').value;return v;}
function preview(){const v=values();window.FntSchoolCalendar?.renderCourseHint({...v,type});$('preview').textContent='內容預覽\n\n'+v.title+'\n'+[v.group,v.week?'第 '+v.week+' 週':'',v.date||'日期待公告',v.time,v.place,v.status].filter(Boolean).join(' · ')+'\n\n'+v.detail;}
function saved(record){storeRecord(record);if(type==='courses'&&courseGroupFilter)courseGroupFilter=String(record.group||'');selected=record;dirty=false;draw();status(record.status==='隱藏'?'已儲存，內容目前隱藏。':'儲存成功，正式網站已可讀取更新。');}
$('editor').addEventListener('input',()=>{dirty=true;preview();});$('editor').addEventListener('change',()=>{dirty=true;preview();});
['courseStartTime','courseEndTime'].forEach(id=>{$(id).addEventListener('input',()=>{courseTimeEdited=true;dirty=true;preview();});$(id).addEventListener('change',()=>{courseTimeEdited=true;dirty=true;preview();});});
$('editor').onsubmit=e=>{e.preventDefault();if(busy)return;if(type==='courses'&&$('course-new-group').hidden===false){status('請先按「建立並套用」或取消新增學期，再儲存社課。',true);return;}if(type==='courses'||type==='events'||type==='camps'){const start=$('courseStartTime').value,end=$('courseEndTime').value;if(Boolean(start)!==Boolean(end)){status('請同時選擇開始與結束時間，或兩者都留空。',true);return;}if(start&&start===end){status('開始與結束時間不可相同。',true);return;}}rpc('cmsSaveRecord',[storedType(type),values(),selected.id||'',selected.revision||''],saved);};
$('course-new-group-open').addEventListener('click',()=>{
  if(busy||type!=='courses')return;const current=String($('group').value||'').match(/^(\d{2,3})-([12])$/);
  $('course-new-year').value=current?current[1]:'';$('course-new-term').value=current?current[2]:'1';
  ['course-new-year','course-new-term'].forEach(id=>{$(id).disabled=false;});$('course-new-group').hidden=false;$('course-new-year').focus();
});
$('course-new-group-cancel').addEventListener('click',closeCourseGroupBuilder);
$('course-new-group-apply').addEventListener('click',()=>{
  if(busy||type!=='courses')return;const name=newCourseGroupName($('course-new-year').value,$('course-new-term').value);
  if(!name){$('course-new-group-status').textContent='請輸入 10–999 的學年度，並選擇上／下學期。';return;}
  draftCourseGroups.add(name);courseGroupOptions(name);dirty=true;closeCourseGroupBuilder();$('course-group-note').textContent='已套用 '+name+'；儲存這堂社課後，學期才會保留。';$('group').focus();preview();
});
$('hide').onclick=()=>{$('statusField').value='隱藏';$('editor').requestSubmit();};
$('add').onclick=()=>{if(busy||!data||!leave())return;const group=type==='courses'?(courseGroupFilter||defaultCourseGroup(data.courses)):'';selected={status:'隱藏',order:Math.max(0,...(type==='courses'?courseRows(data.courses,group):data[type]).map(r=>Number(r.order)||0))+1,group,date:'',title:'',detail:''};dirty=false;draw();$('title').focus();};
$('course-group-filter').addEventListener('change',()=>{const next=$('course-group-filter').value;if(busy||!leave()){$('course-group-filter').value=courseGroupFilter;return;}courseGroupFilter=next;selected=null;dirty=false;draw();});
$('reload').onclick=()=>{if(!busy&&leave())load();};
$('upload').onsubmit=e=>{e.preventDefault();if(busy)return;if(dirty){status('請先儲存文字變更，再上傳檔案。',true);return;}const f=$('zip').files[0];if(!f||!f.name.toLowerCase().endsWith('.zip')||f.size>data.maxBytes){status('請選擇 8 MB 以內的 ZIP 檔案。',true);return;}status('正在上傳私人教材，請勿關閉頁面…');rpc('cmsUploadMaterial',[$('upload')],saved);};
$('announcement-upload').onsubmit=e=>{e.preventDefault();if(busy||!selected?.id)return;if(dirty){status('請先儲存公告文字，再上傳附件。',true);return;}const file=$('announcement-file').files[0];if(!file||file.size<1||file.size>8*1024*1024||! /\.(pdf|docx?|xlsx?|pptx?|png|jpe?g|gif|webp|zip)$/i.test(file.name)){status('請選擇 8 MB 以內的 PDF、Office 文件、圖片或 ZIP。',true);return;}rpc('announcementUpload',[{type,id:selected.id,revision:selected.revision,attachmentRevision:selected.attachmentRevision,file}],saved);};
window.addEventListener('beforeunload',e=>{if(dirty||busy||window.FntSettings?.isBusy()||window.FntSettings?.isDirty()||window.FntRegistrations?.isBusy()||window.FntMembers?.isDirty()||window.FntRegistrations?.isDirty()||window.FntMembers?.isBusy()){e.preventDefault();e.returnValue='';}});window.FntAdmin.ready.then(load);
window.addEventListener('admin-session-started',()=>{if(!data)load();});
window.addEventListener('admin-session-ended',()=>renderRecordAudit(null));
window.addEventListener('admin-session-ended',()=>{data=null;selected=null;dirty=false;courseTimeEdited=false;$('courseTimeHint').textContent='';setBusy(false);$('list').replaceChildren();$('tabs').replaceChildren();$('editor').reset();$('editor').hidden=true;$('upload').reset();$('upload').hidden=true;$('announcement-upload').reset();$('announcement-upload').hidden=true;$('announcement-file-list').replaceChildren();$('announcement-attachment-note').textContent='';$('status').textContent='';$('preview').textContent='';$('fileInfo').textContent='';$('heading').textContent='編輯內容';$('empty').hidden=false;});

window.addEventListener('admin-session-ended',()=>{draftCourseGroups.clear();closeCourseGroupBuilder();$('group').replaceChildren();});

function refreshSemesterLabels(){
  ['group','course-group-filter'].forEach(id=>{Array.from($(id).options||[]).forEach(option=>{if(option.value)option.textContent=window.FntSemester.label(option.value)+' · '+window.FntSemester.badge(option.value);});});
}
if(typeof setInterval==='function')setInterval(refreshSemesterLabels,60000);
if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSemesterLabels();});

$('content-state').addEventListener('change',()=>{if(window.FntAdmin.canViewTrash?.()!==true){$('content-state').value='active';return;}if(busy||!leave()){$('content-state').value=trashMode?'trash':'active';return;}trashMode=$('content-state').value==='trash';selected=null;dirty=false;draw();});
$('delete').addEventListener('click',()=>{if(window.FntAdmin.canDeleteContent?.()!==true){status('尚未獲授權執行這項操作，請聯絡社團最高管理員。',true);return;}if(busy||!selected?.id)return;if(dirty){status('請先儲存或重新載入尚未儲存的變更，再刪除。',true);return;}if(!confirm('刪除「'+selected.title+'」？內容將從官網下架，可從「已刪除」還原。附件、教材原檔與既有報名紀錄會保留。'))return;rpc('cmsTrashRecord',[{op:'trash',type:storedType(type),id:selected.id,revision:selected.revision,confirm:true}],record=>{storeRecord(record);selected=null;dirty=false;draw();status('已刪除，可在「已刪除」清單還原。');});});
$('restore').addEventListener('click',()=>{if(window.FntAdmin.canRestoreContent?.()!==true){status('尚未獲授權執行這項操作，請聯絡社團最高管理員。',true);return;}if(busy||!selected?.id||selected.status!=='已刪除')return;if(!confirm('還原「'+selected.title+'」？還原後先設為隱藏，確認後再發布。'))return;rpc('cmsTrashRecord',[{op:'restore',type:storedType(type),id:selected.id,revision:selected.revision,confirm:true}],record=>{storeRecord(record);trashMode=false;selected=record;dirty=false;draw();status('已還原為隱藏，確認內容後可重新發布。');});});
