#!/usr/bin/env bash
# Smoke da T07 (portfólio + o cuteleiro) contra um preview já rodando.
#   BASE_URL=http://localhost:8791 bash scripts/smoke/t07.sh
set -euo pipefail
BASE="${BASE_URL:-http://localhost:8787}"
TMP="$(mktemp -d)"
trap 'rm -r "$TMP"' EXIT
fail() { echo "FALHOU: $*" >&2; exit 1; }
ok() { echo "ok - $*"; }
h1s() { grep -o '<h1[ >]' "$1" | wc -l | tr -d ' '; }

code="$(curl -s -o "$TMP/pf.html" -w '%{http_code}' "$BASE/portfolio")"
[ "$code" = 200 ] || fail "/portfolio → $code"
grep -q 'href="/faca/gyuto-ishi-210"' "$TMP/pf.html" || fail "/portfolio sem link da vendida /faca/gyuto-ishi-210"
grep -q 'href="/faca/gyuto-kiri-210"' "$TMP/pf.html" && fail "/portfolio mostra faca à venda sem portfolio"
[ "$(h1s "$TMP/pf.html")" = 1 ] || fail "/portfolio com $(h1s "$TMP/pf.html") <h1>"
ok "/portfolio 200, vendidas com link para /faca, 1 h1"

code="$(curl -s -o "$TMP/cut.html" -w '%{http_code}' "$BASE/cuteleiro")"
[ "$code" = 200 ] || fail "/cuteleiro → $code"
grep -q 'Rafael Tateishi' "$TMP/cut.html" || fail "/cuteleiro sem o nome"
grep -q '"@type":"AboutPage"' "$TMP/cut.html" || fail "/cuteleiro sem AboutPage"
grep -q '"@type":"Person"' "$TMP/cut.html" || fail "/cuteleiro sem Person"
[ "$(h1s "$TMP/cut.html")" = 1 ] || fail "/cuteleiro com $(h1s "$TMP/cut.html") <h1>"
ok "/cuteleiro 200, AboutPage + Person, 1 h1"
