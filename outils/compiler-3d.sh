#!/bin/sh
# Refait js/trois.js à partir de js/source/trois.js. À lancer seulement si on touche aux appareils en 3D.
set -e
ici=$(cd "$(dirname "$0")/.." && pwd); atelier=${1:-$(mktemp -d)}
[ -d "$atelier/node_modules/three" ] || npm install --prefix "$atelier" three@0.188.0 esbuild@0.28.2
NODE_PATH="$atelier/node_modules" "$atelier/node_modules/.bin/esbuild" "$ici/js/source/trois.js" --bundle --minify --format=iife --target=es2020 --legal-comments=inline --outfile="$ici/js/trois.js"
