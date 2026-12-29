import { mkdirSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { root, spec, sizes, sha, read, fixtures, expectation, firstDifference, validate } from './scenarios.mjs';
import { observe } from './observe.mjs';

const reports = fileURLToPath(new URL('reports/',root));
mkdirSync(reports,{recursive:true});
const folder = mkdtempSync(resolve(reports,'replay-'));
const save = (name,data) => writeFileSync(resolve(folder,name+'.json'),JSON.stringify(data,null,2)+'\n');
console.log('本次报告 reports/'+folder.split(/[\\/]/).at(-1));
const selectedFault = process.argv[2] === '--fault' && process.argv[3];
const results = [];
let browser;
try {
  const html = fixtures();
  if (read('dist/index.html') !== html.base) throw Error('请重新构建成品');
  if (selectedFault && !['stale','ignored','residue'].includes(selectedFault)) throw Error('未知反例');
  const { chromium } = await import('playwright');
  browser = await chromium.launch({headless:true});
  for (const [width,height] of sizes) {
    const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,offline:true});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    for (const step of spec.steps) {
      const [id,action,minutes,,variant='base',fault] = step;
      if (selectedFault && id!==selectedFault) continue;
      const name = width+'-'+id;
      const record = {id,action,minutes,htmlHash:sha(html[variant]),expected:expectation(step,width,height)};
      const png = resolve(folder,name+'.png');
      try {
        if (id==='T1' || !id.startsWith('T')) {
          let url = new URL('dist/index.html',root).href;
          if (variant!=='base') {
            const file = resolve(folder,variant+'.html');
            writeFileSync(file,html[variant]);
            url = pathToFileURL(file).href;
          }
          await page.goto(url);
        }
        const button = page.locator('#m'+minutes);
        if (action==='click') await button.click();
        if (action==='resetAfter130') await page.locator('#m130').click();
        if (action.startsWith('reset')) await page.locator('#reset').click();
        if (['Enter','Space'].includes(action)) await button.press(action);
        if (errors.length) throw Error(errors.join(' / '));
        record.actual = await page.evaluate(observe);
        record.first = firstDifference(record.expected,record.actual);
        await page.screenshot({path:png,fullPage:true});
        if (!existsSync(png)) throw Error('截图缺失');
        validate(record,step,width,height,html[variant]);
        if (fault) console.log(name,'检出故障',JSON.stringify(record.first));
        if (selectedFault) throw Error(name+' '+JSON.stringify(record.first));
        save(name,record);
        results.push({name,first:record.first});
      } catch (e) {
        if (!existsSync(png)) await page.screenshot({path:png,fullPage:true,timeout:2000}).catch(()=>{});
        save(name,{...record,error:e.message});
        throw e;
      }
    }
    await context.close();
  }
  if (results.length!==30 || results.some(r=>!existsSync(resolve(folder,r.name+'.json')))) throw Error('步骤记录缺失');
  save('run',{runner:'Playwright Chromium',index:results});
  console.log('两种宽度均通过，正确页面 24 组，检出注入故障 6 组。');
} catch (err) {
  save('failure',{error:err.message,results});
  console.error(err.message);
  process.exitCode = 1;
} finally { await browser?.close(); }
