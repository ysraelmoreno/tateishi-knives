#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
D='src/app/(site)/orcamento'
need "$D/page.tsx" src/lib/turnstile.ts src/lib/quotes/repo.ts src/lib/quotes/submit.ts
has "$D" 'submitQuote'
has "$D" 'challenges\.cloudflare\.com/turnstile/v0/api\.js'
lacks 'src/app/(site)/layout.tsx' 'turnstile'
lacks src/app/layout.tsx 'turnstile'
has "$D/page.tsx" 'pageMetadata'
has "$D/page.tsx" '"/orcamento"'
has "$D" 'Tenho fotos para enviar pelo WhatsApp'
lacks "$D" 'type="file"'
has .dev.vars.example '1x0000000000000000000000000000000AA'
has src/lib/quotes/submit.ts 'hit\('
has src/lib/quotes/submit.ts 'quote:'
migrate
vt checks/t12.test.ts
echo "t12: ok"
