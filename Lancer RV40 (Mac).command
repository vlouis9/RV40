#!/bin/bash
# Ouvre le site RV40 en local dans le navigateur (double-clic).
# Un petit serveur local est nécessaire pour que YouTube accepte de jouer les titres.
# Laissez cette fenêtre ouverte pendant l'écoute ; fermez-la pour arrêter.
cd "$(dirname "$0")" || exit 1
PORT=8040
URL="http://localhost:$PORT/"
ouvrir() { sleep 1.2; if command -v open >/dev/null 2>&1; then open "$URL"; else xdg-open "$URL" >/dev/null 2>&1; fi; }

echo ""
echo "  RV40 — 40 ans, 40 chansons"
echo "  Le site s'ouvre sur $URL"
echo "  (laissez cette fenêtre ouverte pendant l'écoute)"
echo ""

# Python 3 « réel » (sur Mac, /usr/bin/python3 n'est qu'un raccourci si les outils Xcode ne sont pas installés)
if command -v python3 >/dev/null 2>&1 && { [ "$(command -v python3)" != "/usr/bin/python3" ] || xcode-select -p >/dev/null 2>&1 || [ "$(uname)" != "Darwin" ]; }; then
  ouvrir & exec python3 -m http.server $PORT --bind 127.0.0.1
elif command -v ruby >/dev/null 2>&1; then
  ouvrir & exec ruby -run -e httpd . -p $PORT -b 127.0.0.1
elif command -v php >/dev/null 2>&1; then
  ouvrir & exec php -S 127.0.0.1:$PORT
else
  echo "Aucun serveur disponible : ouverture directe du fichier (les vidéos YouTube risquent de ne pas jouer)."
  open index.html 2>/dev/null || xdg-open index.html
fi
