import test from 'node:test';
import assert from 'node:assert/strict';
import {classify, decide} from '../core/router.mjs';
import {loadConfig} from '../core/config.mjs';
const {registry,policy,runtime}=loadConfig();
const route=(data)=>decide(data,registry,policy,runtime);

test('classificador encontra código e tarefa simples',()=>{
  const result=classify('Corrija um bug no React');
  assert.equal(result.domain,'code');assert.equal(result.complexity,'low');
});
test('classificador detecta calendário antes de comunicação',()=>{
  assert.equal(classify('Agende uma reunião amanhã na agenda').domain,'calendar');
});
test('classificador detecta vendas e CRM',()=>{
  assert.equal(classify('Faça prospecção de leads no CRM').domain,'sales');
});
test('deploy em produção exige aprovação',()=>{
  const result=route({task:'Faça deploy em produção do sistema',agent:'developer'});
  assert.equal(result.requires_approval,true);
  assert.equal(result.recommendation.ready_to_delegate,false);
});
test('pedido não pode rebaixar risco detectado',()=>{
  const result=route({task:'Apague todos os registros',requirements:{risk:'low'}});
  assert.equal(result.classification.risk,'high');
});
test('Sofia não realiza prospecção',()=>{
  const result=route({task:'Faça prospecção de leads no CRM',agent:'sofia'});
  assert.equal(result.status,'blocked');
  assert.ok(result.reason_codes.includes('AGENT_DOMAIN_NOT_ALLOWED'));
});
test('Hermes aceita venda mas não agenda pessoal',()=>{
  assert.equal(route({task:'Faça prospecção de leads no CRM',agent:'hermes_sales'}).status,'recommended');
  assert.equal(route({task:'Organize minha agenda pessoal',agent:'hermes_sales'}).status,'blocked');
});
test('recomenda modelo sem fingir conexão com a API',()=>{
  const result=route({task:'Corrija este código React',environment:'vps',agent:'developer'});
  assert.equal(result.status,'recommended');
  assert.equal(result.recommendation.ready_to_delegate,false);
  assert.ok(result.reason_codes.includes('ACCOUNT_OR_GATEWAY_NOT_VERIFIED'));
  assert.equal(result.confidence,null);
});
test('respeita lista de modelos permitidos',()=>{
  const result=route({task:'Explique como está o sistema',allowed_models:['claude-sonnet-5-5']});
  assert.equal(result.recommendation.model_id,'claude-sonnet-5-5');
});
test('sem modelo compatível bloqueia e não inventa alternativa',()=>{
  const result=route({task:'Faça algo',allowed_models:['inexistente']});
  assert.equal(result.status,'blocked');assert.equal(result.recommendation,null);
});
test('valida tamanho da solicitação',()=>{
  assert.throws(()=>route({task:'a'.repeat(12000)}),/10000/);
});
test('nível de esforço precisa existir no modelo recomendado',()=>{
  const result=route({task:'Implemente autenticação e testes de integração em React',agent:'developer'});
  const model=registry.models.find(m=>m.id===result.recommendation.model_id);
  assert.ok(model.efforts.includes(result.recommendation.effort));
});
test('não permite execução automática de envio externo',()=>{
  const result=route({task:'Envie este e-mail para todos os clientes',agent:'generic'});
  assert.equal(result.requires_approval,true);
});
