# Security and privacy

**Use synthetic data only.** This is a private MVP; it is not suitable for collecting real student IDs, education records, payment details or credentials.

- Never commit or upload actual ID photos, student rosters, API keys, passwords, access tokens, payment secrets, signing keys, local database state or model caches. Keep private input outside the repository, not just in ignored directories.
- `.gitignore` excludes common credential files, database formats, rosters, designated private upload directories, runtime state and model weights. It cannot identify secrets embedded inside arbitrary files or stop already tracked files from being committed.
- Review `git status --short`, `git diff --cached --name-only` and `git diff --cached` before committing. Inspect screenshots and archives for personal information. If a secret has ever been published, rotate/revoke it and follow a proper repository history cleanup procedure.
- Do not make the mock authentication server or optional Python AI lab public. The local demo account is not a secure authentication service.
- Do not treat experimental classifier output as an identity verdict. Do not store real student records in the prototype's sample workspace.
- An independently deployed real marketplace requires proper authentication, institutional consent and review, cryptographic controls, data minimization/retention, access controls, monitoring, production database migrations, transaction integrity and a separately reviewed payment provider.

If a vulnerability is found, report it privately to the repository owner with a minimal reproduction. Do not include real student data, secrets or an exploit against a live account in a public issue.
