# 🤝 Contributing

Thanks for your interest in improving **EduTrack**! This guide covers the
workflow, standards, and conventions used in this project.

> ⬅️ Back to [README](../README.md) • Related: [Getting Started](./GETTING_STARTED.md) · [Changelog](../CHANGELOG.md)

---

## Development Workflow

1. **Set up** your environment — see [Getting Started](./GETTING_STARTED.md).
2. **Create a branch** off `master`:
   ```bash
   git checkout -b feat/short-description
   ```
3. **Make focused commits** using the conventions below.
4. **Test** your changes (backend + frontend) before pushing.
5. **Open a Pull Request** with a clear description and linked issues.

### Branch naming

| Prefix | Use for |
|--------|---------|
| `feat/` | New features |
| `fix/` | Bug fixes |
| `docs/` | Documentation only |
| `refactor/` | Code restructuring (no behavior change) |
| `chore/` | Tooling, deps, config |

---

## Commit Conventions

Follow the **[Conventional Commits](https://www.conventionalcommits.org/)** style:

```
<type>(<optional scope>): <short summary>

<optional body>

<optional footer>
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`.

**Examples**
```
feat(students): add search filter by department
fix(auth): reject expired JWT with 401
docs(api): document profile image upload endpoint
```

---

## Coding Standards

### Backend (Python)

- Follow **PEP 8**; use explicit type hints (the codebase is fully typed).
- Keep routes thin — validation in **schemas**, persistence via **models**.
- Never log secrets or raw passwords; use `structlog` for structured logs.
- Hash passwords only through `utils/auth.get_password_hash`.

### Frontend (TypeScript / React)

- Use **functional components** and hooks.
- Keep API calls in `src/services/`; keep shared types in `src/types/`.
- Run `npm run lint` before committing.
- Prefer typed props and avoid `any`.

---

## Security Guidelines

- 🔑 **Never commit** `.env` files or secrets (they are git-ignored).
- 🔒 Rotate the `SECRET_KEY` for any non-local deployment.
- 🧹 Do not commit `venv/`, `node_modules/`, build output, or uploads.

---

## Documentation

- Update relevant docs in [`docs/`](./) when behavior changes.
- Add an entry to the **[Changelog](../CHANGELOG.md)** under `[Unreleased]`.

---

## Pull Request Checklist

- [ ] Code follows the standards above
- [ ] Backend and frontend run without errors
- [ ] `npm run lint` passes
- [ ] Docs updated (if applicable)
- [ ] Changelog updated under `[Unreleased]`
- [ ] Commit messages follow Conventional Commits

---

Happy coding! 🚀
