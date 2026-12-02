#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
C='src/app/admin/(painel)/catalogo'
need "$C/page.tsx" "$C/actions.ts" src/lib/catalog/admin-repo.ts
ls src/components/admin/catalog/*.tsx >/dev/null 2>&1 || fail "falta src/components/admin/catalog/*.tsx"
has "$C/actions.ts" '"use server"'
guarded "$C/actions.ts"
has "$C/actions.ts" 'revalidatePath'
has "$C/actions.ts" 'affectedPaths'
has src/components/admin/catalog 'Quer contar a história dela no portfólio\?'
has src/components/admin/catalog 'Ver no site'
lacks src/components/admin/catalog 'confirm\('
migrate
vt checks/t14.test.ts
echo "t14: ok"
