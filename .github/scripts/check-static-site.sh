#!/bin/sh
# Checks the static editor before it is published. Usage: check-static-site.sh <folder>
set -eu
site=$1
fail() { echo "::error::$1"; exit 1; }

for file in index.html main.js target.js simulator.html docs.html run.html compile.html; do
    [ -s "$site/$file" ] || fail "$file is missing or empty."
done

# Without these files, the browser cannot compile a program: a static site has
# no compile service.
hex=$(find "$site/hexcache" -name '*.hex' -size +100k 2>/dev/null | wc -l)
[ "$hex" -gt 0 ] || fail "No compiled firmware in hexcache."

# Application Insights would send the visits to Microsoft, without asking.
tracked=$(grep -rl instrumentationKey "$site" --include='*.html' || true)
[ -z "$tracked" ] || fail "Telemetry found in: $(echo "$tracked" | head -5 | tr '\n' ' ')"

# pxt sends the images of appTheme to the servers of MakeCode: on this site, only a full address works.
broken=$(grep -rl '"@cdnUrl@/blob/' "$site" --include='*.html' || true)
[ -z "$broken" ] || fail "Image missing from the site in: $(echo "$broken" | head -5 | tr '\n' ' ')"

echo "Site ready: $hex compiled firmware file(s), no telemetry, $(du -sh "$site" | cut -f1)."
