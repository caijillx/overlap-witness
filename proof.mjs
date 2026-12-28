import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {spawn, execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {examples, solve} from './witness.mjs';

const source = fileURLToPath(new URL('.', import.meta.url));
const home = mkdtempSync(join(tmpdir(), 'overlap-'));
const env = {HOME:home, USERPROFILE:home, PATH:process.env.PATH, SystemRoot:process.env.SystemRoot};
const bin = (pkg, name) => join(source,'node_modules','@knolo',pkg,'bin',name+'.mjs');
const run = (pkg, name, ...args) => execFileSync(process.execPath, [bin(pkg,name),...args], {cwd:home,env,encoding:'utf8',timeout:30000});
const cli = (...args) => run('cli','knolo',...args);
const box = (...args) => run('box','knolo-box',...args);
const json = f => JSON.parse(readFileSync(f,'utf8'));
const write = (f,x) => writeFileSync(f,JSON.stringify(x,null,2)+'\n');
const rebuild = process.argv[2] === '--build';
const out = rebuild ? resolve(process.argv[3] || 'fresh-proof') : join(home,'evidence');
const image = join(out,'skills.v5'), policy = join(out,'policy.json');
const config = join(home,'mount.json');
const file = (id, kind) => join(out,id+'.'+kind+'.json');
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');

async function query(pin) {
  const child = spawn(process.execPath,[bin('mcp','knolo-mcp'),'--config',config],
    {cwd:home,env,stdio:['pipe','pipe','inherit']});
  const lines = createInterface({input:child.stdout})[Symbol.asyncIterator]();
  const timeout = setTimeout(()=>child.kill(),30000);
  let counter=0;
  async function rpc(method,params,notify=false){
    const id = notify ? undefined : ++counter;
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');
    if (notify) return;
    while (true) {
      const {value,done} = await lines.next();
      if (done) throw Error('MCP stream closed');
      const res = JSON.parse(value);
      if (res.id !== id) continue;
      assert.ok(!res.error && !res.result.isError, value);
      return res.result;
    }
  }
  try {
    await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'overlap-witness',version:'1.0.0'}});
    await rpc('notifications/initialized',{},true);
    for (const [expected,input] of Object.entries(examples)) {
      const {status} = solve(input);
      assert.equal(status,expected);
      const result = await rpc('tools/call',{name:'knolo_search',arguments:{query:'"'+status+' overlap"'}});
      const data = result.structuredContent;
      assert.equal(data.receipts.length,1);
      assert.equal(data.hits.length,1);
      const hit = data.hits[0];
      assert.equal(hit.stateRoot,pin.stateRoot);
      assert.ok(hit.excerpt.includes(status+'/SKILL.md'));
      const text = readFileSync(join(source,'rules',status,'SKILL.md'),'utf8');
      assert.ok(hit.excerpt.endsWith(text.trimEnd()));
      console.log(status,'MCP hit matches full rule');
      const receipt = join(home,status+'.receipt.json');
      cli('receipt','export',data.receipts[0].receiptId,'--config',config,'--redact','--out',receipt);
      cli('receipt','verify',receipt,'--pack',image);
      if (rebuild) cpSync(receipt,file(status,'receipt'));
      // A different rule's receipt can be valid yet irrelevant to this case.
      const stored = json(file(status,'receipt')).receipt;
      assert.deepEqual(stored.queryResult.hits,[{objectId:hit.objectId,kind:'chunk'}]);
      assert.equal(stored.queryResult.planRoot,hit.planRoot);
    }
  } finally {clearTimeout(timeout); child.stdin.end(); child.kill();}
}

try {
  // The portable distribution stores the V5 bytes as integers and the receipts
  // as JSON. Expand only the fixed file list, in a disposable directory.
  if (!rebuild) {
    const data = json(join(source,'proof','portable.json'));
    mkdirSync(out);
    writeFileSync(image,Buffer.from(data['skills.v5']));
    for (const name of ['pin.json','policy.json']) write(join(out,name),data[name]);
    for (const id of Object.keys(examples)) {
      for (const kind of ['receipt','verify','cite']) write(file(id,kind),data[id+'.'+kind+'.json']);
    }
  }
  if (rebuild) {
    mkdirSync(out);
    const cfg = join(home,'box.json');
    mkdirSync(join(home,'managed'));
    for (const k of Object.keys(examples)) {
      cpSync(join(source,'rules',k,'SKILL.md'),join(home,'skills',k,'SKILL.md'));
    }
    box('init','--config',cfg,'--skills',join(home,'skills'),'--managed-skills',join(home,'managed'),'--agent','publisher');
    box('build','--config',cfg);
    const built = join(home,'.knolo','box');
    box('export','--config',cfg,'--out',join(home,'public'),'--license','Apache-2.0');
    cpSync(join(home,'public','skills.v5'),image);
    cpSync(join(built,'policy.json'),policy);
    const {sha256,stateRoot} = json(join(built,'pins.json')).scopes.skills;
    write(join(out,'pin.json'),{sha256,stateRoot});
  }
  const pin = json(join(out,'pin.json'));
  assert.equal(digest(image),pin.sha256);
  assert.ok(cli('verify',image).includes(pin.stateRoot));
  mkdirSync(join(home,'audit'));
  cli('mount','add','sha256:'+pin.sha256,'--path',image,'--policy',policy,'--config',config,
    '--id','skills','--agent','receiver','--audit-dir',join(home,'audit'));
  await query(pin);
  for (const id of Object.keys(examples)) {
    const receipt = file(id,'receipt');
    for (const op of ['verify','cite']) {
      const raw = cli('receipt',op,receipt,'--pack',image);
      if (rebuild) writeFileSync(file(id,op),raw);
      assert.deepEqual(JSON.parse(raw),json(file(id,op)));
      console.log(id,op,'OK');
    }
  }
} finally {rmSync(home,{recursive:true,force:true});}
