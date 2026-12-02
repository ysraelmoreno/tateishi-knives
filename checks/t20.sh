#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
E=src/components/pages/edit-mode
need "$E/rules.ts"
has "$E" 'rt-home-selecao'
has "$E" 'rt-home-edit'
has "$E" 'rt-home-acao'
has "$E" 'contentEditable|contenteditable'
has "$E" 'text/plain'
has "$E" 'Escape'
has "$E" 'ResizeObserver|resize'
has "$E" 'scroll'
lacks "$E" 'innerHTML *='
has src/components/pages/PreviewBridge.tsx 'edit-mode'
vt checks/t20.test.ts
echo "t20: ok"
