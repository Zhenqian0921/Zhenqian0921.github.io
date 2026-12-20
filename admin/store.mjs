import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync } from 'node:fs';
export const states=['待研究','实验中','撰写中','待审核','已完成','暂缓'];
import {today} from '../edge/classify.mjs';
export {today,classify,referrer} from '../edge/classify.mjs';
export function openStore(file){
  const db=new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS topics(
      id INTEGER PRIMARY KEY,title TEXT,category TEXT,due TEXT,state TEXT,note TEXT,version INTEGER DEFAULT 1);
    CREATE TABLE IF NOT EXISTS stats(
      day TEXT, path TEXT,kind TEXT,source TEXT,ref TEXT,action TEXT,n INTEGER,
      PRIMARY KEY(day,path,kind,source,ref,action));
    CREATE TABLE IF NOT EXISTS drafts(
      id INTEGER PRIMARY KEY,slug TEXT UNIQUE,title TEXT,summary TEXT,body TEXT,tags TEXT,
      version INTEGER DEFAULT 1,status TEXT DEFAULT '草稿',updated TEXT);
    CREATE TABLE IF NOT EXISTS settings(name TEXT PRIMARY KEY);`);
  const insert=db.prepare('INSERT INTO topics(title,category,due,state,note) VALUES(?,?,?,?,?)');
  if(!db.prepare("SELECT 1 FROM settings WHERE name='calendar'").get()){
    const path=new URL('../docs/editorial-plan-2026-12.md',import.meta.url);
    const plan=existsSync(path)?readFileSync(path,'utf8'):'';
    db.exec('BEGIN');
    for(const row of plan.split(/\r?\n/).filter(line=>/^\| \d\d\/\d\d /.test(line))){
      const [,when,category,title,note]=row.split('|').map(x=>x.trim());
      insert.run(title,category,(when.startsWith('12')?'2026-':'2027-')+when.replace('/','-'),'待研究',note);
    }
    db.exec("INSERT INTO settings VALUES('calendar'); COMMIT");
  }
  const add=db.prepare(`INSERT INTO stats VALUES(?,?,?,?,?,?,1)
    ON CONFLICT(day,path,kind,source,ref,action) DO UPDATE SET n=n+1`);
  const trim=db.prepare('DELETE FROM stats WHERE day<?');
  let last='';
  return {
    db,
    record(path,kind,source,ref,action){
      const day=today();
      if(last!==day){trim.run(today(-364));last=day;}
      add.run(day,path,kind,source,ref,action);
    },
    save(form){
      const [title,category,due,state,note]=['title','category','due','state','note'].map(k=>(form.get(k)||'').trim());
      if(!title||title.length>150||!category||category.length>32||note.length>3000||
        !states.includes(state)|| (due && (!/^20\d\d-\d\d-\d\d$/.test(due)||
        !Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due))) return 400;
      if(!form.get('id')) insert.run(title,category,due,state,note);
      else {
        const result=db.prepare('UPDATE topics SET title=?,category=?,due=?,state=?,note=?,version=version+1 WHERE id=? AND version=?')
          .run(title,category,due,state,note,form.get('id'),form.get('version'));
        if(!result.changes) return 409;
      }
      return 200;
    },
    snapshot(days){
      const rows=db.prepare('SELECT * FROM stats WHERE day BETWEEN ? AND ? ORDER BY day').all(today(1-days),today());
      const topics=db.prepare("SELECT * FROM topics ORDER BY due='',due,id").all();
      return {rows,topics,days,today:today()};
    }
  };
}
