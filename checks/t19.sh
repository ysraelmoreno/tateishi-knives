#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
A='src/app/admin/(painel)/pagina/actions.ts'
need src/lib/pages/registry.ts "$A"
has "$A" '"use server"'
guarded "$A"
has "$A" 'sanitizePage|saveDraft'
migrate
vt checks/t19.test.ts
echo "t19: ok"
