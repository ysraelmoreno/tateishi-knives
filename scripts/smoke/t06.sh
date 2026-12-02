#!/usr/bin/env bash
# Smoke da T06 (catálogo + página da faca) contra um preview já rodando.
#   npx opennextjs-cloudflare build && npx opennextjs-cloudflare preview --port 8791
#   BASE_URL=http://localhost:8791 bash scripts/smoke/t06.sh
set -euo pipefail
BASE="${BASE_URL:-http://localhost:8787}"
TMP="$(mktemp -d)"
trap 'rm -r "$TMP"' EXIT
fail() { echo "FALHOU: $*" >&2; exit 1; }
ok() { echo "ok - $*"; }
h1s() { grep -o '<h1[ >]' "$1" | wc -l | tr -d ' '; }

code="$(curl -s -o "$TMP/cat.html" -w '%{http_code}' "$BASE/catalogo")"
[ "$code" = 200 ] || fail "/catalogo → $code"
grep -q 'Gyuto Kiri 210mm' "$TMP/cat.html" || fail "/catalogo sem facas à venda"
grep -q 'Gyuto Ishi' "$TMP/cat.html" && fail "/catalogo mostra vendida (Gyuto Ishi)"
[ "$(h1s "$TMP/cat.html")" = 1 ] || fail "/catalogo com $(h1s "$TMP/cat.html") <h1>"
grep -q 'href="/catalogo/gyuto"' "$TMP/cat.html" || fail "/catalogo sem chip-link /catalogo/gyuto"
grep -q 'rel="canonical" href="https://tateishiknives.com/catalogo"' "$TMP/cat.html" || fail "/catalogo sem canonical"
ok "/catalogo 200, sem vendidas, 1 h1, chips como link, canonical"

code="$(curl -s -o "$TMP/faca.html" -w '%{http_code}' "$BASE/faca/gyuto-kiri-210")"
[ "$code" = 200 ] || fail "/faca/gyuto-kiri-210 → $code"
grep -q 'href="/api/interesse/gyuto-kiri-210?origem=faca"' "$TMP/faca.html" || fail "faca sem link de interesse"
grep -q '"@type":"Product"' "$TMP/faca.html" || fail "faca com preço sem JSON-LD Product"
grep -q '"@type":"BreadcrumbList"' "$TMP/faca.html" || fail "faca sem BreadcrumbList"
[ "$(h1s "$TMP/faca.html")" = 1 ] || fail "faca com $(h1s "$TMP/faca.html") <h1>"
ok "/faca/gyuto-kiri-210 200, interesse, Product, breadcrumbs, 1 h1"

code="$(curl -s -o "$TMP/sold.html" -w '%{http_code}' "$BASE/faca/gyuto-ishi-210")"
[ "$code" = 200 ] || fail "/faca/gyuto-ishi-210 (vendida) → $code"
grep -q 'Encomende uma parecida' "$TMP/sold.html" || fail "vendida sem 'Encomende uma parecida'"
ok "vendida publicada 200 com 'Encomende uma parecida'"

code="$(curl -s -o /dev/null -w '%{http_code}' "$BASE/faca/x")"
[ "$code" = 404 ] || fail "/faca/x → $code (esperado 404)"
ok "/faca/x 404"
