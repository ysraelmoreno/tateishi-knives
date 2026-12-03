# Funções comuns dos checks do loop. Uso: source checks/lib.sh
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
fail() { echo "CHECK FALHOU: $*" >&2; exit 1; }
need() { for f in "$@"; do [ -e "$f" ] || fail "falta $f"; done; }
# has <arquivo|pasta> <regex ERE>: o texto aparece
has() { grep -rqE -- "$2" "$1" || fail "$1 não contém /$2/"; }
# lacks <arquivo|pasta> <regex ERE>: o texto não aparece
lacks() { if grep -rqE -- "$2" "$1"; then fail "$1 contém /$2/"; fi; }
# Toda Server Action exportada chama requireAdmin() antes de tudo.
guarded() {
  python3 - "$1" <<'PY'
import re, sys
src = open(sys.argv[1]).read()
fns = list(re.finditer(r"export\s+async\s+function\s+(\w+)", src))
assert fns, f"{sys.argv[1]}: nenhuma action exportada"
for i, m in enumerate(fns):
    body = src[m.end(): fns[i + 1].start() if i + 1 < len(fns) else len(src)]
    assert "requireAdmin(" in body, f"{sys.argv[1]}: {m.group(1)} sem requireAdmin()"
PY
}
migrate() { npx wrangler d1 migrations apply rt-db --local --persist-to .wrangler/test >/dev/null && npx wrangler d1 execute rt-db --local --persist-to .wrangler/test --file src/test/seed.sql >/dev/null; }
vt() { npx vitest run --config checks/vitest.config.ts "$@"; }
