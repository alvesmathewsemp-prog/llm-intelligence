/** LIR: deterministic, auditable recommendation engine. No provider calls or secrets. */
const TIER = {economy: 1, balanced: 2, frontier: 3};
const EFFORT_LEVELS = ["none", "low", "medium", "high", "xhigh", "max"];
const DOMAIN_SIGNALS = [
  ["sales", /prospec[çc][ãa]o|leads?|crm|pipeline|venda|comercial|negociar com clientes|cobran[çc]a comercial|follow[- ]?up comercial/i],
  ["calendar", /agenda|calend[aá]rio|compromisso|reuni[ãa]o|agendar consulta|evento no calend[aá]rio/i],
  ["security", /seguran[çc]a|vulnerab|pentest|audit|access control|permiss(ões|oes)|authorization|autorizac|secure|exposi[çc][ãa]o/i],
  ["architecture", /arquitetura|architecture|microservi[çc]o|design system|multiagente|multi-agent|refatora[çc][ãa]o estrutural|migrar sistema/i],
  ["code", /c[oó]digo|code|program|next\.?js|typescript|javascript|python|debug|bug|react|backend|frontend|pull request|compilar|build|teste unit[aá]rio/i],
  ["automation", /n8n|workflow|webhook|automa[çc][ãa]o|evolution|integra[çc][ãa]o|api|postgresql|mongo(db)?|fila de mensagens/i],
  ["extraction", /extrai(r|a)|classifica(r|ção)|json|csv|normaliz|parse|transforme os dados/i],
  ["communication", /email|e-mail|mensagem|whatsapp|responder|resposta|texto|redigir|copy|legenda|cliente/i],
  ["analysis", /an[aá]lis(e|ar)|estudo|pesquisa|comparar|indicador|performance|benchmark|relat[oó]rio/i]
];
const HIGH_SIGNALS = /complex|cr[ií]tic|grande escala|alta disponibilidade|produ[çc][ãa]o|do zero|multiagente|multi-agent|migra[çc][ãa]o|vulnerab|refatora[çc][ãa]o|auditoria/i;
const MEDIUM_SIGNALS = /\b(?:implement|build|create|develop|configure)\b|implementar|implemente|integrar|integre|desenvolv|construir|criar (um|uma) (sistema|api|bot)|automa[çc][ãa]o|banco de dados/i;
// Compound task signals: isolated keyword hits are insufficient to estimate engineering complexity.
const BUILD_INTENT = /\b(?:implement|build|create|develop|configure|crie|criar|construa|construir|desenvolva|desenvolver|implemente|implementar|monte|montar|configure|configurar)\b/i;
const AUTH_SCOPE = /autentica[çc][ãa]o|authentication|authorization|autoriza[çc][ãa]o|oauth|login|sess[aã]o|session|jwt|credenciais|passwords?|senhas?|better[ -]?auth/i;
const APP_SCOPE = /\bcomplete (?:system|app|authentication)|(?:sistema|aplica[çc][ãa]o|plataforma|api)\s+(?:completo|completa|de|com)\b|ponta[ -]a[ -]ponta|end[ -]to[ -]end|full[ -]?stack|\bcomplet[oa]\b/i;
const BACKEND_SCOPE = /postgres(?:ql)?|mongo(?:db)?|mysql|mariadb|sqlite|banco de dados|backend|better[ -]?auth|supabase|\bapi\b/i;
const FRONTEND_SCOPE = /next\.?js|react|vue|angular|svelte|frontend|typescript/i;

