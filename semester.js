(function(root){
  'use strict';
  function current(now=new Date()){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const n=key=>Number(parts.find(p=>p.type===key).value),year=n('year'),month=n('month');
    return {year:year-1911-(month<8?1:0),term:month>=8||month===1?1:2};
  }
  function parse(value){const m=String(value||'').trim().match(/^(\d{2,3})\s*[-－]\s*([12])(?:\s*(?:規劃|當期|歷屆))?$/);return m?{year:Number(m[1]),term:Number(m[2])}:null;}
  function canonical(value){const sem=parse(value);return sem?sem.year+'-'+sem.term:String(value||'').trim();}
  function key(value){const sem=typeof value==='object'?value:parse(value);return sem?sem.year*2+sem.term:null;}
  function phase(value,now=new Date()){const valueKey=key(value);if(valueKey===null)return 'unknown';const present=key(current(now));return valueKey<present?'past':valueKey>present?'future':'current';}
  function label(value){const sem=parse(value);return sem?sem.year+' 學年度'+(sem.term===1?'上':'下')+'學期':String(value||'學期待確認');}
  function badge(value,now=new Date()){return {past:'歷屆紀錄',future:'未來學期',current:'本學期',unknown:'學期待確認'}[phase(value,now)];}
  function defaultGroup(rows,now=new Date()){
    const groups=[...new Set(rows.map(row=>canonical(row.group)).filter(Boolean))];
    return groups.find(group=>phase(group,now)==='current')||groups.filter(group=>phase(group,now)==='future').sort((a,b)=>key(a)-key(b))[0]||groups.filter(group=>phase(group,now)==='past').sort((a,b)=>key(b)-key(a))[0]||groups[0]||'';
  }
  function publicCourses(rows){
    const result=[],seen=new Map();
    rows.forEach(record=>{
      const group=canonical(record.group),course=Object.assign({},record,{group});
      // Only collapse duplicates introduced by different legacy category names.
      // Distinct entries in the same source group remain independently visible.
      const signature=JSON.stringify([group,record.title,record.week||'',record.date||'',record.time||'',record.place||'',record.detail||'']);
      const existing=seen.get(signature);
      if(existing&&existing.raw!==record.group){
        const labels=['規劃中','即將進行','尚未開始','進行中','已結束','已完成'];
        if(record.label&&!labels.includes(record.label)&&(!existing.course.label||labels.includes(existing.course.label)))existing.course.label=record.label;
        return;
      }
      result.push(course);if(!existing)seen.set(signature,{raw:record.group,course});
    });return result;
  }
  root.FntSemester=Object.freeze({current,parse,canonical,key,phase,label,badge,defaultGroup,publicCourses});
})(window);
