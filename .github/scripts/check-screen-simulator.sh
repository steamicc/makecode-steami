#!/bin/sh
# The screen of the simulator must come from the library that the firmware uses, and from the same drawings.
set -eu
cd "$(dirname "$0")/../.."
core=pxt-steami/libs/core
ref=$(sed -n 's/.*arduino-steami-lib#\([^"]*\)".*/\1/p' $core/pxt.json)
sum=$(cat $core/screenops.h tools/screen-simulator/screen.cpp | sha256sum | cut -c1-64)
if ! grep -q "LIBRARY = '$ref'" $core/sim/screenwasm.ts || ! grep -q "SOURCES = '$sum'" $core/sim/screenwasm.ts; then
    echo "The screen of the simulator is out of date: run tools/screen-simulator/build.sh" >&2
    exit 1
fi
