# Repository Guidelines

## Project Structure & Module Organization
- Place runtime modules under `src/`, grouping by feature (e.g., `src/orchestration/`, `src/providers/`), and share helpers in `src/shared/`.
- Mirror that layout in `tests/` (`tests/orchestration/test_scheduler.py`) so fixtures stay near the code they verify.
- Keep prompts, datasets, and transcripts in `assets/`; store oversized artifacts externally and document download steps in `docs/assets.md`.
- Put operational scripts in `scripts/` (PowerShell and Bash variants) and capture architectural decisions in `docs/` ADR-style notes.

## Build, Test, and Development Commands
- `python -m venv .venv` followed by `.\.venv\Scripts\Activate.ps1` sets up an isolated runtime; ignore `.venv/` in version control.
- `pip install -r requirements-dev.txt` installs runtime and lint tooling; run it after any dependency bump.
- `pytest` drives the full suite; use `pytest -q --maxfail=1` for tight feedback while iterating.
- `ruff check src tests` and `black src tests` enforce style; expose both via `make lint` or `Invoke-Build` for CI parity.

## Coding Style & Naming Conventions
- Target Python 3.11, four-space indentation, and 88-character lines as enforced by `black`.
- Name modules with snake_case, classes PascalCase, functions snake_case, and constants UPPER_SNAKE; order exports alphabetically in `src/__init__.py`.
- Annotate public functions with type hints and concise docstrings outlining inputs, outputs, and side effects.
- Favor pure functions and composition; wrap configuration in `dataclasses` or `pydantic` models stored in `src/shared/config.py`.

## Testing Guidelines
- Place unit tests beside their targets in `tests/` using names like `test_agent_router.py`; reserve `tests/integration/` for multi-agent flows.
- Use fixtures for shared setup and mark long cases with `@pytest.mark.slow`; exclude them locally via `pytest -m "not slow"`.
- Maintain >=85% coverage reported by `pytest --cov=src --cov-report=term-missing`; explain intentional gaps in `pyproject.toml`.
- Version anonymized transcripts in `tests/data/`; refresh them when upstream APIs change to prevent drift.

## Commit & Pull Request Guidelines
- Adopt Conventional Commits (`feat:`, `fix:`, `chore:`) with subject lines <=72 chars and explanatory bodies.
- Run `ruff check`, `black --check`, and `pytest` before pushing; paste key output or screenshots when behavior diverges.
- Reference issues with `Closes #123` and call out follow-up tasks explicitly to avoid hidden work.
- Request at least one maintainer review, add a checkbox testing summary, and keep PRs below ~400 changed lines.

## Security & Configuration Tips
- Template required secrets in `.env.example`; keep real `.env` files local and encrypted when possible.
- Scan dependencies with `pip-audit` during CI and pin versions in `requirements*.txt`.
- Route outbound agent calls through a logging decorator in `src/shared/logging.py` to capture context and prevent accidental data leakage.
