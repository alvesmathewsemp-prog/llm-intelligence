import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read=(filename)=>JSON.parse(fs.readFileSync(path.join(root,filename),'utf8'));
export function loadConfig() {
  const registry=read('config/models.json');
  const policy=read('config/policies.json');
  const runtimePath=process.env.LIR_RUNTIME_FILE || path.join(root,'config/runtime.local.json');
  const runtime=fs.existsSync(runtimePath)?JSON.parse(fs.readFileSync(runtimePath,'utf8')):read('config/runtime.example.json');
  return {registry,policy,runtime};
}
export {root};
