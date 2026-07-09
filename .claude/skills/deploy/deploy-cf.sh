#!/usr/bin/env bash
# FinObra — deploy a Cloudflare Pages (proyecto: finobra · dominio: finobra.shnell.mx).
# NO hardcodea secretos: el token se toma de CLOUDFLARE_API_TOKEN (env) o de Infisical.
#
# Uso:
#   export CLOUDFLARE_API_TOKEN=<token>            && bash deploy-cf.sh
#   export INFISICAL_CLIENT_ID=.. INFISICAL_CLIENT_SECRET=..  && bash deploy-cf.sh   # jala token de Infisical (path /)
set -euo pipefail

ACCOUNT_ID="1f1f32da6e12d11e8a71f58a9faa4718"   # cuenta Vilarkptl (identificador, no secreto)
PROJECT="finobra"
PROD_BRANCH="main"

# Raíz del repo (este script vive en .claude/skills/deploy/)
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SKILL_DIR/../../.." && pwd)"
APP_DIR="$REPO_ROOT/finobra"

# --- Token de Cloudflare ---
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -n "${INFISICAL_CLIENT_ID:-}" ] && [ -n "${INFISICAL_CLIENT_SECRET:-}" ]; then
  IDOMAIN="${INFISICAL_DOMAIN:-https://sha.vilarkptl.com}"
  IWS="${INFISICAL_WORKSPACE_ID:-a9fa59c9-26a9-4417-a035-ac8d857c7e50}"
  echo ">> Jalando CLOUDFLARE_API_TOKEN de Infisical…"
  ITOK=$(curl -s -m15 -X POST "$IDOMAIN/api/v1/auth/universal-auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"clientId\":\"$INFISICAL_CLIENT_ID\",\"clientSecret\":\"$INFISICAL_CLIENT_SECRET\"}" \
    | python3 -c "import sys,json;print(json.load(sys.stdin)['accessToken'])")
  CLOUDFLARE_API_TOKEN=$(curl -s -m15 \
    "$IDOMAIN/api/v3/secrets/raw/CLOUDFLARE_API_TOKEN?workspaceId=$IWS&environment=prod&secretPath=/" \
    -H "Authorization: Bearer $ITOK" \
    | python3 -c "import sys,json;print(json.load(sys.stdin)['secret']['secretValue'])")
  export CLOUDFLARE_API_TOKEN
fi
: "${CLOUDFLARE_API_TOKEN:?Falta CLOUDFLARE_API_TOKEN (expórtalo, o pasa INFISICAL_CLIENT_ID/SECRET para jalarlo del path / de Infisical)}"
export CLOUDFLARE_ACCOUNT_ID="$ACCOUNT_ID"

cd "$APP_DIR"
[ -d node_modules ] || { echo ">> npm install"; npm install; }

echo ">> Build (base=/)…"
npx vite build --base=/

echo ">> Deploy a Cloudflare Pages: proyecto=${PROJECT} rama=${PROD_BRANCH} ..."
npx --yes wrangler@latest pages deploy dist \
  --project-name="$PROJECT" --branch="$PROD_BRANCH" --commit-dirty=true

echo ">> Verificando en vivo…"
for p in "" "propuesta1.6" "estudio" "preview" "landing"; do
  code=$(curl -s -o /dev/null -m20 -L -w "%{http_code}" "https://finobra.shnell.mx/$p")
  echo "   /$p -> HTTP $code"
done
echo "✅ Deploy terminado. Revisa https://finobra.shnell.mx/"
