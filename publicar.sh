#!/bin/sh
# Corre antes de cada versão publicada:
#  1) sobe o número da versão do rodapé (1.1 → 1.2 → 1.3 …) na app e no ecrã de login
#  2) marca a versão (BUILD) em js/versao.js e em version.json para as apps recarregarem sozinhas
#  3) muda o ?v=… dos ficheiros CSS e JS no index.html, para os telemóveis não usarem cópias antigas em cache
#  ./publicar.sh --manter-versao  → só correções pequenas: não sobe o número
#  Antes de publicar convém correr os testes: node --test tests/*.test.js && node tests/app.e2e.js
set -e
cd "$(dirname "$0")"
cur=$(sed -n "s/^const APPVER='\([0-9]*\)\.\([0-9]*\)';.*/\1.\2/p" js/versao.js)
[ -n "$cur" ] || { echo "Não encontrei APPVER em js/versao.js"; exit 1; }
if [ "$1" = "--manter-versao" ]; then nov="$cur"; else
  maj=${cur%.*}; min=${cur#*.}; nov="$maj.$((min + 1))"
  sed -i "s/^const APPVER='$cur';/const APPVER='$nov';/" js/versao.js
  sed -i "s/Futeboladas APP™ versão $cur /Futeboladas APP™ versão $nov /" supa.js
fi
b=$(date -u +%Y%m%d%H%M%S)
sed -i "s/^const BUILD='[^']*';/const BUILD='$b';/" js/versao.js
sed -i -E "s#((src|href)=\"(js/[a-z0-9_-]+\.js|css/[a-z0-9_-]+\.css|supa\.js))\?v=[0-9A-Za-z]*\"#\1?v=$b\"#g" index.html
printf '{"b":"%s"}\n' "$b" > version.json
echo "versão $cur → $nov (build $b)"
