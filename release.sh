#!/bin/bash
# Ra bản mới: ./release.sh  -> tăng số phiên bản, ghi danh sách tệp. Sau đó commit và push là mọi máy tự cập nhật.
set -e; cd "$(dirname "$0")"; V=$(( $(head -1 update.txt 2>/dev/null || echo 3) + 1 ))
F="index.html app.js scene.js films.js films2.js films3.js music.js songs.js wishes.js update.js manifest.json $(ls lib/*.js fonts/*.woff2 icons/*.png)"
{ echo $V; sha256sum $F | sed 's/  / /'; } > update.txt; sed -i "s/^const VERSION = [0-9]*/const VERSION = $V/" sw.js; echo "Phiên bản $V"
