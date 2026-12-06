#!/usr/bin/env bash
# Publica o texto dos cases: private/cases.json → CASES_CONTENT na Vercel → redeploy do site no ar.
# Não publica código novo: refaz o deploy que já está em produção, só com o conteúdo atualizado.
set -euo pipefail
cd "$(dirname "$0")/.."

FILE="private/cases.json"
SITE="www.vitorlv.com"

[ -f "$FILE" ] || { echo "✗ $FILE não encontrado"; exit 1; }

# Valida e compacta o JSON (um erro de vírgula aqui quebraria os cases no ar)
CONTENT=$(node -e 'process.stdout.write(JSON.stringify(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))))' "$FILE") \
  || { echo "✗ $FILE não é um JSON válido — nada foi publicado"; exit 1; }

echo "→ Atualizando CASES_CONTENT na Vercel..."
printf '%s' "$CONTENT" | npx vercel env update CASES_CONTENT --environment production --yes >/dev/null

echo "→ Buscando o deploy atual de $SITE..."
# Guarda a saída inteira antes de procurar a URL (cortar o pipe no meio derruba o script)
INSPECT=$(npx vercel inspect "$SITE" 2>&1)
CURRENT=$(printf '%s\n' "$INSPECT" | awk '$1 == "url" { print $2 }' | head -1)
[ -n "$CURRENT" ] || { echo "✗ Não achei o deploy de $SITE"; exit 1; }

echo "→ Refazendo o deploy com o conteúdo novo..."
npx vercel redeploy "$CURRENT" >/dev/null

echo "✓ Cases atualizados em https://$SITE"
