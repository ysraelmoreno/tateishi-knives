#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
T='src/app/(site)/catalogo/[tipo]'
need "$T/page.tsx" src/lib/catalog/types.ts src/components/catalog/TypeIntro.tsx
has "$T/page.tsx" 'generateStaticParams'
has "$T/page.tsx" 'generateMetadata'
has "$T/page.tsx" 'Breadcrumbs'
has "$T/page.tsx" 'notFound'
has "$T" 'artesanal'
has "$T/page.tsx" 'dynamicParams *= *false|notFound\(\)'
has "$T" 'noindex|index: *false'
has next.config.ts 'typeRedirects'
has src/app/sitemap.ts 'catalogo/'
has src/components/site/Footer.tsx '/catalogo/'
lacks src/components/catalog/TypeIntro.tsx 'dangerouslySetInnerHTML'
lacks "$T" 'dangerouslySetInnerHTML=\{\{ *__html: *(intro|c\.intro|content)'
migrate
vt checks/t25.test.ts
echo "t25: ok"
