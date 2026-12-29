'use strict';
const { route, cases } = JSON.parse(document.querySelector('#source').textContent);
const $ = id => document.getElementById(id);
const [hours, mins] = route.departure.split(':').map(Number);
const pad = n => String(n).padStart(2, '0');
const clock = offset => {
  const t = hours * 60 + mins + offset;
  return pad(Math.floor(t / 60)) + ':' + pad(t % 60);
};
const duration = n => n + '分钟';
for (const key of ['brand', 'line', 'title', 'intro']) $(key).textContent = route[key];
for (const item of cases) {
  const option = document.createElement('button');
  option.id = 'm' + item.minutes;
  option.textContent = duration(item.minutes);
  option.addEventListener('click', () => change(item));
  $('choices').append(option);
}
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function drawStops(current) {
  $('axis').replaceChildren(...route.homes.map((name, i) => {
    const li = document.createElement('li');
    const slot = current.slots[i];
    li.className = slot ? 'scheduled' : 'skipped';
    li.append(element('span', pad(i + 1)), element('b', name),
      element('small', slot ? clock(slot.start) + '–' + clock(slot.end) : '未安排'));
    return li;
  }));
  const transfers = Math.max(0, current.count - 1);
  $('breakdown').textContent = '看房 ' + duration(current.count * route.visit) +
    ' ＋ 转场 ' + duration(transfers * route.transfer) + ' ＝ 共 ' + duration(current.elapsed);
}
function entry(item, index) {
  const li = document.createElement('li');
  const last = item.slots.at(-1);
  li.append(element('em', index ? '第' + (historyList.length - index) + '次' : '当前'),
    element('b', duration(item.minutes)), element('span', item.count + '次'),
    element('span', last ? last.name : '未出发'), element('span', '余' + duration(item.spare)));
  return li;
}
let historyList = [];
function change(item, reset = false) {
  if (!reset && historyList[0]?.minutes === item.minutes) return;
  const current = plan(item.minutes, route);
  historyList = reset ? [current] : [current, ...historyList];
  for (const option of $('choices').children)
    option.setAttribute('aria-pressed', String(option.id === 'm' + current.minutes));
  $('count').replaceChildren(element('span', current.count), '次');
  $('finish').textContent = clock(current.elapsed);
  $('used').textContent = duration(current.elapsed);
  $('spare').textContent = duration(current.spare);
  $('fill').style.width = (100 * current.elapsed / current.minutes) + '%';
  $('tip').textContent = current.need ? '再看一套还差 ' + duration(current.need) + '。' : '四套均可安排。';
  drawStops(current);
  $('history').replaceChildren(...historyList.map(entry));
}
$('reset').addEventListener('click', () => change(cases[0], true));
change(cases[0], true);
