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
# One file for each set of C++ sources: core, with settings, with jacdac. The
# packaging goes on when one of them does not link.
expected=3
hex=$(find "$site/hexcache" -name '*.hex' -size +100k 2>/dev/null | wc -l)
[ "$hex" -eq "$expected" ] || fail "$hex compiled firmware file(s) in hexcache, not $expected. Look for a link error in the build. A new set of C++ sources changes this number."

# Application Insights would send the visits to Microsoft, without asking.
tracked=$(grep -rl instrumentationKey "$site" --include='*.html' || true)
[ -z "$tracked" ] || fail "Telemetry found in: $(echo "$tracked" | head -5 | tr '\n' ' ')"

# pxt sends the images of appTheme to the servers of MakeCode: on this site, only a full address works.
broken=$(grep -rl '"@cdnUrl@/blob/' "$site" --include='*.html' || true)
[ -z "$broken" ] || fail "Image missing from the site in: $(echo "$broken" | head -5 | tr '\n' ' ')"

# This site is not run by Microsoft: its texts on privacy and its terms of use do not apply here.
# Not checked, as they come with pxt: the pages on signing in (identity), about the accounts of MakeCode, and
# docfiles, the models of the pages.
foreign=$(grep -rlE 'href="https://makecode.com/(privacy|termsofuse)' "$site" --include='*.html' --exclude-dir=identity --exclude-dir=docfiles || true)
[ -z "$foreign" ] || fail "Link to the privacy or terms pages of Microsoft in: $(echo "$foreign" | head -5 | tr '\n' ' ')"
for page in partage-et-donnees.html sharing-and-data.html; do
    [ -s "$site/$page" ] || fail "$page is missing: the links on privacy lead to it."
done

# The documentation and the drawings of the wiki read the texts of the site there (pxt-steami/embed-texts.js).
grep -q target-strings.json "$site/embed.js" || fail "embed.js does not load the texts of the site."
[ -s "$site/locales/fr/target-strings.json" ] || fail "The French texts of the site are missing."
[ -s "$site/locales/en/target-strings.json" ] || fail "The English texts of the site are missing."

# Without these files, the address of a page with a slash at the end gives a 404 (tools/site/trailing-slash.mjs).
for page in docs reference reference/leds device/usb; do
    folder=$([ "$page" = docs ] && echo docs || echo "docs/$page")
    grep -q "'/docs/$page.html'" "$site/$folder/index.html" 2>/dev/null || fail "/$folder/ does not lead to /docs/$page.html."
    [ -s "$site/docs/$page.html" ] || fail "docs/$page.html is missing."
done

echo "Site ready: $hex compiled firmware file(s), no telemetry, $(du -sh "$site" | cut -f1)."
