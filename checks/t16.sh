#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
O='src/app/admin/(painel)/orcamentos'
need "$O/page.tsx" src/lib/quotes/admin-repo.ts
ls src/components/admin/quotes/*.tsx >/dev/null 2>&1 || fail "falta src/components/admin/quotes/*.tsx"
has src/components/admin/quotes 'Responder no WhatsApp'
has src/components/admin/quotes 'waLink|wa\.me'
for s in Novo Respondido Fechado Perdido; do has src/components/admin/quotes "$s"; done
lacks src/components/admin/quotes 'dangerouslySetInnerHTML'
lacks "$O" 'dangerouslySetInnerHTML'
F="$(grep -rlE '"use server"' "$O" src/components/admin/quotes || true)"
[ -n "$F" ] || fail "sem Server Actions de orçamento"
for f in $F; do guarded "$f"; done
migrate
vt checks/t16.test.ts
echo "t16: ok"
