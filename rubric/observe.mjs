// 在文档上下文独立读取可见状态。不引用参考计算或内部状态。
export function observe() {
  const $ = s => document.querySelector(s);
  const each = s => Array.from(document.querySelectorAll(s));
  const txt = s => $(s).textContent.trim();
  const bounds = el => el.getBoundingClientRect();
  const problems = [];
  const visible = el => el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
  for (const el of each('button, h1, h2, #result, #count, #finish, #spare, #tip, #used, #axis b, #axis small, #axis span, #breakdown, .art svg, #history li > *')) {
    const r = bounds(el);
    if (!visible(el) || r.width < 1 || r.height < 1 || r.left < -.5 || r.right > innerWidth+.5 ||
        el.clientWidth && el.scrollWidth > el.clientWidth + 1 ||
        !el.closest('#history') && (r.top < -.5 || r.bottom > innerHeight + .5))
      problems.push('不可见或越界 ' + el.tagName + ' ' + el.id);
  }
  for (const selector of ['button', '#axis b,#axis span,#axis small', '.settings,.route,.ledger', '#count,#finish,#used,#spare,#tip,.meter', '#history li > *']) {
    const rects = each(selector).map(bounds);
    for (let i=0; i<rects.length; i++) for (const other of rects.slice(i+1)) {
      const r = rects[i];
      if (Math.min(r.right,other.right) - Math.max(r.left,other.left)>1 &&
          Math.min(r.bottom,other.bottom) - Math.max(r.top,other.top)>1) problems.push('重叠 ' + selector);
    }
  }
  const settings = bounds($('.settings')), route = bounds($('.route'));
  const selected = each('#choices [aria-pressed=true]');
  const selectedColor = selected.length ? getComputedStyle(selected[0]).backgroundColor : null;
  return {
    selected:selected.map(el => el.textContent),
    count:txt('#count'), used:txt('#used'), spare:txt('#spare'),
    end:txt('#finish'), tip:txt('#tip'), split:txt('#breakdown'),
    names:each('#axis b').map(el => el.textContent),
    slots:each('#axis small').map(el => el.textContent),
    included:each('#axis li').map(el => el.classList.contains('scheduled')),
    history:each('#history li').map(el=>Array.from(el.children,n=>n.textContent)),
    controls:each('#choices button').map(el=>el.textContent),
    highlighted:each('#choices button').filter(el=>getComputedStyle(el).backgroundColor===selectedColor).map(el=>el.textContent),
    meter:Math.round(100*bounds($('#fill')).width/bounds($('.meter')).width),
    layout:settings.right<=route.left ? 'columns' : settings.bottom<=route.top ? 'stack' : 'overlap',
    width:innerWidth, height:innerHeight, scrollWidth:document.documentElement.scrollWidth,
    external:performance.getEntriesByType('resource').map(e=>e.name).filter(s=>/^https?:/.test(s) && new URL(s).origin!==location.origin),
    problems
  };
}
