#!/usr/bin/env bash
# Installe les outils sur l'ordinateur de GitHub (jamais sur le Chromebook). La version de cartoon-shorts est fixée.
set -euo pipefail
S="${SKILL:-/tmp/cartoon-shorts}"; V=984fb659e1c614a5d6205c9bb0604f0cbdccf452
sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends ffmpeg python3-numpy
git init -q "$S"; git -C "$S" fetch -q --depth 1 https://github.com/Matteoikarieth96/cartoon-shorts-skill.git "$V"; git -C "$S" checkout -q FETCH_HEAD
/usr/bin/python3 -c 'import numpy'; google-chrome --version
