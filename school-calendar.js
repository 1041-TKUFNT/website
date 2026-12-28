(function(root){
  'use strict';
  const data={"schemaVersion":1,"status":"approved-reminders","academicYear":115,"timezone":"Asia/Taipei","source":{"page":"https://acad.tku.edu.tw/get_page?t=rtdoc&rtdoc_id=OAA201&lang=tw","pdf":"https://fkwx-at.azurewebsites.net/at/115calendar.pdf","approved":"1150410 第208次行政會議通過","checkedOn":"2026-12-27"},"semesters":[{"id":"115-1","start":"2026-08-01","end":"2027-01-31","classesStart":"2026-09-14"},{"id":"115-2","start":"2027-02-01","end":"2027-07-31","classesStart":"2027-02-22"}],"events":[{"semester":"115-1","kind":"classes","title":"開始上課","start":"2026-09-14","end":"2026-09-14","note":""},{"semester":"115-1","kind":"holiday","title":"中秋節","start":"2026-09-25","end":"2026-09-25","note":""},{"semester":"115-1","kind":"holiday","title":"教師節","start":"2026-09-28","end":"2026-09-28","note":""},{"semester":"115-1","kind":"holiday","title":"國慶補假","start":"2026-10-09","end":"2026-10-09","note":""},{"semester":"115-1","kind":"holiday","title":"國慶日","start":"2026-10-10","end":"2026-10-10","note":""},{"semester":"115-1","kind":"holiday","title":"光復節補假","start":"2026-10-26","end":"2026-10-26","note":""},{"semester":"115-1","kind":"holiday","title":"行憲紀念日","start":"2026-12-25","end":"2026-12-25","note":""},{"semester":"115-1","kind":"assessment","title":"期末多元評量","start":"2026-12-28","end":"2027-01-03","note":""},{"semester":"115-1","kind":"holiday","title":"開國紀念日","start":"2027-01-01","end":"2027-01-01","note":""},{"semester":"115-1","kind":"assessment-flexible","title":"期末多元評量／教師彈性教學","start":"2027-01-04","end":"2027-01-10","note":""},{"semester":"115-1","kind":"flexible","title":"教師彈性教學","start":"2027-01-11","end":"2027-01-17","note":""},{"semester":"115-1","kind":"winter-break","title":"寒假","start":"2027-01-18","end":"2027-02-21","note":"寒假跨越上下學期的行政分界，不代表 2 月 1 日已開始上課。"},{"semester":"115-2","kind":"office-holiday","title":"彈性放假","start":"2027-02-01","end":"2027-02-01","note":"原文註明 2026-11-07 補行上班，不據此推定社課停課。"},{"semester":"115-2","kind":"office-holiday","title":"春節假期","start":"2027-02-02","end":"2027-02-15","note":"原文為 02/02~02~15；同時另列國定春節假期 02/04–02/10。"},{"semester":"115-2","kind":"classes","title":"開始上課","start":"2027-02-22","end":"2027-02-22","note":""},{"semester":"115-2","kind":"holiday","title":"和平紀念日","start":"2027-02-28","end":"2027-02-28","note":""},{"semester":"115-2","kind":"holiday","title":"和平紀念日補假","start":"2027-03-01","end":"2027-03-01","note":""},{"semester":"115-2","kind":"holiday","title":"兒童節","start":"2027-04-04","end":"2027-04-04","note":""},{"semester":"115-2","kind":"holiday","title":"民俗掃墓節","start":"2027-04-05","end":"2027-04-05","note":""},{"semester":"115-2","kind":"holiday","title":"兒童節補假","start":"2027-04-06","end":"2027-04-06","note":""},{"semester":"115-2","kind":"holiday","title":"勞動節補假","start":"2027-04-30","end":"2027-04-30","note":""},{"semester":"115-2","kind":"holiday","title":"勞動節","start":"2027-05-01","end":"2027-05-01","note":""},{"semester":"115-2","kind":"graduating-assessment","title":"畢業班期末評量","start":"2027-05-31","end":"2027-06-06","note":"適用學士班四年級、建築系五年級，不套用為全體社員考試週。"},{"semester":"115-2","kind":"assessment","title":"期末多元評量","start":"2027-06-07","end":"2027-06-13","note":""},{"semester":"115-2","kind":"holiday","title":"端午節","start":"2027-06-09","end":"2027-06-09","note":""},{"semester":"115-2","kind":"assessment-flexible","title":"期末多元評量／教師彈性教學","start":"2027-06-14","end":"2027-06-20","note":""},{"semester":"115-2","kind":"flexible","title":"教師彈性教學","start":"2027-06-21","end":"2027-06-27","note":""},{"semester":"115-2","kind":"summer-break","title":"暑假","start":"2027-06-28","end":null,"note":"官方僅註明至開學日；116 學年度開課日尚未由本次來源確認，不填結束日。"}],"midtermAssessment":null,"warnings":["來源未明列全校統一期中考起訖，不以期中成績上傳或教學意見調查日期代替。","上學期結束的原文另有括號 1/31~2/22，預覽保留 1/31 為行政學期結束日，與寒假、開課日分開處理。","放假提醒不會自動取消、改期或重新排序既有社課。"]};
  // Supplemental venue reminders from the user's slide photo; separate from the official calendar.
  // The slide says "next semester"; the current 115-1 semester and weekday/date pairs place it in 2027.
  const examNotice={semester:'115-2',year:2027,source:'使用者提供的期末總結提醒投影片照片',receivedOn:'2026-12-29',yearInferredFromNextSemester:true,ranges:[
    {start:'2027-03-07',end:'2027-03-07'},
    {start:'2027-03-14',end:'2027-03-14'},
    {start:'2027-03-20',end:'2027-03-22'},
    {start:'2027-05-08',end:'2027-05-08'},
    {start:'2027-05-13',end:'2027-05-16'}
  ]};
  function valid(date){return /^\d{4}-\d{2}-\d{2}$/.test(date||'')&&!Number.isNaN(Date.parse(date+'T00:00:00Z'))&&new Date(date+'T00:00:00Z').toISOString().slice(0,10)===date;}
  function examReminders(start,end=start){
    if(!valid(start)||!valid(end)||end<start)return [];
    return examNotice.ranges.filter(range=>start<=range.end&&end>=range.start).map(range=>'大型考試場地提醒：'+range.start+(range.end!==range.start?'～'+range.end:'')+' 校內社團課程／活動請避開（115-2；依提供的期末總結投影片）。');
  }
  function today(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
  function covered(date){return valid(date)&&data.semesters.some(s=>date>=s.start&&date<=s.end);}
  function matches(date){return !covered(date)?[]:data.events.filter(e=>date>=e.start&&date<=(e.end||'2027-07-31'));}
  const names={'winter-break':'寒假期間','summer-break':'暑假期間','assessment':'期末多元評量期間','assessment-flexible':'期末評量／彈性教學期間','flexible':'教師彈性教學期間'};
  function period(date=today()){
    if(!covered(date))return '尚未提供此日期的學校行事曆';
    const events=matches(date),special=events.find(e=>names[e.kind]);
    if(special)return names[special.kind];
    const sem=data.semesters.find(s=>date>=s.start&&date<=s.end);
    return date<sem.classesStart?'開學前（尚未開始上課）':'上課期間';
  }
  function reminders(date,group){
    if(!date)return [];
    if(!valid(date))return ['日期格式不正確，請重新選擇。'];
    if(!covered(date))return ['此日期超出已核對的 115 學年度校曆，請另查學校最新公告。'];
    const lines=matches(date).filter(e=>e.kind!=='classes').map(e=>e.title+(e.end===null?'（結束日待確認）':e.end!==e.start?'（'+e.start+'～'+e.end+'）':'')+(e.kind==='office-holiday'?'：校務放假，請另確認社課安排。':''));
    lines.push(...examReminders(date));
    const sem=data.semesters.find(s=>date>=s.start&&date<=s.end);
    if(date<sem.classesStart&&!matches(date).some(e=>e.kind==='winter-break'))lines.push('尚未開始上課；本學期 '+sem.classesStart+' 開課。');
    if(group&&root.FntSemester?.parse(group)&&root.FntSemester.canonical(group)!==sem.id)lines.push('這個日期屬於 '+root.FntSemester.label(sem.id)+'，與目前所選學期不同。');
    return [...new Set(lines)];
  }
  function rangeReminders(start,end,group){
    const lines=reminders(start,group);
    if(!start)return end?['請先選擇開始日期。']:[];
    if(!valid(start))return lines;
    if(end&&!valid(end))return [...lines,'結束日期格式不正確，請重新選擇。'];
    if(end&&end<start)return [...lines,'結束日期不可早於開始日期。'];
    if(!end||end===start)return lines;
    lines.push(...reminders(end,group));
    // Check the entire interval, not just endpoints. This also covers multi-day camps.
    data.events.filter(e=>e.kind!=='classes'&&start<=(e.end||'2027-07-31')&&end>=e.start).forEach(e=>{
      if(!matches(start).includes(e)&&!matches(end).includes(e))lines.push(e.title+'（'+e.start+'～'+(e.end||'結束日待確認')+'）'+(e.kind==='office-holiday'?'：校務放假，請另確認活動安排。':''));
    });
    lines.push(...examReminders(start,end));
    return [...new Set(lines)];
  }
  function renderCourseHint(value){
    const wrap=document.getElementById('dateWrap');if(!wrap)return;
    let hint=document.getElementById('school-course-hint');
    if(!hint){hint=document.createElement('p');hint.id='school-course-hint';hint.className='school-course-hint';hint.setAttribute('role','status');hint.setAttribute('aria-live','polite');wrap.append(hint);}
    const timed=['courses','events','camps'].includes(value.type);
    let end=value.type==='courses'?'':value.endDate||'';
    // A time range ending earlier than it starts runs into the following date.
    const times=String(value.time||'').match(/^(\d{1,2}):([0-5]\d)\s*[-–—~～至]\s*(\d{1,2}):([0-5]\d)$/);
    if(timed&&valid(value.date)&&(!end||end===value.date)&&times&&+times[1]<24&&+times[3]<24&&(+times[3]*60+ +times[4])<(+times[1]*60+ +times[2]))end=new Date(Date.parse(value.date+'T00:00:00Z')+86400000).toISOString().slice(0,10);
    const lines=timed?rangeReminders(value.date,end,value.type==='courses'?value.group:''):[];
    hint.hidden=!lines.length;hint.textContent=lines.length?'排程提醒：'+lines.join('；')+' 僅供提醒，仍可儲存；不會自動取消或修改安排。':'';
  }
  function renderPeriod(){
    const panel=document.getElementById('school-calendar-period');if(!panel)return;
    const date=today(),lines=reminders(date);
    const strong=document.createElement('strong');strong.textContent='目前：'+period(date);
    const note=document.createElement('span');note.textContent=' · 台灣日期 '+date+(lines.length?' · '+lines.join('；'):'');
    const source=document.createElement('a');source.href=data.source.page;source.target='_blank';source.rel='noopener noreferrer';source.textContent='學校行事曆 ↗';
    const detail=document.createElement('small');detail.textContent='依 115 學年度官方校曆（'+data.source.checkedOn+' 核對）；校曆提醒不代表社課停課。';
    panel.replaceChildren(strong,note,source,detail);
  }
  root.FntSchoolCalendar=Object.freeze({today,covered,matches,period,reminders,rangeReminders,renderCourseHint});
  renderPeriod();
  if(typeof setInterval==='function')setInterval(renderPeriod,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPeriod();});
})(window);
