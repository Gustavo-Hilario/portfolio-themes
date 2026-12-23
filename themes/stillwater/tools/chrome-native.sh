#!/bin/sh
# Starts Chrome as a native Apple Silicon program even when the caller runs through Rosetta.
exec /usr/bin/arch -arm64 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "$@"
