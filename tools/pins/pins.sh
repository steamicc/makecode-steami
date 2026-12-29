#!/bin/bash
# Reads and writes the upstream versions pinned here, for the sources of .github/epinglages.json.
# Usage, from the root of the repository: pins.sh <source>-check | <source> [package]
#
# « -check » prints {"ancienne": pinned version, "nouvelle": latest one} and changes nothing. The other
# commands write $EPINGLAGE_VERSION, and add to the file $EPINGLAGE_NOTE what the pull request must say.
# When one of them fails, the source keeps its version and an issue gives the output.
set -euo pipefail

LIBRARY=steamicc/arduino-steami-lib
JACDAC=steamicc/pxt-jacdac
EDITOR=steamicc/micropython-steami-editor
LIBRARY_PIN=pxt-steami/libs/core/pxt.json
PACKAGES=pxt-steami/package.json
EXAMPLES=(tools/examples/examples.json pxt-steami/targetconfig.json)
TMP=$(mktemp -d)
trap 'rm -rf "${TMP:?}"' EXIT

fail() {
    echo "$*" >&2
    exit 1
}

answer() { # <pinned> <latest>
    jq -n --arg a "$1" --arg n "$2" '{ancienne: $a, nouvelle: $n}'
}

newer() { # <version> <than this one>
    [ "$1" != "$2" ] && [ "$(printf '%s\n' "$1" "$2" | sort -V | tail -n 1)" = "$1" ]
}

library_pin() { sed -n 's/.*arduino-steami-lib#\([^"]*\)".*/\1/p' "$LIBRARY_PIN"; }

jacdac_pin() { jq -er '.dependencies["pxt-jacdac"] | capture("#(?<c>[0-9a-f]{40})$").c' "$PACKAGES"; }

# library_changes <old tag> <new tag>: the files that differ, among those compiled here. Most of the
# releases of the library only change its Arduino part.
library_changes() {
    local lib=$TMP/lib name paths=(CMakeLists.txt codal tests/native/helpers tests/shared)
    git init -q "$lib"
    git -C "$lib" fetch -q --depth 1 "https://github.com/$LIBRARY.git" \
        "refs/tags/$1:refs/tags/$1" "refs/tags/$2:refs/tags/$2"
    git -C "$lib" show "$2:CMakeLists.txt" > "$TMP/CMakeLists.txt"
    git -C "$lib" ls-tree --name-only "$2" lib/ > "$TMP/libs"
    while read -r name; do
        ! grep -qwF -- "${name#lib/}" "$TMP/CMakeLists.txt" || paths+=("$name/src")
    done < "$TMP/libs"
    git -C "$lib" diff-tree -r --name-only "$1" "$2" -- "${paths[@]}"
}

same_examples() { cmp -s <(cat "${EXAMPLES[@]}") <(cd "$TMP" && cat "${EXAMPLES[@]}"); }

