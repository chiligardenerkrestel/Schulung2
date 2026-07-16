#!/usr/bin/env bash
#
# Aktiviert die versionierten Git-Hooks aus .githooks/ für diesen Klon.
#
# Setzt core.hooksPath auf .githooks — diese Einstellung ist lokal pro Klon
# und muss deshalb nach jedem frischen `git clone` einmalig gesetzt werden.
#
# Der Pre-Commit-Hook prüft gestagte Dateien mit Linter, TypeChecker und
# Code-Formatter beider Stacks (siehe .githooks/pre-commit).
#
# Nutzung:
#   ./scripts/setup-hooks.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${REPO_ROOT}"

echo "==> Git-Hooks aktivieren (core.hooksPath = .githooks)"
git config core.hooksPath .githooks
chmod +x .githooks/* 2>/dev/null || true

echo "    Aktiv: $(git config --get core.hooksPath)"
echo "==> Fertig. Der Pre-Commit-Hook läuft ab jetzt bei jedem 'git commit'."
