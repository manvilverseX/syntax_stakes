# Syntax Stakes

Repository initialized and ready for project development.

## Branch Structure

- `main` — Base branch holding shared repository configuration and stable releases.
- `frontend` — Development branch for the client/UI application.
- `backend` — Development branch for server-side logic, APIs, and data layers.

## Foundational Files

- `.gitignore` — Excludes OS files, editor metadata, dependencies, build artifacts, and local environment secrets.
- `.editorconfig` — Enforces consistent character encoding, line endings, and indentation across editors.
- `.gitattributes` — Standardizes LF line endings and binary file handling across operating systems.
- `.env.example` — Template for required environment variables (copy to `.env` locally; never commit `.env`).
- `.github/PULL_REQUEST_TEMPLATE.md` — Standard pull request checklist.
- `LICENSE` — MIT License.

## Getting Started

```bash
git clone https://github.com/manvilverseX/syntax_stakes.git
cd syntax_stakes
cp .env.example .env
```

Switch to the branch you are working on:

```bash
git checkout frontend   # for frontend work
git checkout backend    # for backend work
```

## License

This project is licensed under the [MIT License](LICENSE).
