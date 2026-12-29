import { mkdtempSync, cpSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { root, read } from './scenarios.mjs';

// 在临时副本中通过 CLI 验证报错和退出状态，不改原题。
export function invalidBuilds() {
  const work = mkdtempSync(resolve(fileURLToPath(root),'.tour-check-'));
  try {
    for (const dir of ['inputs','reference']) cpSync(new URL(dir,root),resolve(work,dir),{recursive:true});
    const original = read('inputs/cases.json');
    const invalid = [
      ['编号重复',original.replace('"regular"','"short"'),3,'id 重复'],
      ['缺失编号',original.replace('"id": "short", ',''),2,'缺少字段 id'],
      ['缺失分钟',original.replace(', "minutes": 130',''),4,'缺少字段 minutes'],
      ['小数',original.replace('100','100.5'),3,'整数'],
      ['字符串',original.replace('100','"100"'),3,'整数'],
      ['超域',original.replace('130','241'),4,'整数'],
      ['次序',original.replace('100','69'),3,'严格递增']
    ];
    return invalid.map(([name,raw,line,reason])=>{
      assert.notEqual(raw,original);
      writeFileSync(resolve(work,'inputs/cases.json'),raw);
      const res = spawnSync(process.execPath,['reference/build.mjs'],{cwd:work,encoding:'utf8',timeout:8000});
      assert.equal(res.status,1);
      assert.ok(res.stderr.includes('第 '+line+' 行') && res.stderr.includes(reason),res.stderr);
      assert.ok(!existsSync(resolve(work,'dist/index.html')));
      return {name,input:JSON.parse(raw),exit:res.status,error:res.stderr.trim()};
    });
  } finally { rmSync(work,{recursive:true,force:true}); }
}
