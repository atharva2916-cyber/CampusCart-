# CampusCart V2.1 — Applied ML Portfolio Edition

### The campus exchange · Buy, sell and rent smarter

CampusCart is a student-to-student marketplace prototype that helps university students exchange books, calculators, lab coats, electronics and other semester essentials. This V2.1 edition preserves the V2 design and combines an old-money academic interface with sample student verification, a college partnership lab, a privacy-conscious ID-screening workflow and an optional local AI assistant.

**Project status:** functional private MVP / synthetic ML research benchmark. The downloadable source is detached from the hosted site. All student records, registration fees and transactions are demonstrations. It does not process real payments, verify real student identities, or establish an actual institutional partnership.

![CampusCart V2 Discover marketplace](docs/screenshots/marketplace.jpg)

*Actual screenshot of the original V2 deployment — visual baseline for this V2.1 upgrade. The new ML Lab and upgraded seller form are not shown in this captured V2 image.*

<details>
<summary>Discover marketplace — interface detail</summary>

![V2 Discover detail](docs/screenshots/discover-detail.jpg)

*Detail cropped from the same verified V2 screenshot. It highlights the navigation, verification action and marketplace hero; it is not a second application screen.*

</details>

## Why CampusCart?

College students often pay full price for academic products they need for only a few months. CampusCart explores a more affordable, circular alternative: a campus-only marketplace with verification, searchable listings, flexible rentals and an exchange workflow that releases simulated payment only after the buyer confirms receipt.

## What makes V2.1 an AIML portfolio project?

Three trained scikit-learn models ship as small JSON artifacts and run directly in the React marketplace without API keys: GradientBoostingRegressor for age-aware price estimates, logistic regression for recommendation ranking, and logistic regression for advisory listing anomaly triage. The **ML Lab** shows their measured held-out synthetic results, including baseline comparisons and interactive price inference. Python is needed only to retrain the models, not to use the app.

![Measured benchmark](docs/benchmark.png)

| Synthetic holdout metric | Baseline | Trained |
| --- | ---: | ---: |
| Price MAE (₹; lower is better) | 394.77 | 202.42 |
| Recommendation NDCG@5 | 0.658 | 0.750 |
| Listing anomaly average precision | 0.683 | 0.749 |

All data is generated and fictional. The trained model results do not demonstrate real world resale accuracy, identity verification, or fraud detection. The price interval achieved 88.52% empirical coverage on synthetic held-out examples against a 90% target. Anomaly recall is lower than the reference rule; precision and average precision improve. See [full model card and evidence](docs/MODEL_CARD.md), [raw results](ml/artifacts/metrics.json), and [dataset generator/training code](ml/train.py).

## What is implemented in V2.1?

| Feature | Implementation |
| --- | --- |
| Marketplace | Browse sample listings, search, filter by category and buy/rent, save items and inspect product details. |
| Student pass | Sample college-email or ID form, six-month expiry and one-time simulated ₹25 registration fee. |
| Camera/gallery | Browser capture or gallery selection, preview and image-quality checks for synthetic ID images. Real ID cards must not be used. |
| College partnership lab | Register an institution using a `.test` or `.invalid` domain, import fictional rosters, and perform server-side exact match using combined fingerprints. |
| Selling | Create and remove a listing in the signed-in user's private workspace; image uses an illustrative category photo. |
| Renting | Select a daily rental period (1–30 days), reserve an item, confirm receipt, simulate release, and record return. |
| Payment simulation | Reserve → confirm receipt → simulate release; 7.5% illustrative commission. Cancellation supported before receipt; no actual funds move. |
| Recommendations | Trained synthetic logistic ranking using historic category interactions, saved flag, discount, price and rental mode; sorted results respond to sample preferences. |
| Price suggestion | Gradient-boosted synthetic regression using category, mode, original price, condition and age; calibrated interval and out-of-range warning. |
| Messaging | Private saved message drafts; not real-time peer communication. |
| Assistant | Catalogue-grounded search with product/budget filters; FAQ retrieval and optional local Ollama-powered help. No invented stock. |
| Experimental AI screening | Optional Python service checks whole-image and face-crop classifiers on synthetic sample IDs. Scores are not identity or authenticity decisions. |
| Listing anomaly triage | Model-generated advisory check of price deviation and description detail; no automatic rejection or authenticity claim. |
| ML Lab | Interactive model input, measured baseline-versus-trained results, model version and synthetic-data limitations. |
| Persistence | Account-scoped D1 / SQLite-compatible data via Drizzle ORM; authenticated workspace API, bounded JSON and optimistic revision checks. |
| Responsive PWA | Responsive web interface, installable manifest and static-image caching service worker. Not a native Android application. |

