# Verification record — CampusCart V2.1

Run in the development environment using the project's pinned Node dependencies and the documented Python benchmark versions.

| Check | Observed result |
| --- | --- |
| Python training | All three models fitted; holdout metrics and parity fixtures generated |
| Dataset audit | 25,800 synthetic rows; checksums verified and ranking train/test users disjoint |
| TypeScript compile | Passed |
| Node automated tests | 11/11 passed: model parity, bounded inputs, ranking, grounded catalogue, expiry, receipt-first state machine, synthetic identities and benchmark splits |
| Production build | Passed |
| Local D1 migration | Passed |
| Local HTTP integration smoke test | Passed on fresh demo DB: anonymous 401, malformed JSON 400, oversized request 413, invalid domain rejected, sample roster match, fee, age-aware listing, receipt-first order and duplicate release rejected |
| Direct browser visual check of V2.1 | Not performed. Original V2 screenshot is labeled as baseline; new ML Lab is implemented and built, but responsive rendering/playback requires separate browser/device QA. |
| Real student identity / payment / shared trading | Not implemented or tested |
| Pretrained ID-image detector with downloaded model | Not revalidated; optional lab remains experimental |
| GitHub Actions | CI definition included; not executed in user's GitHub repository |
| Notebook | Reproducible notebook supplied, training executed via Python script, not a notebook execution |

Run the first three JavaScript checks with `npm run typecheck`, `npm test`, and `npm run build`. Dataset audit: `python ml/verify.py`.

Optional API integration smoke test: use a **fresh, disposable local workspace** (never your actual database), perform initial database migration and run the portable development server at loopback port 5173. In a second Terminal, run `python tests/smoke_local.py`. It makes synthetic local demo mutations and assumes an empty institution list; do not run it against a hosted or real user workspace. No database generated during this test is included in the ZIP.

These verification results support a portfolio prototype, not a production security certification or an external hiring rating.
