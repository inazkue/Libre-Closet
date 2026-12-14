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
- **Reusable sub-outfits** - nest other outfits inside an outfit as reusable parts; nested garments are expanded everywhere an outfit is shown (detail, list, share page, calendar)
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
  -p 3000:3000 \
  -v librecloset_data:/app/data \
  ghcr.io/lazztech/libre-closet
```

### docker-compose

```yaml
services:
  libre-closet:
    image: ghcr.io/lazztech/libre-closet
    ports:
      - '3000:3000'
    volumes:
      - librecloset_data:/app/data
    environment:
      AUTH_ENABLED: 'false'
      PWA_ENABLED: 'true'
      DATA_PATH: /app/data
    restart: unless-stopped

volumes:
  librecloset_data:
```

### Build from source

```bash
git clone https://github.com/lazztech/libre-closet
cd libre-closet
cp .env .env.local     # override defaults locally (gitignored)
npm install
npm run start:prod
```

### Upgrading from an older version (existing SQLite/PostgreSQL data)

Upgrading keeps your existing garments and outfits. This release only **adds** schema:

- `tag` table (garment tags)
- `garment_tags` join table (garment to tag, many-to-many)
- `outfit.subset_ids` column (nested sub-outfits)

No existing columns are renamed or dropped, so older data remains compatible.

The app does **not** run migrations automatically on startup. Apply them explicitly with the MikroORM CLI before starting the new version.

1. **Back up first.** Stop the old app, then back up the database **and** the data directory (photos are referenced by file name).

   ```bash
   # SQLite default location
   cp data/sqlite3.db data/sqlite3.db.bak-$(date +%F)
   cp data/sqlite3.db-wal data/sqlite3.db-wal.bak-$(date +%F) 2>/dev/null || true
   cp data/sqlite3.db-shm data/sqlite3.db-shm.bak-$(date +%F) 2>/dev/null || true
   ```

2. **Point the new version at the existing database.** By default it lives at `DATA_PATH/sqlite3.db` (i.e. `./data/sqlite3.db`), or set `DATABASE_SCHEMA` to its path.

   ```bash
   mkdir -p data
   cp /path/to/old/sqlite3.db data/sqlite3.db
   ```

3. **Verify the migration state.** Open the database with `sqlite3` and check:

   ```sql
   SELECT name FROM sqlite_master WHERE type='table' AND name='mikro_orm_migrations';
   SELECT * FROM mikro_orm_migrations ORDER BY id;
   ```

   - If the table exists and the latest entry is the last migration shipped in the version you came from, you only need to apply the new one.
   - If the table does **not** exist, do not run `migration:up` blindly - all migrations would replay against existing tables. Baseline the already-applied migrations first (or restore from backup and follow the release notes for your exact starting version).

4. **Apply the migrations.**

   ```bash
   # Node 22 installed
   export DATABASE_TYPE=sqlite
   export DATA_PATH=./data
   npx mikro-orm migration:up --config mikro-orm.sqlite.cli-config.ts
   ```

   With Docker, build the image from this source so it contains the new migrations, then run the CLI once inside the container:

   ```bash
   docker build --no-cache -f docker/Dockerfile . -t libre-closet:local
   docker run --rm -v "$PWD/data:/app/data" -w /app libre-closet:local \
     npx mikro-orm migration:up --config mikro-orm.sqlite.cli-config.ts
   ```

   For PostgreSQL, use `mikro-orm.postgres.cli-config.ts` and the `DATABASE_*` environment variables. There is no automatic SQLite to PostgreSQL data migration; export/import separately if you switch engines.

5. **Start the new version and verify.** Your garments and outfits should appear as before. Then confirm the new schema:

   ```sql
   SELECT name FROM sqlite_master WHERE type='table' AND name IN ('tag','garment_tags');
   PRAGMA table_info('outfit');  -- includes subset_ids
   ```

   Finally, exercise the new features: add tags to a garment, filter the wardrobe by tag (any/all), and build an outfit that includes another outfit as a sub-outfit.

> Always test the upgrade against a copy of the database before migrating the production volume.

---

## Configuration

`.env` contains committed defaults. Override any value via a `.env.local` file (gitignored) or by passing real environment variables to Docker.

| Variable                           | Description                                    | Default        | Example                                                                                   |
| ---------------------------------- | ---------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------- |
| `APP_NAME`                         | Display name shown in the UI and navbar        | `Libre Closet` | `My awesome Closet manager`                                                               |
| `DATA_PATH`                        | Directory for SQLite DB and uploaded files     | `./data`       | `./libre-closet-data`                                                                     |
| `AUTH_ENABLED`                     | Enable JWT user accounts and login             | `false`        | `true`                                                                                    |
| `DISABLE_REGISTRATION`             | Disallows user sign ups when true              | `false`        | `true`                                                                                    |
| `PWA_ENABLED`                      | Enable service worker and PWA install prompt   | `false`        | `true`                                                                                    |
| `SUPPORTER_PROMPT_ENABLED`         | Show the "support the project" nudge modal     | `true`         | `false`                                                                                   |
| `WEATHER_CACHE_TTL_MS`             | How long Open-Meteo forecasts are cached (ms)  | `1800000`      | `3600000`                                                                                 |
| `ACCESS_TOKEN_SECRET`              | JWT signing secret - **change for production** | `ChangeMe!`    | `u9n8c2y847rfctb23468tcb689f243`                                                          |
| `DATABASE_TYPE`                    | `sqlite` or `postgres`                         | `sqlite`       | `postgres`                                                                                |
| `DATABASE_HOST`                    | Postgres host                                  | -              | `192.168.10.5`                                                                            |
| `DATABASE_PORT`                    | Postgres port                                  | `5432`         | `9867`                                                                                    |
| `DATABASE_USER`                    | Postgres user                                  | -              | `postgres`                                                                                |
| `DATABASE_PASS`                    | Postgres password                              | -              | `7yfhcn2349cr32f`                                                                         |
| `DATABASE_SCHEMA`                  | Postgres schema                                | `postgres`     | `libre-closet-schema`                                                                     |
| `DATABASE_SSL`                     | Use SSL for Postgres                           | `false`        | `true`                                                                                    |
| `FILE_STORAGE_TYPE`                | `local` or `object` (S3)                       | `local`        | `object`                                                                                  |
| `OBJECT_STORAGE_ACCESS_KEY_ID`     | S3 access key                                  | -              | `AKIAIOSFODNN7EXAMPLE`                                                                    |
| `OBJECT_STORAGE_SECRET_ACCESS_KEY` | S3 secret key                                  | -              | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY`                                                |
| `OBJECT_STORAGE_ENDPOINT`          | S3-compatible endpoint URL                     | -              | `https://s3.example.com:8443`                                                             |
| `OBJECT_STORAGE_REGION`            | S3 region                                      | `us-east-1`    | `us-west-1`                                                                               |
| `OBJECT_STORAGE_BUCKET_NAME`       | S3 bucket name                                 | `libre-closet` | `my-awesome-closet-manager-bucket`                                                        |
| `EMAIL_FROM_ADDRESS`               | From address for password reset emails         | -              | `LibreCloset@example.com`                                                                 |
| `EMAIL_TRANSPORT`                  | `gmail` or `mailgun`                           | `gmail`        | `mailgun`                                                                                 |
| `EMAIL_API_KEY`                    | Mailgun API key                                | -              | `fyhn2437cryb248cbrdc32`                                                                  |
| `PUBLIC_VAPID_KEY`                 | Web push - generate for production             | -              | `BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U` |
| `PRIVATE_VAPID_KEY`                | Web push - generate for production             | -              | `UUxI4O8-FbRouAevSmBQ6o18hgE4nSG3qwvJTfKc-ls`                                             |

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

```bash
# SQLite (build first due to config differences)
npm run build
npx mikro-orm migration:create --config mikro-orm.sqlite.cli-config.ts

# PostgreSQL
npx mikro-orm migration:create --config mikro-orm.postgres.cli-config.ts

# Apply pending migrations (run before starting a new version)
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

For most self-hosters: deploy to a VPS via [Coolify](https://coolify.io/) or Portainer using the docker-compose above with SQLite + local storage. SQLite handles thousands of users without issue - see [DjangoCon 2023: Use SQLite in Production](https://youtu.be/yTicYJDT1zE).

If you need horizontal scaling later, switch to S3-compatible storage and add [Litestream](https://litestream.io/) for streaming SQLite backups before considering a PostgreSQL migration.

---

## Contributing

PRs and issues are welcome. This project is licensed under AGPL-3.0 - contributions must be compatible with that license.

---

## License

[GNU AGPL-3.0](LICENSE)

---

## Star History

[![Star History Chart](https://api.star-history.com/image?repos=Lazztech/Libre-Closet&type=date&legend=top-left)](https://www.star-history.com/?repos=Lazztech%2FLibre-Closet&type=date&legend=top-left)
