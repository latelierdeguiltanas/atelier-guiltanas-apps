#!/usr/bin/env bash
# Build the app's self-hosted OCR assets with pinned public packages;
# never run package lifecycle scripts or publish node_modules.
set -euo pipefail
cd "$(dirname "$0")/.."
dest="$PWD/vendor/ocr"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
for spec in 'tesseract.js@6.0.1' 'tesseract.js-core@6.0.0' '@tesseract.js-data/fra@1.0.0'; do
  npm pack --ignore-scripts --silent "$spec"
done
mkdir -p tesseract core fra
tar -xzf tesseract.js-6.0.1.tgz -C tesseract
tar -xzf tesseract.js-core-6.0.0.tgz -C core
tar -xzf tesseract.js-data-fra-1.0.0.tgz -C fra
mkdir -p "$dest/core" "$dest/lang"
cp tesseract/package/dist/tesseract.min.js tesseract/package/dist/worker.min.js "$dest/"
cp core/package/tesseract-core*.wasm.js "$dest/core/"
# Some Emscripten releases ship a separate wasm binary; keep it if present.
find core/package -maxdepth 1 -name 'tesseract-core*.wasm' -exec cp {} "$dest/core/" \;
cp fra/package/4.0.0_best_int/fra.traineddata.gz "$dest/lang/"
for item in tesseract core fra; do
  find "$item/package" -maxdepth 1 -iname 'license*' -exec cp {} "$dest/LICENSE-$item.txt" \;
done
test -s "$dest/tesseract.min.js" && test -s "$dest/worker.min.js" && test -s "$dest/lang/fra.traineddata.gz"
