#!/usr/bin/env bash

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${HERE}/.." && pwd)"

cd "${PROJECT_ROOT}"

echo "Starting House Wage dev server..."
npm run dev -- --host