function isSystemBuild(task) {
  return BUILD_INTENT.test(task) && APP_SCOPE.test(task) && BACKEND_SCOPE.test(task) && FRONTEND_SCOPE.test(task);
}
function isAuthSystemBuild(task) {
  return BUILD_INTENT.test(task) && AUTH_SCOPE.test(task)
    && (APP_SCOPE.test(task) || (BACKEND_SCOPE.test(task) && FRONTEND_SCOPE.test(task)));
}
function isSecuritySensitiveBuild(task) {
  return BUILD_INTENT.test(task) && AUTH_SCOPE.test(task)
    && (BACKEND_SCOPE.test(task) || APP_SCOPE.test(task));
}
const EXTERNAL_WRITE = /envi(e|ar)|publica(r|ção)|agend(e|ar)|exclu(a|ir)|delet(a|e|ar)|apagar|deploy|pagamento|transfer(ir|[êe]ncia)|modificar (o|a) banco|alterar (dados|registros)|criar evento|emitir cobran[çc]a/i;
const DESTRUCTIVE = /deletar|excluir|drop table|truncate|rm\s+-rf|apag(ar|ue) (tudo|todos|registros)|destruir|remover (banco|dados)|produ[çc][ãa]o|deploy/i;

export function classify(task, extra={}) {
  const text = task.normalize("NFC");
  const domain = DOMAIN_SIGNALS.find(([,rx])=>rx.test(text))?.[0] || "general";
  const levels={low:0,medium:1,high:2};
  const complexityDetected = HIGH_SIGNALS.test(text) || isSystemBuild(text) || isAuthSystemBuild(text) || text.length>1100 ? "high" : MEDIUM_SIGNALS.test(text) || text.length>250 ? "medium" : "low";
  const riskDetected = DESTRUCTIVE.test(text) ? "high" : EXTERNAL_WRITE.test(text) || isSecuritySensitiveBuild(text) ? "medium" : "low";
  if(extra.complexity && !(extra.complexity in levels)) throw new Error("complexity inválida");
  if(extra.risk && !(extra.risk in levels)) throw new Error("risk inválido");
  const complexity = extra.complexity && levels[extra.complexity]>levels[complexityDetected] ? extra.complexity : complexityDetected;
  const risk = extra.risk && levels[extra.risk]>levels[riskDetected] ? extra.risk : riskDetected;
  const externalWrite = EXTERNAL_WRITE.test(text) || extra.external_write===true;
  const requiredCapabilities = new Set(extra.required_capabilities || ["text"]);
  if (/imagem|image|screenshot|print|foto|visual|tela/i.test(text)) requiredCapabilities.add("image");
  if (/usar ferramentas|function call|webhook|n8n|execute|terminal|integr|consultar api|banco de dados|postgres(?:ql)?|mongodb?|mysql/i.test(text) || isAuthSystemBuild(text) || isSystemBuild(text)) requiredCapabilities.add("tools");
  return {domain, complexity, risk, external_write:externalWrite, required_capabilities:[...requiredCapabilities]};
}

function effortFor(complexity, risk, efforts) {
  const requested = risk==="high" ? "high" : complexity==="high" ? "high" : complexity==="medium" ? "medium" : "low";
  // Select nearest *available* effort instead of sending unsupported parameters.
  const targetIndex = EFFORT_LEVELS.indexOf(requested);
  return efforts.slice().sort((a,b)=>Math.abs(EFFORT_LEVELS.indexOf(a)-targetIndex)-Math.abs(EFFORT_LEVELS.indexOf(b)-targetIndex))[0] ?? null;
}

function score(model, parsed, weights) {
  const targetTier = parsed.complexity==="high"? 3 : parsed.complexity==="medium"? 2 : 1;
  const delta = TIER[model.tier]-targetTier;
  // Reliability priors, NOT predicted success probabilities or empirical benchmarks.
  const fit = Math.max(0, 1 - (delta<0?Math.abs(delta)*0.48:delta*0.18));
  const specialization = model.domains.includes(parsed.domain)?1:0.72;
  const quality = fit*0.75 + specialization*0.25;
  const cost = Math.max(0, 1-(model.cost_band-1)/4);
  const latency = Math.max(0, 1-(model.latency_band-1)/4);
  const priority = Math.round((quality*weights.quality+cost*weights.cost+latency*weights.latency)*1000)/1000;
  return {priority, quality_fit:Math.round(quality*100)/100, cost_prior:cost, latency_prior:latency};
}

