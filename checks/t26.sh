#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
need migrations/0003_seo.sql src/lib/seo/score.ts src/components/admin/KnifeWizard/SeoStep.tsx src/components/admin/builder/basic/SeoPanel.tsx 'src/app/admin/(painel)/catalogo/categorias'
has src/components/admin/KnifeWizard 'SeoStep'
has src/components/admin/builder/basic 'SeoPanel'
has src/components/admin/KnifeWizard 'Google e redes sociais'
has src/components/admin/builder/basic/SeoPanel.tsx 'seo\.title'
has src/components/admin/builder/basic/SeoPanel.tsx 'seo\.description'
has src/components/admin/builder/basic/SeoPanel.tsx 'seo\.image'
has src/components/admin 'Como aparece no Google'
has 'src/app/(site)/faca/[id]/page.tsx' 'seo_title'
has 'src/app/(site)/faca/[id]/page.tsx' 'og_image'
for r in 'src/app/(site)/page.tsx' 'src/app/(site)/catalogo/page.tsx' 'src/app/(site)/portfolio/page.tsx' 'src/app/(site)/cuteleiro/page.tsx'; do
  has "$r" 'generateMetadata'
done
has 'src/app/admin/(painel)/catalogo/categorias' 'saveCategoria'
F="$(grep -rlE '"use server"' 'src/app/admin/(painel)/catalogo/categorias' || true)"
[ -n "$F" ] || fail "tela de categorias sem Server Action"
for f in $F; do guarded "$f"; has "$f" 'revalidatePath'; done
has src/components/admin 'score'
migrate
vt checks/t26.test.ts
echo "t26: ok"
