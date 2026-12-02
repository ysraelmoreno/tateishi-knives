#!/usr/bin/env bash
# Parte do gate do loop: depois do build, as páginas públicas continuam estáticas (pré-renderizadas).
source "$(dirname "$0")/lib.sh"
A=.next/server/app
for p in index catalogo portfolio cuteleiro privacidade; do need "$A/$p.html"; done
ls $A/faca/*.html >/dev/null 2>&1 || fail "/faca/[id] deixou de ser SSG"
[ -d 'src/app/(site)/orcamento' ] && need "$A/orcamento.html"
[ -d 'src/app/(site)/catalogo/[tipo]' ] && need "$A/catalogo/gyuto.html"
lacks 'src/app/(site)/layout.tsx' 'await connection\(|import .*connection'
echo "static: ok"
