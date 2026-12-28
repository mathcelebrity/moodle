#!/bin/bash
# Installs a Moodle site for the browser test and runs it. Usage: site.sh BRANCH ZIP OUT MODE (needs MariaDB on 127.0.0.1, user root)
set -euo pipefail
BRANCH=$1; ZIP=$(realpath "$2"); OUT=$3; MODE=$4; HERE=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d)
git clone -q --depth 1 -b "$BRANCH" https://github.com/moodle/moodle.git "$W/moodle"
cd "$W/moodle"
WEB=$W/moodle; [ -d public ] && WEB=$W/moodle/public
[ -d public ] && composer install -q --no-dev --no-interaction
mkdir "$W/data"
php admin/cli/install.php --non-interactive --agree-license --lang=en --wwwroot=http://localhost:8000 --dataroot="$W/data" --dbtype=mariadb --dbhost=127.0.0.1 --dbname=moodle --dbuser=root --dbpass= --prefix=mdl_ --fullname="Test school" --shortname=Test --adminpass='Admin-pass-1!' --adminemail=admin@example.com > "$W/install.log" || { tail -30 "$W/install.log"; exit 1; }
php admin/cli/cfg.php --name=disableupdateautodeploy --set=0
chmod -R u+w "$WEB/blocks"
PHP_CLI_SERVER_WORKERS=6 php -S localhost:8000 -t "$WEB" > "$W/server.log" 2>&1 &
sleep 2
cd "$HERE"
BASE=http://localhost:8000 ZIP=$ZIP CONFIG=$W/moodle/config.php CLIDIR=$W/moodle/admin/cli OUT=$OUT MODE=$MODE MOODLE=$(php -r 'define("MOODLE_INTERNAL",1);define("MATURITY_STABLE",200);define("MATURITY_RC",150);define("MATURITY_BETA",100);define("MATURITY_ALPHA",50);include $argv[1];echo $release;' "$WEB/version.php") node run.mjs
