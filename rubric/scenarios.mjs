import { readFileSync } from 'node:fs';
import { compile } from '../reference/build.mjs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
export const root = new URL('../',import.meta.url);
export const read = path => readFileSync(new URL(path,root), 'utf8');
export const sha = data => createHash('sha256').update(data).digest('hex');
export const spec = JSON.parse(read('rubric/expected.json'));
export const sizes = [[1280,900],[390,844]];
export const fixtures = () => {
  const raw = read('inputs/cases.json');
  const base = compile(raw);
  const inject = script => base.replace('</body>', '<script>' + script + '</script></body>');
  return {
    base,
    longer:compile(raw.replace('130','150')),
    shorter:compile(raw.replace('70','29')),
    stale:inject("document.addEventListener('click',()=>{document.querySelector('#count span').textContent='2'})"),
    ignored:inject("document.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()})"),
    residue:inject("document.querySelector('#reset').addEventListener('click',()=>{document.querySelector('#history').append(old)});let old;document.querySelector('#m130').addEventListener('click',()=>{old=document.querySelector('#history li').cloneNode(true)})")
  };
};
export function expectation(step,width,height) {
  const [, , m, rows, variant] = step;
  const [count,used,spare,end,tip,split] = spec.answers[m];
  const chosen = m + '分钟';
  const included = spec.names.map((_,i)=>i<parseInt(count));
  const history = rows.map((minute,i) => {
    const [n,,free,,,,last] = spec.answers[minute];
    return [i ? '第'+(rows.length-i)+'次' : '当前', minute+'分钟', n, last, '余'+free];
  });
  return {
    selected:[chosen], count,used,spare,end,tip,split,names:spec.names,
    slots:spec.times.map((s,i)=>included[i]?s:'未安排'), included,history,
    controls:[variant==='shorter'?29:70,100,variant==='longer'?150:130].map(n=>n+'分钟'),
    highlighted:[chosen],meter:Math.round(100*parseInt(used)/m),
    layout:width===1280?'columns':'stack', width,height,scrollWidth:width,
    external:[], problems:[]
  };
}
export function firstDifference(expected,actual) {
  for (const key of Object.keys(expected)) {
    if (!isDeepStrictEqual(expected[key],actual[key])) return {key, expected:expected[key], actual:actual[key]};
  }
  return null;
}
export function validate(record,step,width,height,html) {
  const [id,action,m,,,fault] = step;
  const expected = expectation(step,width,height);
  const first = firstDifference(expected,record.actual);
  if (record.id !== id || record.action !== action || record.minutes !== m ||
      record.htmlHash !== sha(html) || !isDeepStrictEqual(expected,record.expected) ||
      !isDeepStrictEqual(first,record.first)) throw Error(id+' 输入、预期、构建或首差异不符');
  if ((first?.key ?? undefined)!==fault) throw Error(id+' '+JSON.stringify(first));
  if (fault==='count' && first.actual!=='2次') throw Error('固定结果反例无效');
  if (fault==='selected' && !isDeepStrictEqual(first.actual,['70分钟'])) throw Error('漏键反例无效');
  if (fault==='history' && first.actual.length!==2) throw Error('残留反例无效');
}
