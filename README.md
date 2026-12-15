# Libre Closet

> Your wardrobe. Your data.

The easiest to deploy and host free, open-source, self-hosted wardrobe organizer! Catalog your clothes, upload photos, build outfits, and access everything from your phone as an offline-ready PWA - all on your own server.

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Version](https://img.shields.io/github/v/tag/lazztech/libre-closet?label=Version&color=green)](https://github.com/lazztech/libre-closet/tags)
[![GHCR Pulls](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fipitio.github.io%2Fbackage%2FLazztech%2FLibre-Closet%2Flibre-closet.json&query=downloads&label=GHCR%20pulls&logo=github&logoColor=959da5&labelColor=333a41)](https://github.com/lazztech/libre-closet/pkgs/container/libre-closet)
[![Docker Pulls](https://img.shields.io/docker/pulls/lazztech/libre-closet?logo=docker&logoColor=959da5&labelColor=333a41&label=Docker%20Pulls)](https://hub.docker.com/r/lazztech/libre-closet)
[![Join the Discussion](https://img.shields.io/badge/Community-Join%20the%20Discussion-2EA44F?logo=github&logoColor=white&labelColor=1F2937)](https://github.com/Lazztech/Libre-Closet/discussions)

Crafted and engineered with care and intention by [Lazztech LLC](https://lazz.tech/about) ðŸ–¤

---

## Significant News

**`v0.6.0` Weather Forcasting - October 5, 2026**

You can see an overview of the weather forecast for your area when you're scheduling out your outfits. Want to know more about a specific important date? Tap on the weather preview label on the calendar day card and you'll see more detail about the weather forecast for that day!

**`v0.4.0` Wardrobe Sharing - June 13, 2026**

You can now share your Libre Closet wardrobe with your friends, or for the stylists out there, you may now use this tool to manage your client's wardrobes!

To share your wardrobe, navigate to your profile (either through the hamburger menu on mobile, or the navbar on desktop), click on "Wardrobe Sharing", then click "Create Invite Link", copy the link and send it to your friend. Have them do the same if you would like to share both ways.

Or from the same wardrobe sharing page, if you would like grant someone else permissions to manage your wardrobe then select the permission drop down and choose "Can edit", copy the invite link, and send it to your stylist friends.

#### Release

- `v0.6.0 - October 5, 2026`: Weather forecast info for outfit scheduling, Danish language support, and bug fixes
- `v0.5.1 - September 10, 2026`: Save confirmations, Camera option for garment photo upload, and outfit builder fix
- `v0.5.0 - June 26, 2026`: Added garment color combination support, washing details, acquisition date, archival, and cloning
- `v0.4.1 - June 15, 2026`: Fixed disable register functionality
- `v0.4.0 - June 13, 2026`: Added wardrobe sharing from one user to another with either view only or edit permissions

For full details refer to the [CHANGELOG](CHANGELOG.md).

---

## Quick start

```bash
docker run -d \
  --name libre-closet \
  --restart unless-stopped \
  -p 3000:3000 \
  -e PWA_ENABLED=true \
  -e ACCESS_TOKEN_SECRET="$(openssl rand -base64 60)" \
  -v librecloset_data:/app/data \
  ghcr.io/inazkue/libre-closet:latest
```

Open [http://localhost:3000](http://localhost:3000). No account required by default.

The container keeps everything in `/app/data` (the SQLite database and uploaded images), so the named volume is required. Pending database migrations run automatically when the container starts.

> This fork publishes its image to the GitHub Container Registry as `ghcr.io/inazkue/libre-closet`. If the package is private, log in first with a token that has `read:packages`:
>
> ```bash
> echo "$GITHUB_TOKEN" | docker login ghcr.io -u <your-github-user> --password-stdin
> ```

**Want to try it without self-hosting?** A public instance is running at [https://librecloset.lazz.tech](https://librecloset.lazz.tech) - register a free account to get started. No guest login exists, but registration is instant and requires no email verification.

---

## Screenshots

Note, these screenshots are taken of the web application viewed as an installed standalone PWA. This tool may also be used like a traditional web app in the browser.

| Wardrobe (Mobile)                                                    | Outfits (Mobile)                                               | Outfit Schedule (Mobile)                                               | Outfit Builder (Mobile)                                        |
| -------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Wardrobe grid](public/assets/screenshots/Screenshot_mobile_1.webp) | ![Outfits](public/assets/screenshots/Screenshot_mobile_2.webp) | ![Outfit Schedule](public/assets/screenshots/Screenshot_mobile_3.webp) | ![Outfit ](public/assets/screenshots/Screenshot_mobile_4.webp) |

| Wardrobe (Desktop)                                            | Outfits (Desktop)                                       | Outfit Schedule (Desktop)                                       | Outfit Builder (Desktop)                                      |
| ------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| ![Wardrobe grid](public/assets/screenshots/Screenshot_1.webp) | ![Outfits](public/assets/screenshots/Screenshot_2.webp) | ![Outfit Schedule](public/assets/screenshots/Screenshot_3.webp) | ![Outfit detail](public/assets/screenshots/Screenshot_4.webp) |

---

## Features

- **Garment catalog** - name, category, brand, size, colors, tags, notes, photo
- **Garment tags** - add any number of custom tags per garment, with a tag filter that can match **any** tag (OR) or **all** tags (AND)
- **Customizable categories** - custom category support with filtering and input suggestion as you type
- **Outfit builder** - combine garments into saved looks with the Clueless inspired outfit builder
- **Reusable sub-outfits (2 levels)** - create sub-outfits as reusable components made of garments, then include them inside outfits; sub-outfits cannot contain other sub-outfits and are not scheduled as standalone outfits. Their garments are expanded wherever the parent outfit is shown (detail, list, share page, calendar)
- **Outfit Scheduling** - schedule out multiple outfits for given days through the week and get a view of what you've worn
- **Weather Forecasting** - see weather forecasts while scheduling outfits for your important upcoming days
- **Image Background Removal** - Images automatically have their backgrounds removed and optimized WebP upon upload
- **Offline-ready PWA** - install to home screen, works without internet
- **Optional auth** - run open for personal use or enable JWT accounts for multi-user
- **S3 or local storage** - local disk by default, swap to any S3-compatible provider
- **SQLite or PostgreSQL** - SQLite by default, PostgreSQL for scale
- **Multi-language** - UI available in English, Italian, French, Russian, German, Spanish, and Danish

#### Performance

Libre Closet is now more performant, making more efficient use of your existing hardware!

We've [refactored the server](https://github.com/Lazztech/Libre-Closet/pull/79) resulting in nearly a 2x throughput increase, almost half the latency, and the lighthouse speed score has gone from [68/100](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1779424001828-3096.report.html) to [99/100](https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/reports/1779843850519-27579.report.html).

| Metric       | Before       | After        | Change      |
| ------------ | ------------ | ------------ | ----------- |
| Requests/sec | 1,188.10     | 2,091.64     | **+76.05%** |
| Latency avg  | 7.90 ms      | 4.24 ms      | **â€“46.33%** |
| Latency p50  | 7.00 ms      | 4.00 ms      | **â€“42.86%** |
| Latency p99  | 18.00 ms     | 11.00 ms     | **â€“38.89%** |
| Throughput   | 26.39 MB/sec | 44.30 MB/sec | **+67.87%** |

---

## Self-hosting

Libre Closet requires just one, easy to deploy and host docker container! It defaults to sqlite, and local filestorage so you don't need to worry about the headache of hosting and maintaining a postgres db and redis instance.

### Docker (recommended)

```bash
# SQLite + local storage (simplest)
docker run -d \
  --name libre-closet \
  --restart unless-stopped \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e DATA_PATH=/app/data \
  -e ACCESS_TOKEN_SECRET="$(openssl rand -base64 60)" \
  -e PWA_ENABLED=true \
  -e SITE_URL=http://localhost:3000 \
  -v librecloset_data:/app/data \
  ghcr.io/inazkue/libre-closet:latest
```

What matters:
- Mount `/app/data` to a persistent volume. It contains both the SQLite database (`sqlite3.db`) and uploaded images.
- Set `ACCESS_TOKEN_SECRET` to a real secret before exposing the app (required for JWT auth; recommended in all deployments).
- Set `SITE_URL` to your public URL so shared links and Open Graph metadata point to the right place.
- Database migrations run automatically on startup (`AppModule` calls `mikro-orm migration:up`).

### Docker Compose

This repository includes a ready-to-use [`docker-compose.yml`](./docker-compose.yml):

```bash
# Use the published image
docker compose up -d

# Or build this fork locally
docker compose up -d --build
```

```yaml
services:
  libre-closet:
    image: ghcr.io/inazkue/libre-closet:latest
    # To build locally instead of pulling the published image, replace `image:` with:
    # build:
    #   context: .
    #   dockerfile: docker/Dockerfile
    container_name: libre-closet
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      PORT: 3000
      DATA_PATH: /app/data
      ACCESS_TOKEN_SECRET: change-me # generate with: openssl rand -base64 60
      AUTH_ENABLED: "false"
      PWA_ENABLED: "true"
      SITE_URL: http://localhost:3000
      DATABASE_TYPE: sqlite
    volumes:
      - librecloset_data:/app/data
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 30s
      timeout: 5s
      start_period: 20s
      retries: 3

volumes:
  librecloset_data:
```

### Build from source

Requires Node.js 22 (see `.nvmrc`).

```bash
git clone https://github.com/inazkue/Libre-Closet.git
cd Libre-Closet
cp .env .env.local     # override defaults locally (gitignored)
npm ci
npm run build
npm run start:prod
```

For local development:

```bash
npm run start:dev
```

### Upgrading from an older version (existing SQLite/PostgreSQL data)

Upgrading keeps your existing garments and outfits. This fork's schema changes are additive:

- `tag` table (garment tags)
- `garment_tags` join table (garment to tag, many-to-many)
- `outfit.subset_ids` column (outfit → sub-outfit references)
- `outfit.is_subset` column (distinguishes normal outfits from sub-outfits)

No existing columns are renamed or dropped, so older data remains compatible.

Sub-outfits use a **two-level model**: a normal outfit can contain garments and sub-outfits, but a sub-outfit cannot contain other sub-outfits and cannot be scheduled as a standalone outfit. If you already had nested outfits from a previous build of this fork, the migration marks referenced outfits as sub-outfits and clears nested sub-outfit links.

The app runs pending MikroORM migrations automatically on startup (`AppModule.onModuleInit()`), so a normal upgrade is:

1. **Back up first.** Stop the old app, then back up the database **and** the data directory (photos are referenced by file name).

   ```bash
   # SQLite default location
   cp data/sqlite3.db data/sqlite3.db.bak-$(date +%F)
   cp data/sqlite3.db-wal data/sqlite3.db-wal.bak-$(date +%F) 2>/dev/null || true
   cp data/sqlite3.db-shm data/sqlite3.db-shm.bak-$(date +%F) 2>/dev/null || true
   ```

2. **Point the new version at the existing database.** By default it lives at `DATA_PATH/sqlite3.db` (i.e. `./data/sqlite3.db`). You can also set `DATABASE_SCHEMA` to an explicit SQLite file path.

   ```bash
   mkdir -p data
   cp /path/to/old/sqlite3.db data/sqlite3.db
   ```

3. **Start the new version.** On boot it applies pending migrations automatically.

   Docker example:

   ```bash
   docker run --rm -p 3000:3000 \
     -e DATA_PATH=/app/data \
     -e ACCESS_TOKEN_SECRET="$(openssl rand -base64 60)" \
     -v "$PWD/data:/app/data" \
     ghcr.io/inazkue/libre-closet:latest
   ```

4. **Verify.** Your garments and outfits should appear as before. Confirm the new schema:

   ```sql
   SELECT name FROM sqlite_master WHERE type='table' AND name IN ('tag','garment_tags');
   PRAGMA table_info('outfit');  -- includes subset_ids and is_subset
   SELECT id, name FROM mikro_orm_migrations ORDER BY id;
   ```

   Then exercise the new features: add tags to a garment, filter the wardrobe by tag (any/all), create a sub-outfit, and add that sub-outfit to an outfit.

#### Manual migration / old pre-fork databases

If you prefer to run migrations explicitly (or you are upgrading an older pre-fork database), use the MikroORM CLI. The SQLite CLI config (`mikro-orm.sqlite.cli-config.ts`) points to `./data/sqlite3.db` by default.

```bash
# Node 22 installed
npm ci
npm run build
npx mikro-orm migration:up --config mikro-orm.sqlite.cli-config.ts
```

With Docker, build/run an image that contains this fork's code:

```bash
docker build --no-cache -f docker/Dockerfile . -t libre-closet:local
docker run --rm -v "$PWD/data:/app/data" -w /app libre-closet:local \
  npx mikro-orm migration:up --config mikro-orm.sqlite.cli-config.ts
```

Check the migration state first:

```sql
SELECT name FROM sqlite_master WHERE type='table' AND name='mikro_orm_migrations';
SELECT * FROM mikro_orm_migrations ORDER BY id;
```

- If the table exists and the latest entry matches the last migration from the version you came from, `migration:up` will apply only the pending ones.
- If the table does **not** exist, do **not** run `migration:up` blindly: it will try to replay the whole migration history against tables that already exist. Baseline the already-applied migrations first (test on a copy of the DB).

For PostgreSQL, use `mikro-orm.postgres.cli-config.ts` and configure the `DATABASE_*` environment variables. There is no automatic SQLite to PostgreSQL data migration; export/import separately if you switch engines.

> Always test the upgrade against a copy of the database before migrating the production volume.

---

## Configuration

`.env` contains committed defaults for local development. Override any value via a `.env.local` file (gitignored) or by passing real environment variables to Docker.

| Variable | Description | Default | Example |
| --- | --- | --- | --- |
| `NODE_ENV` | Runtime mode (`development`, `production`, `test`) | `production` | `production` |
| `PORT` | HTTP port the server listens on | `3000` | `3000` |
| `APP_NAME` | Display name shown in the UI and navbar | `Libre Closet` (via `.env`) | `My Closet` |
| `SITE_URL` | Public base URL (share links / Open Graph metadata) | `https://librecloset.lazz.tech` | `https://closet.example.com` |
| `ICON_NAME` | App icon file name (from the app's public assets) | `lazztech_icon.webp` | `my-icon.webp` |
| `DATA_PATH` | Directory for local file storage and the default SQLite DB | `./data` | `/app/data` |
| `AUTH_ENABLED` | Enable JWT user accounts and login | `false` | `true` |
| `DISABLE_REGISTRATION` | Disable new sign-ups when auth is enabled | `false` | `true` |
| `ACCESS_TOKEN_SECRET` | JWT signing secret (**change for production**) | `ChangeMe!` | output of `openssl rand -base64 60` |
| `PWA_ENABLED` | Enable service worker / PWA install prompt | `false` | `true` |
| `SUPPORTER_PROMPT_ENABLED` | Show the "support the project" nudge modal | `true` | `false` |
| `WEATHER_CACHE_TTL_MS` | Open-Meteo forecast cache TTL in milliseconds | `1800000` | `3600000` |
| `DATABASE_TYPE` | `sqlite` or `postgres` | `sqlite` | `postgres` |
| `DATABASE_SCHEMA` | SQLite: database file path. PostgreSQL: database name | SQLite: `$DATA_PATH/sqlite3.db`; Postgres: required | `/app/data/sqlite3.db` / `libre_closet` |
| `DATABASE_HOST` | PostgreSQL host (required for postgres) | - | `db` |
| `DATABASE_PORT` | PostgreSQL port (required for postgres) | `5432` | `5432` |
| `DATABASE_USER` | PostgreSQL user (required for postgres) | - | `postgres` |
| `DATABASE_PASS` | PostgreSQL password (required for postgres) | - | `secret` |
| `DATABASE_SSL` | Enable SSL for PostgreSQL | `false` | `true` |
| `FILE_STORAGE_TYPE` | `local` or `object` (S3-compatible) | `local` | `object` |
| `OBJECT_STORAGE_ACCESS_KEY_ID` | S3 access key (required for object storage) | - | `AKIA...` |
| `OBJECT_STORAGE_SECRET_ACCESS_KEY` | S3 secret key (required for object storage) | - | `...` |
| `OBJECT_STORAGE_ENDPOINT` | S3-compatible endpoint URL | - | `https://s3.example.com` |
| `OBJECT_STORAGE_REGION` | S3 region | `us-east-1` | `us-west-1` |
| `OBJECT_STORAGE_BUCKET_NAME` | S3 bucket name (required for object storage) | `libre-closet` | `my-bucket` |
| `EMAIL_TRANSPORT` | `gmail` or `mailgun` (password reset emails) | `gmail` | `mailgun` |
| `EMAIL_FROM_ADDRESS` | From address for password reset emails | - | `LibreCloset@example.com` |
| `EMAIL_API_KEY` | Mailgun API key (when using mailgun) | - | `key-...` |
| `EMAIL_GMAIL_USER` | Gmail user (when using gmail transport) | - | `you@gmail.com` |
| `EMAIL_GMAIL_APP_PASSWORD` | Gmail app password (when using gmail transport) | - | `app-password` |
| `PUBLIC_VAPID_KEY` | Web push VAPID public key (generate for production) | built-in dev default | output of `npx web-push generate-vapid-keys` |
| `PRIVATE_VAPID_KEY` | Web push VAPID private key (generate for production) | built-in dev default | output of `npx web-push generate-vapid-keys` |

Generate JWT secret:

```bash
openssl rand -base64 60
```

Generate VAPID keys:

```bash
npx web-push generate-vapid-keys
```

---

## Development

### Prerequisites

- Node (see `.nvmrc`) - install via [nvm](https://github.com/nvm-sh/nvm)
- Docker (optional, for Postgres testing)

```bash
nvm install && nvm use
npm install
cp .env .env.local     # override defaults locally (gitignored)
npm run start:dev
```

### Scripts

```bash
npm run start:dev       # watch mode
npm run start:prod      # production
npm run test            # unit tests
npm run test:e2e        # Playwright end-to-end
npm run test:cov        # coverage
npm run precommit       # lint + test + lighthouse (run before committing)
```

### Migrations

The app applies pending migrations automatically on startup. The CLI is still useful when creating migrations during development or when you want to apply/check migrations manually.

```bash
# SQLite (build first due to config differences)
npm run build
npx mikro-orm migration:create --config mikro-orm.sqlite.cli-config.ts

# PostgreSQL
npx mikro-orm migration:create --config mikro-orm.postgres.cli-config.ts

# Apply pending migrations manually
npx mikro-orm migration:up --config mikro-orm.sqlite.cli-config.ts
npx mikro-orm migration:up --config mikro-orm.postgres.cli-config.ts
```

### Docker build

```bash
# Build image
docker build --no-cache -f docker/Dockerfile . -t libre-closet:latest

# Cross-compile for linux/amd64 (e.g. building on Apple Silicon for a VPS)
docker buildx build --platform linux/amd64 --no-cache -f docker/Dockerfile . -t libre-closet:latest
```

---

## Deployment recommendations

For most self-hosters: deploy to a VPS via [Coolify](https://coolify.io/), Portainer, or plain Docker Compose using the included [`docker-compose.yml`](./docker-compose.yml) with SQLite + local storage. This is the simplest and recommended setup.

Operational notes:

- **Persist `/app/data`**. It contains the SQLite database and uploaded garment images.
- **Back up regularly**. At minimum copy `sqlite3.db` (and `-wal`/`-shm` when present) together with the rest of `DATA_PATH`. For continuous backups, use [Litestream](https://litestream.io/).
- **Set secrets/URL**. Provide a real `ACCESS_TOKEN_SECRET` and set `SITE_URL` to your public URL.
- **Migrations**. Pending migrations run automatically on container/app startup; keep backups before upgrading.
- **Reverse proxy/TLS**. Put the app behind a reverse proxy (Caddy, Nginx, Traefik, Coolify) for HTTPS.
- **Scale later if needed**. SQLite handles small/medium self-hosted installs well. If you need horizontal scaling, switch file storage to S3-compatible object storage and consider PostgreSQL. There is no built-in SQLite-to-PostgreSQL data migration.

---

## Contributing

PRs and issues are welcome. This project is licensed under AGPL-3.0 - contributions must be compatible with that license.

---

## License

[GNU AGPL-3.0](LICENSE)

---

## Star History

[![Star History Chart](https://api.star-history.com/image?repos=Lazztech/Libre-Closet&type=date&legend=top-left)](https://www.star-history.com/?repos=Lazztech%2FLibre-Closet&type=date&legend=top-left)