case "${1:-}" in
    library-check)
        pinned=$(library_pin)
        latest=$(gh api "repos/$LIBRARY/releases/latest" --jq .tag_name)
        [[ "$latest" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Not a release: $latest"
        if newer "$latest" "$pinned"; then
            changes=$(library_changes "$pinned" "$latest")
            [ -n "$changes" ] || latest=$pinned
        else
            latest=$pinned
        fi
        answer "$pinned" "$latest"
        ;;
    library)
        sed -i "s|arduino-steami-lib#[^\"]*\"|arduino-steami-lib#$EPINGLAGE_VERSION\"|" "$LIBRARY_PIN"
        [ "$(library_pin)" = "$EPINGLAGE_VERSION" ] || fail "$LIBRARY_PIN does not pin $EPINGLAGE_VERSION"
        # The screen of the simulator is compiled from the same version.
        sh tools/screen-simulator/build.sh
        sh .github/scripts/check-screen-simulator.sh
        ;;
    jacdac-check)
        # This fork has no release: its main branch is followed.
        pinned=$(jacdac_pin)
        latest=$(gh api "repos/$JACDAC/commits/master" --jq .sha)
        [[ "$latest" =~ ^[0-9a-f]{40}$ ]] || fail "Not a commit: $latest"
        answer "${pinned:0:12}" "${latest:0:12}"
        ;;
    jacdac)
        pinned=$(jacdac_pin)
        latest=$(gh api "repos/$JACDAC/commits/$EPINGLAGE_VERSION" --jq .sha)
        status=$(gh api "repos/$JACDAC/compare/$pinned...$latest" --jq .status)
        [ "$status" = ahead ] || fail "$latest does not follow the pinned commit, $pinned ($status)"
        sed -i "s|pxt-jacdac#$pinned\"|pxt-jacdac#$latest\"|" "$PACKAGES"
        [ "$(jacdac_pin)" = "$latest" ] || fail "$PACKAGES does not pin $latest"
        echo "Changes: https://github.com/$JACDAC/compare/${pinned:0:12}...${latest:0:12}" >> "$EPINGLAGE_NOTE"
        ;;
    package-check)
        pinned=$(jq -er --arg p "@steamicc/$2" '.dependencies[$p]' "$PACKAGES")
        latest=$(npm view "@steamicc/$2@latest" version)
        [[ "$latest" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Not a release: $latest"
        newer "$latest" "$pinned" || latest=$pinned
        answer "$pinned" "$latest"
        ;;
    package)
        package=@steamicc/$2
        pinned=$(jq -er --arg p "$package" '.dependencies[$p]' "$PACKAGES")
        # npm checks the signatures, then the provenance must name the workflow of our releases.
        mkdir "$TMP/npm"
        echo '{"private": true}' > "$TMP/npm/package.json"
        npm --prefix "$TMP/npm" install --silent --save-exact --ignore-scripts "$package@$EPINGLAGE_VERSION" >&2
        (cd "$TMP/npm" && npm audit signatures >&2)
        url=$(npm view "$package@$EPINGLAGE_VERSION" dist.attestations.url)
        [[ "$url" = https://registry.npmjs.org/* ]] || fail "$package $EPINGLAGE_VERSION has no provenance"
        curl -fsSL --retry 4 --retry-all-errors "$url" > "$TMP/attestations.json"
        origin=$(jq -r '.attestations[] | select(.predicateType == "https://slsa.dev/provenance/v1")
            | .bundle.dsseEnvelope.payload | @base64d | fromjson
            | .predicate.buildDefinition.externalParameters.workflow | "\(.repository) \(.path)"' "$TMP/attestations.json")
        [ "$origin" = "https://github.com/$EDITOR .github/workflows/release.yml" ] ||
            fail "$package $EPINGLAGE_VERSION comes from « $origin »"
        sed -i "s|\"$package\": \"$pinned\"|\"$package\": \"$EPINGLAGE_VERSION\"|" "$PACKAGES"
        [ "$(jq -r --arg p "$package" '.dependencies[$p]' "$PACKAGES")" = "$EPINGLAGE_VERSION" ] ||
            fail "$PACKAGES does not pin $package $EPINGLAGE_VERSION"
        ;;
    examples-check)
        # In a copy: the titles and the wiki links can change without a release.
        mkdir -p "$TMP/tools" "$TMP/pxt-steami/docs"
        cp -r tools/examples "$TMP/tools/"
        cp pxt-steami/targetconfig.json "$TMP/pxt-steami/"
        # Read, but the pages could not be written: « examples » fails in its turn, and an issue says why.
        python3 "$TMP/tools/examples/build.py" --follow >&2 || if same_examples; then exit 1; fi
        pinned=$(jq -r .version "${EXAMPLES[0]}")
        latest=$(jq -r .version "$TMP/${EXAMPLES[0]}")
        if [ "$latest" = "$pinned" ] && ! same_examples; then
            latest+=+titles.$(cd "$TMP" && cat "${EXAMPLES[@]}" | sha256sum | cut -c1-8)
        fi
        answer "$pinned" "$latest"
        ;;
    examples)
        version=${EPINGLAGE_VERSION%%+*}
        pinned=$(jq -r .version "${EXAMPLES[0]}")
        ids='[.others[].id, .rows[].examples[].id] | unique[]'
        jq -r "$ids" "${EXAMPLES[0]}" > "$TMP/before"
        [ "$version" = "$pinned" ] || newer "$version" "$pinned" ||
            fail "The latest release, $version, is older than the pinned one, $pinned"
        python3 tools/examples/build.py --follow "$version"
        jq -r "$ids" "${EXAMPLES[0]}" > "$TMP/after"
        {
            LC_ALL=C comm -13 <(LC_ALL=C sort "$TMP/before") <(LC_ALL=C sort "$TMP/after") | sed "s/.*/- new: \`&\`/"
            LC_ALL=C comm -23 <(LC_ALL=C sort "$TMP/before") <(LC_ALL=C sort "$TMP/after") | sed "s/.*/- removed: \`&\`/"
        } >> "$EPINGLAGE_NOTE"
        ;;
    *)
        echo "Usage: pins.sh <source>-check | <source> [package], see .github/epinglages.json" >&2
        exit 2
        ;;
esac
