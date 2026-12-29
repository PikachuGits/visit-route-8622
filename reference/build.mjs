import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(resolve(root, file), 'utf8');
const fail = msg => { throw new Error(msg); };
export function parseCases(raw) {
  const rows = JSON.parse(raw);
  const error = (line, what) => fail('inputs/cases.json 第 ' + line + ' 行 ' + what);
  if (!Array.isArray(rows) || rows.length !== 3) error(1, '应含 3 个样例');
  // 找到顶层数组下每个条目的起始行，支持紧凑、多行、转义字符。
  const lines = [];
  let depth = 0, line = 1, value = true;
  for (const [s] of raw.matchAll(/"(?:\\.|[^"\\])*"|\n|\S/g)) {
    if (s === '\n') { line++; continue; }
    if (depth === 1 && value) { lines.push(line); value = false; }
    if ('[{'.includes(s)) depth++;
    if (']}'.includes(s)) depth--;
    if (depth === 1 && s === ',') value = true;
  }
  const ids = new Set();
  rows.forEach((row, i) => {
    const bad = what => error(lines[i], '样例 ' + (i+1) + ' ' + what);
    if (!row || typeof row !== 'object' || Array.isArray(row)) bad('需要对象');
    for (const key of ['id','minutes']) if (!Object.hasOwn(row, key)) bad('缺少字段 ' + key);
    if (Object.keys(row).length !== 2) bad('含未定义的字段');
    if (typeof row.id !== 'string' || !/^[a-z][a-z0-9-]{0,23}$/.test(row.id)) bad('id 格式错误');
    if (ids.has(row.id)) bad('id 重复 ' + row.id);
    ids.add(row.id);
    if (!Number.isInteger(row.minutes) || row.minutes < 1 || row.minutes > 240) bad('minutes 应为 1–240 的整数');
    if (i && row.minutes <= rows[i-1].minutes) bad('minutes 应严格递增');
  });
  return rows;
}
export function compile(raw = read('inputs/cases.json')) {
  const cases = parseCases(raw);
  for (const [w,h] of [[1280,900],[390,844]]) {
    const drawing = read('inputs/layout-' + w + '.svg');
    if (!drawing.includes('viewBox="0 0 '+w+' '+h+'"') || !drawing.includes('看房路线'))
      fail('布局标注不完整 ' + w);
  }
  const route = JSON.parse(read('inputs/route.json'));
  if (route.visit !== 30 || route.transfer !== 10 || route.departure !== '09:00') fail('route.json 第 1 行对象的固定规则有误');
  if (new Set(route.homes).size !== 4 || route.homes.length !== 4 ||
     !route.homes.every(s => /^[\u4e00-\u9fff]{2,4}$/.test(s))) fail('route.json 须提供四个不重复的中文站名，每个 2–4 字');
  for (const k of ['brand','line','title','intro']) if (typeof route[k] !== 'string' || !route[k].trim()) fail('route.json 缺少文案 ' + k);
  const data = JSON.stringify({ cases, route }).replaceAll('<', '\\u003c');
  const art = read('inputs/river.svg');
  if (!art.includes('viewBox="0 0 960 316"') || /<script|foreignObject|href\s*=\s*["'][^#]/i.test(art)) fail('river.svg 非本地街景');
  const pieces = { CSS:read('reference/style.css'), ART:art, DATA:data,
    APP: read('reference/plan.js') + '\n' + read('reference/view.js') };
  return read('reference/shell.html').replace(/%%(\w+)%%/g, (_, key) => pieces[key]);
}
if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try {
    const html = compile();
    mkdirSync(resolve(root,'dist'), {recursive:true});
    writeFileSync(resolve(root,'dist/index.html'), html);
    console.log('已生成 dist/index.html');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
