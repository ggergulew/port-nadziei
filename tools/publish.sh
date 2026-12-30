#!/bin/sh
# Buduje grę i wgrywa ją na gałąź gh-pages (https://ggergulew.github.io/port-nadziei/).
set -e; cd "$(dirname "$0")/.."; npm run build; T=$(mktemp -d); git clone -q --depth 1 -b gh-pages "$(git remote get-url origin)" "$T"
find "$T" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +; cp -r dist/. "$T"; rm -f "$T/scenes/AGENTS.md"; touch "$T/.nojekyll"; mkdir -p "$T/licencje"; cp src/fonts/LICENSE-*.txt "$T/licencje/"
cd "$T"; git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "${1:-Nowa wersja}"; git push -q origin gh-pages; rm -rf "$T"; echo wgrane
