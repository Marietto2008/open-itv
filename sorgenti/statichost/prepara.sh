#!/bin/sh
# Mette in "pubblico" soltanto la pagina, Tor, le icone e le intestazioni. Sorgenti e prove restano fuori.
set -e
cd "$(dirname "$0")/../.."
rm -rf pubblico && mkdir pubblico
cp index.html 404.html versione.txt manifest.webmanifest pubblico/
cp -r tor icone pubblico/
cp sorgenti/statichost/_headers pubblico/_headers
