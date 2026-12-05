#!/usr/bin/env bash
# Uso: shared/3d/new.sh <carpeta> <IdComposición>
set -e
P=$1; ID=$2
mkdir -p $P/src $P/public
cp dani/src/{index.js,fonts.css,Kit.jsx,Ui.jsx,Guy.jsx,Kid.jsx} $P/src/
cp shared/3d/tpl/Main.jsx $P/src/Main.jsx
sed "s/id=\"Luna\"/id=\"$ID\"/" luna/src/Root.jsx > $P/src/Root.jsx
