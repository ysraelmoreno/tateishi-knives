#!/usr/bin/env bash
# Smoke da T24 contra `npm run preview` (BASE_URL, padrão http://localhost:8787).
set -euo pipefail
BASE="${BASE_URL:-http://localhost:8787}"
fail() { echo "✗ $*"; exit 1; }

robots=$(curl -fsS "$BASE/robots.txt")
grep -q "Disallow: /admin" <<<"$robots" || fail "robots sem Disallow: /admin"
grep -q "Disallow: /api/" <<<"$robots" || fail "robots sem Disallow: /api/"
grep -q "Sitemap: https://tateishiknives.com/sitemap.xml" <<<"$robots" || fail "robots sem Sitemap"

sitemap=$(curl -fsS "$BASE/sitemap.xml")
locs=$(grep -o '<loc>[^<]*</loc>' <<<"$sitemap" | sed 's/<[^>]*>//g')
[ -n "$locs" ] || fail "sitemap vazio"
grep -v '^https://tateishiknives.com/' <<<"$locs" && fail "sitemap com URL fora do domínio"
grep -q '^https://tateishiknives.com/privacidade$' <<<"$locs" || fail "sitemap sem /privacidade"
# Faca não publicada não entra (seed: publicado = 0).
for id in $(npx wrangler d1 execute rt-db --local --json --command "select id from knives where publicado = 0" 2>/dev/null | grep -o '"id": *"[^"]*"' | sed 's/.*"\([^"]*\)"$/\1/'); do
  grep -q "/faca/$id\$" <<<"$locs" && fail "sitemap com faca não publicada: $id"
done

home=$(curl -fsS "$BASE/")
grep -q 'data-section="hero"' <<<"$home" || fail "home sem hero"
[ "$(grep -o '<h1[ >]' <<<"$home" | wc -l | tr -d ' ')" = 1 ] || fail "home sem exatamente 1 <h1>"
grep -q '"@type":"Organization"' <<<"$home" || fail "home sem Organization"
grep -q '/api/interesse/geral?origem=flutuante' <<<"$home" || fail "flutuante fora da rota de interesse"
grep -q 'rel="canonical" href="https://tateishiknives.com' <<<"$home" || fail "home sem canonical"

[ "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/privacidade")" = 200 ] || fail "/privacidade não é 200"
echo "✓ t24 ok"
