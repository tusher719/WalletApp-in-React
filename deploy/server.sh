#!/bin/bash
# Puts the built app of the "deploy" branch on the live site. Runs on the server, started by cPanel.
# Guide: GuideLine/DEPLOY_README.md
#
# Settings are in ~/walletapp-deploy.conf on the server:
#   LIVE=/home/name/wallet.example.com   folder of the live app, the one with .env
#   MODE=check                           "check" only looks, "live" deploys
#   PUBLIC=...                           only if the web folder is not $LIVE/public
#   PHP=...                              only if the right PHP is not found
# Everything also goes to the log. Hosting without shell access may have no /dev/fd, so no <( ) or >( ) in this file.
LOG="$HOME/walletapp-deploy.log"
if [ -z "${DEPLOY_LOGGED:-}" ]; then
    DEPLOY_LOGGED=1 bash "$0" "$@" 2>&1 | tee -a "$LOG"
    exit "${PIPESTATUS[0]}"
fi

set -Eeuo pipefail
umask 022

SRC="$(cd "$(dirname "$0")/.." && pwd)"
CONF="${DEPLOY_CONF:-$HOME/walletapp-deploy.conf}"
BACKUPS="$HOME/walletapp-backups"
PREVIOUS="$HOME/walletapp-previous"
LOCK="$HOME/walletapp-deploy.lock"
CODE=(app bootstrap config resources routes vendor)

echo
echo "== $(date '+%Y-%m-%d %H:%M:%S') =="
stop() { echo "STOPPED: $*"; exit 1; }

[ -f "$CONF" ] || stop "$CONF is missing"
LIVE='' MODE='check' PUBLIC='' PHP=''
while IFS='=' read -r key value || [ -n "$key" ]; do
    value="${value%$'\r'}"
    case "$key" in
        LIVE) LIVE="$value" ;;
        MODE) MODE="$value" ;;
        PUBLIC) PUBLIC="$value" ;;
        PHP) PHP="$value" ;;
    esac
done < "$CONF"
PUBLIC="${PUBLIC:-$LIVE/public}"

[ -n "$LIVE" ] && [ -f "$LIVE/.env" ] && [ -f "$LIVE/artisan" ] || stop "LIVE is not the folder of the live app: '$LIVE'"
[ -f "$PUBLIC/index.php" ] || stop "PUBLIC is not the web folder: '$PUBLIC'"
[ "$(cd "$LIVE" && pwd)" != "$SRC" ] || stop "the Git folder and the live folder must be two folders"
[ -f "$SRC/vendor/autoload.php" ] && [ -f "$SRC/public/build/manifest.json" ] || stop "this branch has no built files, choose the branch deploy in cPanel"

works() { command -v "$1" > /dev/null 2>&1 && "$1" -r 'exit(PHP_SAPI === "cli" && PHP_VERSION_ID >= 80401 ? 0 : 1);' > /dev/null 2>&1; }
if [ -n "$PHP" ]; then
    works "$PHP" || stop "PHP 8.4.1 or newer is needed, not $PHP"
else
    for one in /usr/local/bin/php php /opt/cpanel/ea-php84/root/usr/bin/php /opt/cpanel/ea-php85/root/usr/bin/php /opt/alt/php84/usr/bin/php /opt/alt/php85/usr/bin/php; do
        if works "$one"; then PHP="$one"; break; fi
    done
    [ -n "$PHP" ] || stop "no PHP 8.4.1 or newer found, choose it in MultiPHP Manager or set PHP"
fi

RELEASE="$(cat "$SRC/public/build/release.txt" 2> /dev/null || echo unknown)"
echo "Release $RELEASE, mode $MODE"
echo "Live: $LIVE"
echo "Web:  $PUBLIC"
echo "PHP:  $PHP $("$PHP" -r 'echo PHP_VERSION;')"

find "$SRC/bootstrap/cache" -name '*.php' -delete

