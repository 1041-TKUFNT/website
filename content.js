(function () {
  'use strict';
  const semester=window.FntSemester;
  let latestContent=null,renderedSemester=null;
  function bucket(course){const phase=semester.phase(course.group);return phase==='unknown'&&String(course.group).includes('歷屆')?'past':phase;}
  const API = 'https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec?action=siteContent';
  const home = document.getElementById('cms-home-courses'), current = document.getElementById('cms-current-courses'), archive = document.getElementById('cms-archive-courses'), events = document.getElementById('cms-events'), camps = document.getElementById('cms-camps');
  if (!home && !current && !archive && !events && !camps) return;
  function el(tag, text, className) { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; return node; }
  function visible(rows) { return rows.filter(d => d && typeof d.title === 'string' && ['顯示', '置頂'].includes(d.status)).slice(0, 500); }
  const statusCells = [], archiveStatusCells = [];
  function courseStatus(course, now = new Date()) {
    const date = String(course.date || '');
    const day = new Date(date + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return '規劃中';
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
    const value = key => parts.find(p => p.type === key).value;
    const today = value('year') + '-' + value('month') + '-' + value('day');
    const range = String(course.time || '').trim().match(/^(\d{1,2}):([0-5]\d)\s*[-–—~～至]\s*(\d{1,2}):([0-5]\d)$/);
    if (range && Number(range[1]) < 24 && Number(range[3]) < 24) {
      const start = Date.parse(date + 'T' + range[1].padStart(2, '0') + ':' + range[2] + ':00+08:00');
      let end = Date.parse(date + 'T' + range[3].padStart(2, '0') + ':' + range[4] + ':00+08:00');
      if (end < start) end += 86400000;
      if (end > start) return now.getTime() < start ? '尚未開始' : now.getTime() < end ? '進行中' : '已結束';
    }
    return today < date ? '尚未開始' : today > date ? '已結束' : '今日課程（時間待確認）';
  }
  function eventStatus(event, now = new Date()) {
    const valid = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
    const startDate = String(event.date || ''), endDate = String(event.endDate || startDate);
    if (!valid(startDate)) return '規劃中';
    if (!valid(endDate) || endDate < startDate) return '日期待確認';
    const range = String(event.time || '').trim().match(/^(\d{1,2}):([0-5]\d)\s*[-–—~～至]\s*(\d{1,2}):([0-5]\d)$/);
    if (range && +range[1] < 24 && +range[3] < 24) {
      const start = Date.parse(startDate + 'T' + range[1].padStart(2, '0') + ':' + range[2] + ':00+08:00');
      let end = Date.parse(endDate + 'T' + range[3].padStart(2, '0') + ':' + range[4] + ':00+08:00');
      if (end < start && startDate === endDate) end += 86400000;
      if (end > start) return now.getTime() < start ? '尚未開始' : now.getTime() < end ? '進行中' : '已結束';
    }
    const start = Date.parse(startDate + 'T00:00:00+08:00'), end = Date.parse(endDate + 'T00:00:00+08:00') + 86400000;
    return now.getTime() < start ? '尚未開始' : now.getTime() >= end ? '已結束' : '進行中（時間待確認）';
  }
  function updateCourseStatuses() { if(latestContent&&(home||renderedSemester!==semester.key(semester.current()))){render(latestContent);return;} [...statusCells, ...archiveStatusCells].forEach(({ node, course, event }) => { node.textContent = event ? eventStatus(event) : courseStatus(course); }); }
  setInterval(updateCourseStatuses, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateCourseStatuses(); });
  function tableCourses(container, courses, cells = statusCells) {
    if (!container) return;
    container.replaceChildren();
    const groups = [...new Set(courses.map(d => d.group))].sort((a,b)=>{const rank={current:0,future:1,unknown:2,past:3};return rank[semester.phase(a)]-rank[semester.phase(b)]||(semester.phase(a)==='future'?semester.key(a)-semester.key(b):semester.key(b)-semester.key(a));});
    groups.forEach(group => {
      const heading = el('h3', semester.label(group)+' · '+semester.badge(group)), wrap = el('div', undefined, 'table-wrapper'), table = el('table', undefined, 'schedule-table'), head = el('thead'), row = el('tr'), body = el('tbody');
      ['週次／日期', '課程與說明', '時間', '地點', '狀態／備註'].forEach(t => row.append(el('th', t))); head.append(row);
      courses.filter(d => d.group === group).sort((a,b)=>(Number(a.week)||0)-(Number(b.week)||0)||String(a.date||'').localeCompare(String(b.date||''))||(Number(a.order)||0)-(Number(b.order)||0)).forEach(d => {
        const tr = el('tr'), title = el('td'); title.append(el('strong', d.title)); if (d.detail) title.append(el('p', d.detail));
        const state = el('td'), stateText = el('strong', courseStatus(d)); state.append(stateText); cells.push({ node: stateText, course: d });
        if (d.label && !['規劃中', '即將進行', '尚未開始', '進行中', '已結束', '已完成'].includes(d.label.trim())) state.append(el('p', d.label));
        tr.append(el('td', [d.week ? 'W' + d.week : '', d.date || '日期待公告'].filter(Boolean).join(' · ')), title, el('td', d.time || '待公告'), el('td', d.place || '待公告'), state); body.append(tr);
      });
      table.append(head, body); wrap.append(table); container.append(heading, wrap);
    });
    if (!groups.length) container.textContent = '目前沒有公開的社課資料。';
  }
  function archivedCourses(container, courses) {
    if (!container) return;
    archiveStatusCells.length = 0;
    container.replaceChildren();
    if (!courses.length) { container.textContent = '歷屆課程整理中，之後會依學年度與學期陸續補上。'; return; }
    const yearOf = d => (String(d.group || '').match(/^(\d{2,3})\s*[-－]\s*[12]/) || [])[1] || '其他';
    const controls = el('div', undefined, 'archive-controls');
    const yearLabel = el('label', '學年度 '), year = el('select'), searchLabel = el('label', '搜尋課程 '), search = el('input');
    year.setAttribute('aria-label', '學年度'); search.setAttribute('aria-label', '搜尋課程');
    year.append(el('option', '全部學年度')); year.children[0].value = '';
    [...new Set(courses.map(yearOf))].sort((a,b) => (Number(b) || 0) - (Number(a) || 0)).forEach(value => { const option = el('option', value === '其他' ? '其他紀錄' : value + ' 學年度'); option.value = value; year.append(option); });
    search.type = 'search'; search.placeholder = '課名、主題或學期'; search.maxLength = 100;
    yearLabel.append(year); searchLabel.append(search); controls.append(yearLabel, searchLabel);
    const count = el('p'), results = el('div'); count.setAttribute('role', 'status');
    container.append(controls, count, results);
    const groups = [...new Set(courses.map(d => String(d.group || '其他歷屆紀錄'))) ].sort((a,b) => {
      const key = g => { const m = g.match(/^(\d{2,3})\s*[-－]\s*([12])/); return m ? Number(m[1]) * 2 + Number(m[2]) : 0; };
      return key(b) - key(a) || a.localeCompare(b, 'zh-Hant');
    });
    function drawArchive() {
      results.replaceChildren();
      archiveStatusCells.length = 0;
      const query = String(search.value || '').trim().toLocaleLowerCase();
      const matching = courses.filter(d => (!year.value || yearOf(d) === year.value) && [d.title, d.detail, d.group, semester.label(d.group), d.date].join(' ').toLocaleLowerCase().includes(query));
      count.textContent = '找到 ' + matching.length + ' 堂課程';
      groups.forEach(group => {
        const rows = matching.filter(d => String(d.group || '其他歷屆紀錄') === group);
        if (!rows.length) return;
        const section = el('details', undefined, 'archive-semester'), summary = el('summary', semester.label(group) + ' · ' + rows.length + ' 堂'), body = el('div');
        section.open = Boolean(query || year.value);
        rows.sort((a,b) => (Number(a.week) || 0) - (Number(b.week) || 0) || String(a.date || '').localeCompare(String(b.date || '')) || (Number(a.order) || 0) - (Number(b.order) || 0));
        tableCourses(body, rows, archiveStatusCells);
        section.append(summary, body); results.append(section);
      });
      if (!matching.length) results.append(el('p', '沒有符合條件的課程，請更換學年度或搜尋文字。'));
    }
    year.addEventListener('change', drawArchive); search.addEventListener('input', drawArchive); drawArchive();
  }
  function render(data) {
    if (!data || data.success !== true || !Array.isArray(data.courses) || !Array.isArray(data.events)) throw new Error('Invalid content');
    latestContent=data;renderedSemester=semester.key(semester.current());
    const courses = semester.publicCourses(visible(data.courses));
    statusCells.length = 0;
    if (home) {
      home.replaceChildren();
      const featured=courses.filter(d=>bucket(d)!=='past'&&courseStatus(d)==='尚未開始').sort((a,b)=>{
        const key=d=>d.date+'T'+(String(d.time||'').match(/^(\d{1,2}:[0-5]\d)/)?.[1]||'00:00').padStart(5,'0');
        return key(a).localeCompare(key(b))||(a.order||0)-(b.order||0);
      }).slice(0,1);
      featured.forEach(d => {
        const card = el('article', undefined, 'mech-card'); card.append(el('span', [semester.label(d.group), d.week ? '第 ' + d.week + ' 週' : '', d.date || '日期待公告'].filter(Boolean).join(' · '), 'module-id'), el('h3', d.title), el('p', d.detail || ''), el('p', [d.time || '時間待公告', d.place || '教室待公告'].join(' · '))); home.append(card);
      });
      if (!home.childElementCount) home.textContent = '下一堂社課尚未公告，請前往完整課表查看規劃與活動。';
    }
    tableCourses(current, courses.filter(d => bucket(d)!=='past'));
    archivedCourses(archive, courses.filter(d => bucket(d)==='past'));
    const combined=[...data.events,...(Array.isArray(data.camps)?data.camps:[])],kind=d=>['event','camp'].includes(d.kind)?d.kind:/營隊|夏令營|冬令營/.test(d.title||'')?'camp':'event';
    [[events,'event','活動'],[camps,'camp','營隊']].forEach(([target,eventType,noun])=>{if(!target)return;
      target.replaceChildren(); visible(combined).filter(d=>kind(d)===eventType).forEach(d => {
        const card = el('article', undefined, 'mech-card'), detail = el('p', d.detail || ''); detail.style.whiteSpace = 'pre-wrap';
        card.append(el('h2', d.title), detail);
        const state = el('p'), stateText = el('strong', eventStatus(d)); state.append(el('span', '活動狀態：'), stateText); card.append(state); statusCells.push({ node: stateText, event: d });
        [['活動對象', d.target], ['日期', d.date ? d.date + (d.endDate ? ' 至 ' + d.endDate : '') : '待公告'], ['時間', d.time || '待公告'], ['地點', d.place || '待公告'], ['費用', d.fee || '待公告']].forEach(([label, text]) => card.append(el('p', label + '：' + text)));
        try { const u = new URL(d.url); if (u.protocol === 'https:' && !u.username && !u.password) { const link = el('a', d.linkLabel || '活動詳情／報名 →', 'resource-link-text'); link.href = u.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; card.append(link); } } catch (_) {}
        target.append(card);
      });
      if (!target.childElementCount) target.textContent = '目前沒有公開的'+noun+'，最新消息請留意官方 IG。';
    });
  }
  let loading = false;
  async function load() {
    if (loading) return;
    loading = true;
    const targets = [home, current, archive, events, camps].filter(Boolean); targets.forEach(n => { n.textContent = '正在載入最新內容…'; n.setAttribute('aria-busy', 'true'); });
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 15000);
        try {
          const response = await fetch(API, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal });
          if (!response.ok) throw new Error('Load failed');
          render(await response.json());
          break;
        } catch (error) {
          if (attempt === 1) throw error;
        } finally { clearTimeout(timer); }
      }
    }
    catch (_) { targets.forEach(n => { n.textContent = '最新內容暫時無法載入。'; const retry = el('button', '重新載入', 'mode-btn'); retry.type = 'button'; retry.addEventListener('click', load); n.append(retry); }); }
    finally { loading = false; targets.forEach(n => n.removeAttribute('aria-busy')); }
  }
  load();
})();
