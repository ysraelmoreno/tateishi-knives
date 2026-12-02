#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
P='src/app/admin/(painel)/pagina/page.tsx'
B=src/components/admin/builder
need "$P" "$B/usePreview.ts" "$B/basic/state.ts"
has "$B" '/api/admin/preview\?p='
has "$B" 'rt-home-preview'
has "$B" 'postMessage\([^)]*(location\.origin|window\.origin|origin)'
has "$B" 'Salvar rascunho'
has "$B" 'Publicar'
has "$B" 'Restaurar página original'
has "$B" 'imagem decorativa'
has "$B" 'savePageDraft'
has "$B" 'publishPage'
has "$B" 'restorePageFactory'
has "$B" 'factoryContent'
for l in 'Home' 'Catálogo' 'Portfólio' 'O cuteleiro'; do has "$B/basic" "$l|PAGES"; done
lacks "$B" 'confirm\('
vt checks/t18.test.ts
echo "t18: ok"
