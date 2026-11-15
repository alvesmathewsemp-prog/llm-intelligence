#!/usr/bin/env node
import {decide} from '../core/router.mjs';
import {loadConfig} from '../core/config.mjs';
const args=process.argv.slice(2);
function flag(name,fallback) {const i=args.indexOf('--'+name);return i===-1?fallback:args[i+1];}
if(args.includes('--help') || !flag('task')) {
  console.log('Uso: node scripts/decide.mjs --task "..." [--environment development|vps] [--agent developer|sofia|hermes_sales|generic]');
  process.exit(flag('task')?0:1);
}
try {
  const {registry,policy,runtime}=loadConfig();
  console.log(JSON.stringify(decide({task:flag('task'),environment:flag('environment','development'),agent:flag('agent','generic')},registry,policy,runtime),null,2));
}catch(err) {console.error(err.message);process.exitCode=1;}
