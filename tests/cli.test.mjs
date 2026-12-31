import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cli=fileURLToPath(new URL('../scripts/decide.mjs',import.meta.url));
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});

test('CLI returns a JSON decision without running a provider',()=>{
  const result=run('--task','Fix a React bug','--agent','developer');
  assert.equal(result.status,0,result.stderr);
  const decision=JSON.parse(result.stdout);
  assert.equal(decision.status,'recommended');
  assert.equal(decision.executed,false);
  assert.equal(decision.classification.complexity,'low');
});
test('CLI rejects missing tasks',()=>assert.equal(run().status,1));
