#!/usr/bin/env bash
# Smoke da T08 (auth do painel) contra um preview já rodando.
#   npx opennextjs-cloudflare build && npx opennextjs-cloudflare preview --port 8788
#   bash scripts/smoke/t08.sh
# A senha de dev vem da linha "# ... ADMIN_DEV_PASSWORD=..." do .dev.vars (local, fora do git).
set -euo pipefail
BASE="${BASE_URL:-http://localhost:8788}"
PW="${ADMIN_DEV_PASSWORD:-$(sed -n 's/.*ADMIN_DEV_PASSWORD=//p' .dev.vars 2>/dev/null | head -1)}"
TMP="$(mktemp -d)"
trap 'rm -r "$TMP"' EXIT
fail() { echo "FALHOU: $*" >&2; exit 1; }
ok() { echo "ok - $*"; }

# 1. /admin sem cookie → 307 para /admin/login
read -r code loc < <(curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' "$BASE/admin")
[ "$code" = 307 ] && [[ "$loc" == */admin/login ]] || fail "/admin sem cookie: $code $loc"
ok "/admin sem cookie → 307 $loc"

# 2. Página de login
curl -fsS "$BASE/admin/login" -o "$TMP/login.html" || fail "/admin/login não respondeu 200"
grep -q 'name="senha"' "$TMP/login.html" || fail "/admin/login sem campo de senha"
ok "/admin/login 200"

# Envia o formulário como um navegador sem JS: os campos ocultos da Server Action + a senha.
post_login() {
  local senha="$1" args=()
  while IFS= read -r name; do
    value="$(grep -o "name=\"$name\" value=\"[^\"]*\"" "$TMP/login.html" | head -1 |
      sed 's/.*value="//;s/"$//;s/&quot;/"/g;s/&#x27;/'"'"'/g;s/&lt;/</g;s/&gt;/>/g;s/&amp;/\&/g')"
    args+=(--form-string "$name=$value")
  done < <(grep -o 'type="hidden" name="[^"]*"' "$TMP/login.html" | sed 's/.*name="//;s/"$//')
  curl -s -o "$TMP/resp.html" -D "$TMP/headers" -w '%{http_code}' \
    -H "Origin: $BASE" "${args[@]}" --form-string "senha=$senha" "$BASE/admin/login"
}

# 3. Senha errada: fica na página com a mensagem, sem cookie
code="$(post_login "senha-errada-$$")"
grep -qi '^set-cookie: rt_session=' "$TMP/headers" && fail "senha errada gerou cookie"
grep -q 'Senha incorreta' "$TMP/resp.html" || fail "senha errada sem mensagem (HTTP $code)"
ok "senha errada recusada"

# 4. Senha certa: cookie HttpOnly/Secure/SameSite=Lax e redirect para /admin
[ -n "$PW" ] || fail "sem ADMIN_DEV_PASSWORD no .dev.vars"
code="$(post_login "$PW")"
cookie_line="$(grep -i '^set-cookie: rt_session=' "$TMP/headers" || true)"
[ -n "$cookie_line" ] || fail "login certo sem cookie (HTTP $code)"
for attr in HttpOnly Secure 'SameSite=lax' 'Max-Age=604800' 'Path=/'; do
  grep -qi "$attr" <<<"$cookie_line" || fail "cookie sem $attr: $cookie_line"
done
grep -qi '^location: /admin' "$TMP/headers" || grep -qi '^x-action-redirect: /admin' "$TMP/headers" ||
  fail "login certo não redirecionou para /admin (HTTP $code)"
session="$(sed -n 's/^[Ss]et-[Cc]ookie: rt_session=\([^;]*\).*/\1/p' "$TMP/headers" | tr -d '\r' | head -1)"
ok "login certo → cookie rt_session"

# 5. Com o cookie, /admin abre; cookie adulterado volta para o login
curl -fsS -H "Cookie: rt_session=$session" "$BASE/admin" | grep -q '<h1>Painel</h1>' ||
  fail "/admin com cookie não abriu"
ok "/admin com cookie 200"
bad="${session%?}A"; [ "$bad" = "$session" ] && bad="${session%?}B"
code="$(curl -s -o /dev/null -w '%{http_code}' -H "Cookie: rt_session=$bad" "$BASE/admin")"
[ "$code" = 307 ] || fail "cookie adulterado: HTTP $code"
ok "cookie adulterado → 307"

echo "t08: tudo certo"
