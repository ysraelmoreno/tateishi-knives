#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
A=src/components/admin/builder/advanced
need "$A/options.ts" 'src/app/admin/(painel)/pagina/page.tsx'
has "$A" 'Use um computador para o modo avançado'
has "$A" 'Desktop'
has "$A" 'Celular'
has "$A" 'tiposDeBloco'
has "$A" 'rt-home-modo'
has src/components/admin/builder 'Básico'
has src/components/admin/builder 'Avançado'
lacks "$A" 'confirm\('
vt checks/t21.test.ts
echo "t21: ok"
