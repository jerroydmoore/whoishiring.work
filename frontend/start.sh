#!/bin/sh

# VITE_API_URI is read at build time, so build when the container starts.
npm run build && exec npm run serve -- --host 0.0.0.0
