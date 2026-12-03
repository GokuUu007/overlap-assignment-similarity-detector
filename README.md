# Assignment Similarity Detector

A fast, deterministic web application built for educators to identify unusually similar student submissions across large classes. Instead of relying on slow or unpredictable LLM APIs, it uses a deterministic **k-gram shingling and Jaccard similarity** engine to deliver reproducible scores and exact side-by-side passage highlighting.

---

## Features

- **Bulk Folder Ingestion:** Select an entire local folder (`webkitdirectory`) or drag and drop multiple student submissions in `.txt`, `.md`, `.pdf`, and `.docx` formats.
- **Smart Edge-Case Triage:** Automatically excludes empty files (0 words), unsupported files (e.g., images, `.DS_Store`), and very short submissions (below a configurable word-count threshold, default: `30` words) so they never trigger false alarms. Excluded files appear in a collapsible **Skipped / Low-Confidence** drawer with exact reasons.
- **Ranked Similarity Leaderboard:** Displays all valid submission pairs sorted descending by similarity score, complete with severity badges (**High:** `70%+`, **Medium:** `40–69%`, **Low:** `<40%`), matched word counts, and search/sort controls.
- **Synchronized Side-by-Side Inspection:** Clicking any pair opens a split-screen view of Student A and Student B with color-coded, contiguous passage highlights and clickable match navigation that scrolls both documents in sync.
- **Safe & Resilient Parsing:** Renders student text safely with React fragments (no `dangerouslySetInnerHTML`), enforces upload limits (max 100 files, 5MB per file), and handles malformed PDF/DOCX files gracefully without crashing the batch.

---

## How It Works

The comparison pipeline is implemented as three pure TypeScript modules inside `/lib/similarity/`:

1. **Extraction (`extract.ts`):** Extracts raw text directly from `.txt`/`.md`, parses `.pdf` via `pdf-parse`, and parses `.docx` via `mammoth`. Flags binary or unsupported files.
2. **Triage (`triage.ts`):** Normalizes whitespace, counts words, and routes `0`-word files to `empty` and files below `minWordThreshold` to `too_short` so they never enter pairwise scoring.
3. **Comparison (`compare.ts`):** Tokenizes words while preserving exact character offsets `(start, end)`, builds overlapping 5-word shingles ($k = 5$), computes Jaccard similarity for all valid pairs, and merges adjacent matching shingles into contiguous highlight spans.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS, shadcn/ui, Lucide Icons
- **Document Parsing:** `pdf-parse`, `mammoth` (via Next.js Route Handlers)
- **Database (Optional):** Supabase (PostgreSQL) for persisting scan history
- **Deployment:** Vercel

---

## Getting Started

### Prerequisites

- Node.js 22+
- npm, pnpm, or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/assignment-similarity-detector.git
   cd assignment-similarity-detector
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Supabase Auth**

   Create a Supabase project, enable Email authentication, and copy `.env.example` to `.env.local`.
   Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the project API settings. These are
   public client-side settings; never put a Supabase service-role key in a `VITE_` variable.

   In Supabase Auth settings, configure the site URL and redirect URLs for your local and deployed
   app (for local development, `http://localhost:3000`; production:
   `https://overlap-assignment-similarity-detec.vercel.app`). Email confirmation can be enabled in
   the project settings; when enabled, users must confirm their email before signing in. During
   local development, confirmation and recovery links default to the deployed app so they remain
   reachable after the local server is stopped. Set `VITE_AUTH_REDIRECT_URL` in `.env.local` to
   override this, and add its exact URL to Supabase's allowed redirect URLs.

   For the Vercel deployment, add both variables under **Project Settings → Environment Variables**
   for Production, Preview, and Development, then redeploy. Vercel reads `VITE_` variables at build
   time, so changing them does not update an existing deployment. Keep `.env.local` local and never
   commit a Supabase service-role key.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open the app**
   Visit [http://localhost:3000](http://localhost:3000), create an account or sign in, then upload a
   local folder or files to start a comparison.

### Authentication and profiles

Email/password sign-in, account creation, password reset, and profile display-name/password updates
use Supabase Auth. The profile name is stored as user metadata on the authenticated Supabase user.
Only authentication details and profile metadata are sent to Supabase; assignment files remain
processed locally in the browser. The app supports persistent and browser-session sign-in through
the **Remember me** option.

---

## API Endpoint

### `POST /api/analyze`

Accepts `multipart/form-data` with:
- `files[]`: Array of uploaded files (max 100 files, max 5MB per file).
- `minWords`: Optional integer specifying the minimum word threshold (default: `30`).

Returns ranked pairwise comparisons with character-offset highlight spans, along with a `skippedFiles` array detailing excluded files and reasons.

---

## Optional: Supabase Schema

If you want to persist scan history, run the following tables in your Supabase PostgreSQL project:

- **`scans`**: `id (uuid)`, `title (text)`, `min_word_threshold (int)`, `total_files (int)`, `skipped_count (int)`, `created_at (timestamp)`
- **`submissions`**: `id (uuid)`, `scan_id (fk)`, `filename (text)`, `word_count (int)`, `status (valid | empty | too_short | unsupported)`, `raw_text (text)`
- **`comparisons`**: `id (uuid)`, `scan_id (fk)`, `file_a_id (fk)`, `file_b_id (fk)`, `similarity_score (float)`, `matched_words (int)`, `matches_json (jsonb)`

---

## Roadmap

- [ ] **Prompt / Boilerplate Stripping:** Upload an assignment prompt or template to exclude shared prompt 5-grams from student comparisons.
- [ ] **Exportable Evidence Report:** Export flagged pairs and highlighted passages as CSV or print-ready review sheets.
- [ ] **Semantic Paraphrase Detection:** Optional Python/FastAPI service using TF-IDF and `sentence-transformers` to detect paraphrased ideas alongside exact matches.

---

## License

MIT
