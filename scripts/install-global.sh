#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_DIR="$ROOT/.agents/skills/llm-intelligence-router"
DESTINATIONS=(
  "$HOME/.claude/skills/llm-intelligence-router"
  "$HOME/.agents/skills/llm-intelligence-router"
  "$HOME/.gemini/config/skills/llm-intelligence-router"
)
for dest in "${DESTINATIONS[@]}"; do
  mkdir -p "$(dirname "$dest")"
  if [[ -e "$dest" ]]; then
    echo "PULADO (já existe; sem sobrescrever): $dest"
  else
    cp -R "$SOURCE_DIR" "$dest"
    echo "INSTALADO: $dest"
  fi
done
cat <<'MSG'

A skill está disponível nos diretórios globais, mas a execução pré-tarefa
não é garantida apenas pela descoberta automática. Mescle manualmente os
snippets de adapters/ nos arquivos globais ou nas regras do seu workspace.
O instalador NÃO altera CLAUDE.md, AGENTS.md, regras ou credenciais existentes.
MSG
