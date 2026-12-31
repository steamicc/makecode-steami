#!/bin/sh
# Build the screen of the simulator from the library that pxt.json pins. Usage: build.sh [library folder]
# Needs Python and git. Writes pxt-steami/libs/core/sim/screenwasm.ts, which is committed.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
core=$here/../../pxt-steami/libs/core
ref=$(sed -n 's/.*arduino-steami-lib#\([^"]*\)".*/\1/p' "$core/pxt.json")
tmp=$(mktemp -d)
trap 'rm -rf "${tmp:?}"' EXIT
python3 -m venv "$tmp/venv"
"$tmp/venv/bin/pip" -q install ziglang==0.17.1
lib=${1:-$tmp/lib}
if [ ! -d "$lib" ]; then
    git init -q "$lib"
    git -C "$lib" fetch -q --depth 1 https://github.com/steamicc/arduino-steami-lib "$ref"
    git -C "$lib" checkout -q FETCH_HEAD
fi
cd "$lib"
includes=$(find lib -type d -name src | sed 's/^/-I/')
sources=$(printf '%s\n' lib/steami_board/src/*.cpp lib/steami_platform/src/*.cpp lib/steami_config/src/*.cpp \
    lib/apds9960/src/*.cpp lib/bme280/src/*.cpp lib/bq27441/src/*.cpp lib/daplink_bridge/src/*.cpp \
    lib/ism330dl/src/*.cpp lib/lis2mdl/src/*.cpp lib/mcp23009e/src/*.cpp lib/vl53l1x/src/*.cpp \
    lib/wsen-hids/src/*.cpp lib/wsen-pads/src/*.cpp lib/gc9a01/src/*.cpp lib/ssd1327/src/*.cpp |
    sort | grep -v 'Radio\|Microphone\|UsbFile')
# shellcheck disable=SC2086
"$tmp/venv/bin/python" -m ziglang c++ -target wasm32-wasi -mexec-model=reactor -Oz -std=c++17 \
    -fno-exceptions -fno-rtti -ffunction-sections -fdata-sections -w -s \
    -Wl,--gc-sections,--export=start,--export=reserve,--export=release,--export=run,--export=pixels \
    -DUNIT_TEST -Itests/native/helpers -Itests/shared $includes "-I$core" \
    "$here/screen.cpp" $sources -o "$tmp/screen.wasm"
{
    echo "// Made by tools/screen-simulator/build.sh: do not edit."
    echo "namespace pxsim {"
    echo "    // The commit or the release of arduino-steami-lib, and the sum of the files it was built with."
    echo "    export const SCREEN_WASM_LIBRARY = '$ref';"
    echo "    export const SCREEN_WASM_SOURCES = '$(cat "$core/screenops.h" "$here/screen.cpp" | sha256sum | cut -c1-64)';"
    echo "    export const SCREEN_WASM = '$(base64 -w0 "$tmp/screen.wasm")';"
    echo "}"
} >"$core/sim/screenwasm.ts"
ls -l "$core/sim/screenwasm.ts"