## Architecture

![CampusCart V2 system architecture](docs/architecture.png)

The browser handles user interaction, local image previews and inference from bundled model weights (no external model service needed). The Vinext/React app calls the authenticated `/api/workspace` route to validate and persist sample operations. D1 stores one JSON workspace per authenticated account, rather than a globally shared marketplace database. The optional AI lab runs separately on loopback and receives only explicitly submitted fictional sample images or questions. It has no authority to approve identity or alter payment state.

See [Architecture and data flow](docs/ARCHITECTURE.md) for schema, API actions and model details. Editable diagram source is included at [docs/architecture.dot](docs/architecture.dot).

## Technology stack

| Layer | Tools |
| --- | --- |
| Frontend | React, TypeScript, Next.js-compatible Vinext, Vite, Tailwind CSS, Lucide |
| Backend | Cloudflare Workers, server route handlers, server-side input checks |
| Database | Cloudflare D1 (SQLite), Drizzle ORM, SQL migration |
| Optional AI | Python, FastAPI, PyTorch, Transformers, OpenCV, Pillow; optional Ollama / Llama 3.1 |
| PWA | Web app manifest, service worker, browser camera/gallery file inputs |

## Run locally on macOS or Linux

**Prerequisites:** Node.js 22.13 or later, npm, a terminal, and internet access to install packages. Python 3.10–3.12 is only needed for the optional AI lab. The marketplace itself does not require an API key or a paid AI service.

### 1. Extract and install

Unzip the archive. Open Terminal in the extracted `CampusCart` folder (the folder containing `package.json`).

```bash
npm run install:ci
```

### 2. Build and initialize the local database (first run)

```bash
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_zippy_hammerhead.sql
```

Apply the migration once for a new local database. If it says the table already exists, do not run it repeatedly; the existing database is initialized. The local database is stored under `.wrangler/state` and excluded from Git.

### 3. Start the website

```bash
npm run dev -- --port 5173
```

Open **http://localhost:5173** (or the exact URL printed in Terminal). In the portable development profile, the local mock sign-in is available at:

```text
http://localhost:5173/signin-with-chatgpt?return_to=/
```

This signs in as a fictional local account; it is not production authentication. Do not expose the development server on a public interface. Keep the Terminal running. Press **Ctrl+C** to stop it. On subsequent sessions, simply run `npm run dev -- --port 5173` again.

### 4. Try the sample workflow

1. Open **College partnerships** and create an institution called Example College with domain `example.test`.
2. Import a synthetic roster row: `DEMO-001,student@example.test` (student ID and email, separated by a comma). Use the roster text field.
3. Open **Student pass**, choose the sample ID or email method and enter the matching fictional fields; for the ID method use a synthetic image only.
4. Simulate the ₹25 registration fee, then browse a sample item. Reserve it, mark receipt in **My orders**, and simulate payment release.
5. Ask the assistant “Find a calculator under ₹800” or “How do payments work?”.
6. Open **ML Lab** from the sidebar to inspect evaluation metrics and test age-aware price estimates; the seller form uses the same model.

The sample roster mechanism is exact-match testing only. It does not send email OTPs, authenticate the student's photograph, or connect to a real college database. No real personal data, card details or money should be entered.

### 5. Optional: run the local AI lab

Open another Terminal in the project folder:

```bash
cd ai_service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8788 --no-access-log
```

With the website running on localhost:5173 or 5174, use **Student pass → Student ID → Camera/Gallery** and opt in to local screening for a sample image. The first inference downloads pretrained model weights and may take several minutes. Use a fictional sample only. This classifier has not been validated on real student IDs.

For optional chatbot model responses, install/start Ollama and run `ollama pull llama3.1`. Enable the local Ollama option in the assistant. The FAQ assistant works without it.

