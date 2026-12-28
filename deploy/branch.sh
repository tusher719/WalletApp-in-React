#!/bin/bash
# Saves the built app as a new commit on the branch "deploy". Runs on GitHub after the build.
# cPanel can only go forward on a branch, so this always adds a commit and never rewrites one.
# Use: branch.sh <commit of main>
set -euo pipefail

RELEASE="$1"
OUT="$(mktemp -d)"

git fetch --depth=1 origin deploy 2> /dev/null && PARENT=(-p "$(git rev-parse FETCH_HEAD)") || PARENT=()

cp -R app artisan bootstrap composer.json composer.lock config database deploy public resources routes vendor "$OUT/"
cp deploy/cpanel.yml "$OUT/.cpanel.yml"
rm -f "$OUT/public/hot"
find "$OUT/bootstrap/cache" -name '*.php' -delete
find "$OUT/vendor" -name .git -prune -exec rm -rf {} +
# Files keep their exact bytes, or cPanel sees changed files after a pull and refuses to deploy.
find "$OUT/vendor" -name .gitattributes -delete
echo '* -text' > "$OUT/.gitattributes"
[ -f "$OUT/public/build/manifest.json" ]
echo "$RELEASE" > "$OUT/public/build/release.txt"

# A separate index, so the checked-out files of main stay untouched. -f: files that vendor packages ignore are needed too.
export GIT_INDEX_FILE="$OUT.index"
git --work-tree="$OUT" add -A -f .
COMMIT="$(git commit-tree "$(git write-tree)" "${PARENT[@]}" -m "Release $RELEASE")"
git push origin "$COMMIT:refs/heads/deploy"
