#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
need src/components/pages/PreviewBridge.tsx src/lib/pages/load.ts src/app/api/admin/preview/route.ts src/components/pages/blocks
for r in 'src/app/(site)/page.tsx' 'src/app/(site)/catalogo/page.tsx' 'src/app/(site)/portfolio/page.tsx' 'src/app/(site)/cuteleiro/page.tsx'; do
  has "$r" 'loadPageContent'
  lacks "$r" 'content=\{null\}'
done
has src/lib/pages/load.ts 'draftMode'
has src/lib/pages/load.ts 'isAdmin'
has src/app/api/admin/preview/route.ts 'draftMode'
has src/app/api/admin/preview/route.ts 'requireAdminApi|isAdmin'
has src/app/api/admin/preview/route.ts 'PageIdSchema|PAGE_IDS|PAGES'
has src 'noindex'
has src 'private, no-store'
has src/components/pages 'import\(.*PreviewBridge'
lacks 'src/app/(site)/page.tsx' 'import .*PreviewBridge'
has src/components/pages/PreviewBridge.tsx 'location\.origin|window\.origin'
vt checks/t17.test.tsx
echo "t17: ok"