function executorFor(model, environment) {
  if (environment!=="development") return "litellm";
  return {openai:"codex",anthropic:"claude-code",google:"antigravity"}[model.provider] || "unmapped";
}

export function decide(input, registry, policy, runtime={}) {
  const task = input?.task;
  if(typeof task!=="string" || !task.trim() || task.length>policy.defaults.max_task_chars) {
    throw new Error(`task deve ser texto não vazio, até ${policy.defaults.max_task_chars} caracteres`);
  }
  const environment = input.environment || "development";
  if(!["development","vps"].includes(environment)) throw new Error("environment deve ser development ou vps");
  const agent = input.agent || "generic";
  const profile = policy.agents[agent];
  if(!profile) throw new Error("agent desconhecido: "+agent);
  const parsed = classify(task, input.requirements || {});
  const base = {schema_version:"1.0", policy_version:policy.schema_version, environment, agent, classification:parsed, confidence:null, executed:false};
  if(!profile.domains.includes(parsed.domain)) {
    return {...base,status:"blocked",reason_codes:["AGENT_DOMAIN_NOT_ALLOWED"],recommendation:null,alternatives:[],requires_approval:true};
  }
  const channels = environment==="development"? "development" : "api";
  const candidates = registry.models
    .filter(m=>m.channels.includes(channels) && profile.allowed_providers.includes(m.provider))
    .filter(m=>parsed.required_capabilities.every(cap=>m.capabilities.includes(cap)))
    .filter(m=>!input.allowed_models || input.allowed_models.includes(m.id))
    .map(m=>({...m, evaluation:score(m,parsed,policy.defaults.scoring_weights)}))
    .sort((a,b)=>b.evaluation.priority-a.evaluation.priority || a.id.localeCompare(b.id));
  if(!candidates.length) {
    return {...base,status:"blocked",reason_codes:["NO_COMPATIBLE_MODEL"],recommendation:null,alternatives:[],requires_approval:true};
  }
  const chosen = candidates[0];
  const executor = executorFor(chosen,environment);
  const confirmed = environment==="vps"
    ? (runtime.confirmed_api_models || []).includes(chosen.id)
    : (runtime.confirmed_native_executors || []).includes(executor);
  const requiredApproval = parsed.external_write && policy.defaults.requires_approval_for_external_write || parsed.risk==="high";
  const recommendation = {
    model_id:chosen.id,provider:chosen.provider,api_id:chosen.api_id,
    executor,effort:effortFor(parsed.complexity,parsed.risk,chosen.efforts),
    compatibility:"catalog_verified_not_account_verified",
    ready_to_delegate:confirmed && !requiredApproval,
    score_heuristic:chosen.evaluation.priority,
    rationale:[`DOMAIN_${parsed.domain.toUpperCase()}`,`COMPLEXITY_${parsed.complexity.toUpperCase()}`,`TIER_${chosen.tier.toUpperCase()}`,...(isAuthSystemBuild(task)?["AUTH_SYSTEM_BUILD"]:[])]
  };
  return {...base,status:"recommended",requires_approval:requiredApproval,
    reason_codes:[...recommendation.rationale,...(confirmed?[]:["ACCOUNT_OR_GATEWAY_NOT_VERIFIED"]),...(requiredApproval?["APPROVAL_REQUIRED"]:[])],
    recommendation,alternatives:candidates.slice(1, policy.defaults.max_candidates).map(m=>({model_id:m.id,provider:m.provider,score_heuristic:m.evaluation.priority})),
    verification:["validar resultado com critérios objetivos",...(parsed.domain==="code" || parsed.domain==="architecture" || parsed.domain==="security"?["executar testes e revisar diffs"]:[]),...(isAuthSystemBuild(task)?["testar autenticação, autorização, sessões e proteção de credenciais"]:[])],
    note:"score_heuristic é uma prioridade de roteamento, NÃO uma probabilidade de sucesso nem benchmark medido."
  };
}
