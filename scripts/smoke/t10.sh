#!/usr/bin/env bash
# Smoke da T10 (upload no R2 + /img) contra um preview já rodando.
#   npx opennextjs-cloudflare build && npx opennextjs-cloudflare preview --port 8788
#   bash scripts/smoke/t10.sh
# A sessão é assinada aqui com o SESSION_SECRET do .dev.vars (mesmo formato de src/lib/auth/session.ts),
# para não gastar o limite de tentativas de login.
set -euo pipefail
BASE="${BASE_URL:-http://localhost:8788}"
UP="$BASE/api/admin/upload"
TMP="$(mktemp -d)"
trap 'rm -r "$TMP"' EXIT
fail() { echo "FALHOU: $*" >&2; exit 1; }
ok() { echo "ok - $*"; }

SECRET="$(sed -n 's/^SESSION_SECRET=//p' .dev.vars | head -1)"
[ -n "$SECRET" ] || fail "sem SESSION_SECRET no .dev.vars"
SESSION="$(SECRET="$SECRET" node -e '
  const { createHmac } = require("node:crypto");
  const exp = Math.floor(Date.now() / 1000) + 600;
  const sig = createHmac("sha256", process.env.SECRET).update(`rt-admin.${exp}`).digest("base64url");
  console.log(`${exp}.${sig}`);')"
COOKIE="Cookie: rt_session=$SESSION"

# Arquivos de teste: o servidor confere só os bytes mágicos.
webp() { { printf 'RIFF\x24\x00\x00\x00WEBPVP8 '; head -c "$2" /dev/zero; } > "$TMP/$1"; }
webp a480.webp 100
webp a960.webp 200
webp a1600.webp 300
printf '\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR' > "$TMP/png.webp"
webp big.webp $((2 * 1024 * 1024))

post() { # post <saída> [args do curl…] → código HTTP
  local out="$1"; shift
  curl -s -o "$TMP/$out" -w '%{http_code}' -X POST "$@" "$UP"
}
form_ok=(-F "w480=@$TMP/a480.webp;type=image/webp" -F "w960=@$TMP/a960.webp;type=image/webp"
  -F "w1600=@$TMP/a1600.webp;type=image/webp" -F width=1600 -F height=1067 --form-string "alt=Gyuto teste")

c="$(post r1 -H "Origin: $BASE" "${form_ok[@]}")"; [ "$c" = 401 ] || fail "sem sessão: $c"; ok "sem sessão → 401"
c="$(post r2 -H "$COOKIE" -H "Origin: https://evil.example" "${form_ok[@]}")"; [ "$c" = 403 ] || fail "origem de fora: $c"
c="$(post r3 -H "$COOKIE" "${form_ok[@]}")"; [ "$c" = 403 ] || fail "sem Origin: $c"; ok "Origin diferente ou ausente → 403"
c="$(post r4 -H "$COOKIE" -H "Origin: $BASE" -F "w480=@$TMP/png.webp;type=image/webp" -F width=480 -F height=320)"
[ "$c" = 415 ] || fail "PNG renomeado: $c"; ok "PNG renomeado para .webp → 415"
c="$(post r5 -H "$COOKIE" -H "Origin: $BASE" -F "w480=@$TMP/big.webp;type=image/webp" -F width=480 -F height=320)"
[ "$c" = 413 ] || fail "2 MB: $c"; ok "2 MB → 413"

before="$(npx wrangler d1 execute rt-db --local --command "select count(*) n from images" --json | node -pe 'JSON.parse(require("fs").readFileSync(0))[0].results[0].n')"
c="$(post r6 -H "$COOKIE" -H "Origin: $BASE" "${form_ok[@]}")"
[ "$c" = 201 ] || fail "upload válido: $c $(cat "$TMP/r6")"
id="$(node -pe 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));
  if (r.sizes.join()!=="480,960,1600"||r.width!==1600||r.height!==1067||r.src!==`/img/fotos/${r.id}/1600.webp`) throw new Error(JSON.stringify(r)); r.id' "$TMP/r6")"
after="$(npx wrangler d1 execute rt-db --local --command "select count(*) n from images" --json | node -pe 'JSON.parse(require("fs").readFileSync(0))[0].results[0].n')"
[ "$after" = $((before + 1)) ] || fail "linhas em images: $before → $after"
ok "upload válido → 201, 1 linha em images ($id)"

for w in 480 960 1600; do
  url="$BASE/img/fotos/$id/$w.webp"
  curl -s -D "$TMP/h$w" -o "$TMP/g$w" "$url"
  grep -q ' 200' "$TMP/h$w" || fail "GET $w: $(head -1 "$TMP/h$w")"
  grep -qi '^cache-control: public, max-age=31536000, immutable' "$TMP/h$w" || fail "GET $w sem immutable"
  cmp -s "$TMP/g$w" "$TMP/a$w.webp" || fail "GET $w devolveu outro conteúdo"
done
ok "3 objetos no R2, GET com Cache-Control immutable"

etag="$(sed -n 's/^[Ee][Tt]ag: //p' "$TMP/h960" | tr -d '\r')"
c="$(curl -s -o /dev/null -w '%{http_code}' -H "If-None-Match: $etag" "$BASE/img/fotos/$id/960.webp")"
[ "$c" = 304 ] || fail "If-None-Match: $c"; ok "ETag → 304"
for bad in "fotos/$id/961.webp" "fotos/$id/960.webp.bak" "fotos/$id/%2e%2e%2f%2e%2e%2fsecrets" "outra/$id/960.webp" "fotos/00000000-0000-0000-0000-000000000000/960.webp"; do
  c="$(curl -s -o /dev/null -w '%{http_code}' --path-as-is "$BASE/img/$bad")"
  [ "$c" = 404 ] || fail "GET /img/$bad: $c"
done
ok "chaves inválidas ou inexistentes → 404"

echo "t10: tudo certo"
