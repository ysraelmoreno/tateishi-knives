#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
P='src/app/admin/(painel)'
need "$P/layout.tsx" "$P/page.tsx" "$P/actions/settings.ts" src/components/admin/Toast.tsx src/lib/admin/dashboard.ts
ls src/components/admin/Shell*.tsx >/dev/null 2>&1 || fail "falta src/components/admin/Shell*.tsx"
lacks "$P/page.tsx" 'provisório'
has "$P/layout.tsx" 'await requireAdmin\(\)'
for item in 'Início' 'Catálogo' 'Orçamentos' 'Página'; do has src/components/admin "$item"; done
for href in '"/admin"' '"/admin/catalogo"' '"/admin/orcamentos"' '"/admin/pagina"'; do has src/components/admin "$href"; done
has "$P/actions/settings.ts" '"use server"'
guarded "$P/actions/settings.ts"
has "$P/actions/settings.ts" 'saveWhatsapp'
has "$P/page.tsx" 'getDashboard'
lacks "$P" 'confirm\('
migrate
vt checks/t13.test.ts
echo "t13: ok"
