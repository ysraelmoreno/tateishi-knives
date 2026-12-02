#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
C='src/app/admin/(painel)/catalogo'
W=src/components/admin/KnifeWizard
need "$C/nova/page.tsx" "$C/[id]/page.tsx" src/lib/catalog/upsert.ts "$W"
ls $W/*.test.tsx >/dev/null 2>&1 || fail "falta teste de componente em $W"
has "$W" 'O essencial'
has "$W" 'Fotos da faca'
has "$W" 'Venda e publicação'
has "$W" 'Mais detalhes'
has "$W" 'resizeInBrowser'
has "$W" 'o endereço não muda depois de publicada'
has "$W" 'faca .*artesanal — foto'
has "$W" 'og: true'
lacks "$W" 'confirm\('
grep -rlE '"use server"' "$C/nova" "$C/[id]" src/components/admin/KnifeWizard src/lib/catalog/upsert.ts 2>/dev/null | while read -r f; do guarded "$f"; done
migrate
vt checks/t15.test.ts
echo "t15: ok"