More details: [AI lab setup and limitations](ai_service/README.md).

## Retrain and reproduce the ML experiments (optional)

```bash
python3 -m venv .ml-venv
source .ml-venv/bin/activate
pip install -r ml/requirements.txt
python ml/train.py
python ml/verify.py
python ml/plot.py
npm test
```

This generates 7,200 fictional price examples, 12,600 grouped fictional ranking examples, and 6,000 injected listing-anomaly examples with explicit split labels. The JSON model artifact, SHA-256 data manifest, raw metrics and inference fixtures ship in the ZIP. The Jupyter-compatible notebook is [ml/CampusCart_Benchmark.ipynb](ml/CampusCart_Benchmark.ipynb). The notebook is supplied for rerunning; the benchmark itself was executed via Python.

```bash
npm run typecheck
npm test
npm run build
```

GitHub Actions configuration runs the TypeScript checks, inference parity and business-rule tests, and production build. The workflow has not been run on your GitHub account. See [executed checks and limitations](docs/VERIFICATION.md).

## Repository structure

```text
CampusCart/
├── app/                    # React interface, catalog, verification, API
│   └── api/workspace/      # Account-scoped server operations
├── ai_service/             # Optional Python screening and chatbot lab
├── ml/                     # Executed synthetic experiments, models, data, notebook
├── tests/                  # Inference parity, rules and catalogue tests
├── .github/workflows/      # CI checks
├── components/             # Shared UI elements
├── db/                     # Drizzle database binding and schema
├── drizzle/                # SQL migration and schema metadata
├── docs/                   # Verified screenshot, architecture, roadmap
├── public/                 # Illustrative assets and PWA files
├── scripts/                # Install, build, and local preview tooling
├── worker/                 # Cloudflare Worker entry point
├── .openai/hosting.json    # Local storage binding configuration
├── .gitignore              # Secrets and private data exclusions
├── CREDITS.md
├── SECURITY.md
└── README.md
```

## Development roadmap

- **Phase 1 — V2.1 MVP:** implemented ML inference/evaluation, sample browse, buy/sell/rent, search, registration, ID capture, partnerships, pricing, recommendation and assistant flows (implemented as above).
- **Phase 2 — trusted campus marketplace:** authorized university connections, institutional administrator roles, real email verification / SSO, shared listings, real multi-user messaging, reports, ratings, product photo uploads and semester recommendations.
- **Phase 3 — production:** gateway onboarding with compliant receipt-confirmed payouts, dispute resolution, rental deposits, transactional inventory, notifications, consented datasets and evaluation of fraud and pricing models.
- **Phase 4 — research:** product authentication, rental-condition comparison, physical exchange lockers and patent feasibility research.

See [detailed roadmap](docs/ROADMAP.md), [pilot validation plan](docs/PILOT_PLAN.md) and [launch limitations](LAUNCH.md).

## Publishing on GitHub

Create an empty repository named `CampusCart-AI-Marketplace` (without initializing it with another README). Extract this package, open Terminal in the CampusCart folder and review the staged files before your first commit:

```bash
git init
git add .
git diff --cached --name-only
git diff --cached
git commit -m "CampusCart V2.1 applied ML portfolio edition"
git branch -M main
```

Then follow GitHub's instructions to connect the repository and push. The package is detached from the original private Site project; it is not configured to overwrite that deployment. Start with a private repository if you are evaluating patent options or third-party licensing. Never publish private records or credentials.

## Security, privacy and credits

This repository is a **demo only**, not production-ready. Git ignores local databases, credentials, private rosters, ID images stored in designated private directories, model weights and runtime files. Verify files before pushing; ignore rules cannot prevent leaks of already tracked data, or sensitive data embedded in source. See [SECURITY.md](SECURITY.md).

The original V2 academic visual design and generated sample imagery are original to CampusCart's prototype; they are not real product listing photos. See [CREDITS.md](CREDITS.md) for software, assets, model acknowledgements and licensing notes. The later V4/V5 Figma and Dribbble references do not apply to V2.

**Project owner:** Atharva M M · Student entrepreneurship and AI/ML portfolio project. The prototype was developed with AI-assisted tooling. Documented implementation and limitations are intended to support honest technical discussion.

