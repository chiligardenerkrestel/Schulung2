#!/usr/bin/env bash
#
# Legt das Python-Environment (.venv) für den Booking Service an und
# installiert die in backend/requirements.txt gepinnten Abhängigkeiten.
#
# Stack siehe ADR-002 und .claude/rules/backend/tech-stack.md (Python 3.11+).
#
# Nutzung:
#   ./scripts/setup-backend.sh
#
# Danach die Umgebung aktivieren:
#   source backend/.venv/bin/activate

set -euo pipefail

# --- Pfade (unabhängig vom aktuellen Arbeitsverzeichnis) ---
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
BACKEND_DIR="${REPO_ROOT}/backend"
VENV_DIR="${BACKEND_DIR}/.venv"
REQUIREMENTS="${BACKEND_DIR}/requirements.txt"

MIN_MAJOR=3
MIN_MINOR=11

# --- Passenden Python-Interpreter (>= 3.12) finden ---
find_python() {
  local candidate
  for candidate in python3.13 python3.12 python3.11 python3 python; do
    if command -v "${candidate}" >/dev/null 2>&1; then
      if "${candidate}" -c "import sys; raise SystemExit(0 if sys.version_info >= (${MIN_MAJOR}, ${MIN_MINOR}) else 1)" >/dev/null 2>&1; then
        echo "${candidate}"
        return 0
      fi
    fi
  done
  return 1
}

echo "==> Booking Service: Python-Environment einrichten"

if ! PYTHON="$(find_python)"; then
  echo "FEHLER: Kein Python >= ${MIN_MAJOR}.${MIN_MINOR} gefunden." >&2
  echo "        Bitte Python ${MIN_MAJOR}.${MIN_MINOR}+ installieren und erneut ausführen." >&2
  exit 1
fi
echo "    Interpreter: $(command -v "${PYTHON}") ($("${PYTHON}" --version 2>&1))"

if [[ ! -f "${REQUIREMENTS}" ]]; then
  echo "FEHLER: ${REQUIREMENTS} nicht gefunden." >&2
  exit 1
fi

# --- Virtuelle Umgebung anlegen (idempotent) ---
if [[ -d "${VENV_DIR}" ]]; then
  echo "    .venv existiert bereits — wird wiederverwendet: ${VENV_DIR}"
else
  echo "    Lege virtuelle Umgebung an: ${VENV_DIR}"
  "${PYTHON}" -m venv "${VENV_DIR}"
fi

VENV_PYTHON="${VENV_DIR}/bin/python"

# --- pip aktualisieren und Abhängigkeiten installieren ---
echo "==> pip aktualisieren"
"${VENV_PYTHON}" -m pip install --upgrade pip >/dev/null

echo "==> Abhängigkeiten aus requirements.txt installieren"
"${VENV_PYTHON}" -m pip install -r "${REQUIREMENTS}"

echo
echo "==> Fertig."
echo "    Umgebung aktivieren mit:"
echo "        source backend/.venv/bin/activate"
echo "    Dev-Server starten mit (im backend/-Verzeichnis):"
echo "        uvicorn app.main:app --reload"