# Reads the live settings with the new code and lists what the database still needs. Changes nothing.
CHECK="$("$PHP" "$SRC/deploy/check.php" "$LIVE")" || stop "the new code cannot work with the live settings"
echo "$CHECK"
[[ "$CHECK" == *"migrations waiting"* ]] || stop "the check did not finish"
if [[ "$CHECK" != *"Database: sqlite"* ]]; then
    DUMP="$(command -v mysqldump || command -v mariadb-dump || true)"
    [ -n "$DUMP" ] || stop "mysqldump is not on this server, so no backup can be made"
    "$PHP" -r 'exit(function_exists("proc_open") ? 0 : 1);' || stop "PHP may not start mysqldump (proc_open is off), so no backup can be made"
    export DUMP
    echo "Backup with: $DUMP"
fi

case "$MODE" in
    check) echo "CHECKED: nothing was changed. Set MODE=live to deploy."; exit 0 ;;
    live) ;;
    *) stop "MODE must be check or live" ;;
esac

mkdir "$LOCK" 2> /dev/null || stop "another deploy is running. If not, delete $LOCK"
SWAPPED=()
DOWN=no
finish() {
    local code=$?
    trap - EXIT
    set +eu
    if [ "$code" -ne 0 ]; then
        for dir in "${SWAPPED[@]}"; do
            [ -d "$PREVIOUS/$dir" ] || continue
            rm -rf "${LIVE:?}/$dir" && mv "$PREVIOUS/$dir" "$LIVE/$dir"
        done
        if [ "${#SWAPPED[@]}" -gt 0 ]; then
            [ -f "$PREVIOUS/manifest.json" ] && cp "$PREVIOUS/manifest.json" "$PUBLIC/build/manifest.json"
            echo "The code of before is back."
        fi
    fi
    for dir in "${CODE[@]}"; do rm -rf "${LIVE:?}/$dir.new"; done
    [ "$DOWN" = yes ] && (cd "$LIVE" && "$PHP" artisan up)
    rmdir "$LOCK"
    if [ "$code" -eq 0 ]; then echo "DONE: $RELEASE is live"; else echo "FAILED: $RELEASE is not live"; fi
    exit "$code"
}
trap finish EXIT

# 1. The new code goes beside the old, while the site still runs.
for dir in "${CODE[@]}"; do
    rm -rf "${LIVE:?}/$dir.new"
    cp -R "$SRC/$dir" "$LIVE/$dir.new"
done
find "$LIVE/bootstrap.new/cache" -name '*.php' -delete

# 2. Close the site, then back up, so nothing is saved after the backup.
cd "$LIVE"
DOWN=yes
"$PHP" artisan down --retry=30
mkdir -p "$BACKUPS"
chmod 700 "$BACKUPS"
"$PHP" "$SRC/deploy/backup.php" "$LIVE" "$BACKUPS"
[ -n "$(find "$BACKUPS" -type f \( -name '*.sql' -o -name '*.sqlite' \) -size +0 -newer "$LOCK")" ] || stop "there is no new backup"

# 3. Change over. .env, storage, index.php and .htaccess stay as they are.
rm -rf "$PREVIOUS"
mkdir -p "$PREVIOUS" "$PUBLIC/build"
[ -f "$PUBLIC/build/manifest.json" ] && cp "$PUBLIC/build/manifest.json" "$PREVIOUS/manifest.json"
for dir in "${CODE[@]}"; do
    if [ -d "$LIVE/$dir" ]; then mv "$LIVE/$dir" "$PREVIOUS/$dir"; fi
    SWAPPED+=("$dir")
    mv "$LIVE/$dir.new" "$LIVE/$dir"
done
mkdir -p "$LIVE/database"
for dir in migrations seeders factories; do
    rm -rf "${LIVE:?}/database/$dir"
    cp -R "$SRC/database/$dir" "$LIVE/database/$dir"
done
cp "$SRC/artisan" "$SRC/composer.json" "$SRC/composer.lock" "$LIVE/"
(cd "$SRC/public" && find . -type f ! -path ./index.php ! -path ./.htaccess ! -path ./build/manifest.json ! -path ./build/release.txt -print0) |
    while IFS= read -r -d '' file; do
        mkdir -p "$PUBLIC/$(dirname "$file")"
        cp "$SRC/public/$file" "$PUBLIC/$file"
    done
cp "$SRC/public/build/manifest.json" "$PUBLIC/build/manifest.json"

# 4. Database and caches.
"$PHP" artisan migrate --force
for task in config:cache route:cache view:cache; do "$PHP" artisan "$task"; done
cp "$SRC/public/build/release.txt" "$PUBLIC/build/release.txt"
