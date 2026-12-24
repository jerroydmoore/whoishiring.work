# whoishiring.work

Runs [whoishiring.jerroyd.com](https://whoishiring.jerroyd.com).

## Getting Started for Local Development

```sh
docker compose up
```

The frontend is served at <http://localhost:8000> and the backend is served at <http://localhost:8080>.
The frontend container will live reload as you save your changes in the `./frontend` directory.

The API and the Hacker News loader share one SQLite file, kept in the `db-data` Docker volume. The tables are created on first start, and the loader fetches new posts every 15 minutes. To start again with an empty database, run `docker compose down -v`.

### Importing the RDS data

This copies the Postgres data into a new SQLite file and compares every row. It only reads from Postgres.

```sh
cd ./populate-hn-data
npm ci
PGHOST=... PGDATABASE=... PGUSER=... PGPASSWORD=... SQLITE_PATH=./whoishiring.db node scripts/import-from-postgres.js
```

To connect with SSL, download the [RDS certificate bundle](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html), then set `PGSSLMODE=verify-full` and set `NODE_EXTRA_CA_CERTS` to the path of the bundle.

## Features

This is the both the present and WIP features list. If there are features you want added or modified, open a feature request issue.

- [x] Serve HTTPS traffic, and redirect HTTP to HTTPS.
- [x] Automate populate HN data every 15 minutes.
- [x] Update URLs for each month.
- [x] Pagination.
- [x] Client-side caching.
- [x] Deploy using terraform or cloudformation.
- [ ] Automate deployments within GitHub.
- [x] Add search capability.
- [x] Add filtering capabilities: on-site, new, noted, applied, hidden, etc.
- [x] Add sorting capabilities: posted date, popularity, view count, company.
- [x] Add applied capabilities: each user can mark posts as "applied"
- [x] Add notes capability: users can manage private notes per post.
- [ ] Add Ratings: users can rate each post and sort by rating
- [ ] Users can mark posts as unread and filter posts by read/unread.
- [ ] Users can hide posts, can undo hiding posts, and can filter posts by visibility.
- [ ] Save searches as custom filters.
- [ ] Add support for boolean OR and ANDs in searches.
- [ ] Add ability to only show new posts since the last time the user visited.
- [ ] Integrate with GitHub OAuth.
- [ ] Dark Mode.


## The Production Environment

> This section describes the current AWS Lambda and RDS setup. The code now uses a local SQLite file, so the API and the loader must run on one server. Do not deploy this version to Lambda.

All containers run in lambda functions with a manual trigger, except the populate-hn-data lambda function which runs every 15 minutes.
The static assets from the frontend are copied into a S3 bucket with website capabilities turned on. CloudFront for this S3 website is enabled for caching and https services. The backend lambda function sits behind an API Gateway instance.

One key limitation to hosting the frontend in S3 buckets, is Cloudfront does not redirect urls with subfolders to the subfolder's index.html. This limitation was resolved using a Lambda@Edge function with a Cloudfront trigger to redirect urls missing the index.html.

### Deploying

The infrastructure is deployed via terraform. The ACM certificate for *.whoishiring.work is deployed manually, so that the subdomains can be for different environments/apps.

#### Deploying the Frontend

```sh
cd ./frontend
npm ci
VITE_API_URI="https://path.to/api" npm run build
```

The site is built with [Vite](https://vite.dev). The build is plain static files in `./frontend/dist`, which any static file server can host. Serve `404.html` for paths that do not exist.

`VITE_API_URI` is read at build time. Set it to an empty string if the API is served from the same address as the site. If it is not set, the site calls `http://localhost:8080`.

There is no deploy script for now. The Gatsby plugin that uploaded the build to S3 was removed with Gatsby.

#### Migration to Terraform

Assume the npm ci has already run

1. One job to zip and deploy the node_modules layers "node upload layers -f SERVICE"
    The terraform archive_file can create this with the same sha256
2. One job to zip and deploy lambda code to S3 "node upload code -f SERVICE"
    The terraform archive_file can create this with the same sha256
2. One job to deploy the infrastructure (api gateway, lambda, route53, sg, rds) "terraform"
3. One job to deploy the S3 to lambda functions (or combine with #2?)

### CI

1. run audit in all folders of monorepo
2. run tests in all folders of monorepo(?)

### Production images

```sh
docker build -t whoishiring-www ./frontend
docker build -t whoishiring-api --target production ./backend
docker build -t whoishiring-loader ./populate-hn-data
```

The `whoishiring-www` image serves the built site on port 80 with [Caddy](https://caddyserver.com), and passes `/v1/*` to the API at `API_ADDRESS` (default `backend:8080`), so the site and the API share one address. Its caching and compression rules are in `./frontend/Caddyfile`. It speaks plain HTTP, so put a server that handles HTTPS in front of it.
