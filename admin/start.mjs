import {execFile} from 'node:child_process';
import {statSync} from 'node:fs';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createApp} from './server.mjs';
import {sync} from './cloud.mjs';
const path=name=>fileURLToPath(new URL('../'+name,import.meta.url));
if(!existsSync(path('dist/api/articles.json'))) throw Error('请先运行 npm run build');
mkdirSync(path('.admin-data'),{recursive:true,mode:0o700});
const key=path('.admin-data/login.txt');
if(!existsSync(key)) writeFileSync(key,randomBytes(24).toString('base64url'),{mode:0o600,flag:'wx'});
const secret=readFileSync(key,'utf8').trim();
if(secret.length<24) throw Error('本地登录码无效');
const app=createApp(path('dist'),path('.admin-data/blog.sqlite'),secret);
app.store.db.exec(`UPDATE drafts SET status='中断，请校验 Git' WHERE status='构建中'`);
app.admin.listen(4380,'127.0.0.1',()=>console.log('管理台 http://127.0.0.1:4380/manage/  登录码文件 '+key));
app.blog.listen(4381,'127.0.0.1',()=>console.log('采集预览 http://127.0.0.1:4381/'));
if(existsSync(path('.admin-data/production.json'))){
  const refresh=()=>sync().catch(()=>console.warn('云端统计同步失败，保留上次数据。'));
  refresh();
  setInterval(refresh,30*60*1000).unref();
}

function review(){
  const stamp=statSync(path('.admin-data/links.json'),{throwIfNoEntry:false})?.mtimeMs||0;
  if(Date.now()-stamp>7*86400000)execFile(process.execPath,['--use-env-proxy',path('admin/links.mjs')],{windowsHide:true,timeout:360000},err=>{
    if(err)console.warn('参考链接复查未完成。');
  });
}
review();
setInterval(review,86400000).unref();
