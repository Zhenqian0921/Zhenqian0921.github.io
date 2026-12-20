import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {today} from '../edge/classify.mjs';
const path=p=>fileURLToPath(new URL('../'+p,import.meta.url));
const cache=path('.admin-data/traffic.json');
const cli=path('.admin-data/cli/node_modules/wrangler/bin/wrangler.js');
export function publicData(){
  return existsSync(cache)?JSON.parse(readFileSync(cache,'utf8')):{rows:[],updated:''};
}
let pending;
export async function sync(){
  if(pending)return pending;
  pending=(async()=>{
    const cfg=path('.admin-data/production.json');
    if(!existsSync(cfg)||!existsSync(cli))throw Error('未接入 Cloudflare');
    let rows=[];
    for(let offset=0;offset<100000;offset+=2000){
      const sql="SELECT * FROM visits WHERE day>='"+today(-364)+"' ORDER BY day,channel,path,kind,source,ref,action,evidence LIMIT 2000 OFFSET "+offset;
      const {stdout}=await promisify(execFile)(process.execPath,[cli,'d1','execute','DB','--config',cfg,'--remote','--json','--command',sql],{timeout:45000,maxBuffer:4000000,windowsHide:true});
      const result=JSON.parse(stdout)[0];
      if(!result?.success||!Array.isArray(result.results))throw Error('无法读取统计');
      rows.push(...result.results);
      if(result.results.length<2000)break;
      if(offset===98000)throw Error('数据超过单次同步上限');
    }
    writeFileSync(cache+'.tmp',JSON.stringify({rows,updated:new Date().toISOString()}));
    renameSync(cache+'.tmp',cache);
  })().finally(()=>{pending=null});
  return pending;
}
if(process.argv[1]===fileURLToPath(import.meta.url))await sync();
