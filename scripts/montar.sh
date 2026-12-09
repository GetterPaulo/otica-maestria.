#!/usr/bin/env bash
# Monta a pasta "site/" que vai para a Cloudflare Pages:
#   /          = proposta
#   /modelo-a/ = Modelo A
#   /modelo-b/ = Modelo B
# Uso (na raiz do repositório): bash scripts/montar.sh
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf site
mkdir -p site
cp -r proposta/. site/
for m in modelo-a modelo-b; do
  mkdir -p "site/$m"
  cp -r "$m/index.html" "$m/css" "$m/js" "$m/img" "site/$m/"
  [ -d "$m/video" ] && cp -r "$m/video" "site/$m/"
done
cp publicar/_headers publicar/robots.txt site/
rm -f site/style.css site/modelo-*/img/*.txt site/img/[ab]-desktop.jpg site/img/[ab]-mobile.jpg site/video/hero.mp4 site/video/hero.webm
echo "Pasta site/ pronta."
