import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { spec, sizes, root, read, fixtures, sha, validate } from './rubric/scenarios.mjs';
import { invalidBuilds } from './rubric/inputs.mjs';

if (process.argv[2]!=='--records-only') throw Error('请用 node verify.mjs --records-only');
const json = path => JSON.parse(read(path));
const manifest = json('rubric/hashes.json');
for (const [name,hash] of Object.entries(manifest)) {
  assert.equal(sha(readFileSync(new URL(name,root))),hash,name+' 文件内容已改变');
}
const pages = fixtures();
assert.equal(pages.base,read('dist/index.html'));
assert.equal(new Set(Object.values(pages)).size,6);
const route = json('inputs/route.json');
const plan = runInNewContext(read('reference/plan.js')+'\nplan');
for (let m=1;m<=240;m++) {
  const result = plan(m,route);
  // 用人工列出的完工门槛复核，不调用网页计算来推导答案。
  const expected = [30,70,110,150].filter(end => end<=m).length;
  assert.equal(result.count,expected);
  assert.equal(result.elapsed,[0,30,70,110,150][expected]);
  assert.equal(result.spare,m-result.elapsed);
  assert.equal(result.need,expected===4 ? 0 : [30,70,110,150][expected]-m);
  result.slots.forEach((s,i)=>{
    assert.equal(s.start,40*i);
    assert.equal(s.end,40*i+30);
    assert.equal(s.name,route.homes[i]);
  });
  if (spec.answers[m]) assert.equal(spec.answers[m][0],expected+'次');
}
assert.deepEqual(invalidBuilds(),json('evidence/invalid.json'));
function checkImage(name,width,height) {
  const image = readFileSync(new URL('evidence/'+name+'.png',root));
  assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(image.readUInt32BE(16),width);
  assert.ok(image.readUInt32BE(20)>=height);
}
const index=[];
for (const [width,height] of sizes) for (const step of spec.steps) {
  const name = width+'-'+step[0];
  const record = json('evidence/'+name+'.json');
  validate(record,step,width,height,pages[step[4]||'base']);
  checkImage(name,width,height);
  index.push({name,first:record.first});
}
assert.equal(index.length,30);
assert.equal(index.filter(r=>r.first).length,6);
assert.deepEqual(index,json('evidence/run.json').index);
assert.deepEqual(json('evidence/offline.json'),{protocol:'file:',chosen:'130分钟',count:'3次',spare:'20分钟',external:0});
checkImage('offline',1280,900);
console.log('通过 '+Object.keys(manifest).length+' 项文件校验、240 个分钟值、7 组错误构建、双宽 30 组记录（含 6 组故障）及离线记录。未启动浏览器。');
