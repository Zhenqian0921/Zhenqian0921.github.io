import {readFile} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import {rpc} from '../edge/mcp.mjs';
import {openStore} from './store.mjs';
import {fileURLToPath} from 'node:url';
import {mkdirSync} from 'node:fs';
const data=new URL('../.admin-data/',import.meta.url);
mkdirSync(data,{recursive:true});
const store=openStore(fileURLToPath(new URL('blog.sqlite',data)));
const load=p=>readFile(new URL('../dist'+p,import.meta.url),'utf8');
for await(const line of createInterface({input:process.stdin})){
  try{
    const response=await rpc(JSON.parse(line),load,(name,status)=>store.record(name,'MCP','stdio',status,'工具调用'));
    if(response) console.log(JSON.stringify(response));
  }catch{console.log(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}));}
}
store.db.close();
