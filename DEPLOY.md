# Deploy OpeningMaster

## Vercel

1. Push this folder to a Git repository.
2. Import the repository at https://vercel.com/new.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Open the HTTPS deployment URL.

## Netlify

1. Push this folder to a Git repository.
2. Import the repository at https://app.netlify.com/start.
3. Set the build command to `npm run build` and the publish directory to `dist`.
4. Open the HTTPS deployment URL.

## iPhone installation

1. Open OpeningMaster in Safari.
2. Tap the Share button.
3. Tap **Add to Home Screen**.
4. Confirm the name and tap **Add**.

The app opens in standalone mode after installation.

## Docker locally

```bash
cp .env.example .env
```

Replace `JWT_SECRET` in `.env` with a random value of at least 32 characters, then run:

```bash
docker compose up --build
```

Open `http://localhost:3000`. The SQLite database is stored in the `openingmaster_data` Docker volume.

## Render with Docker

1. Push the project to GitHub.
2. In Render, select **New > Web Service**.
3. Connect the GitHub repository and select `Docker` as the runtime.
4. Add `JWT_SECRET` with a random value of at least 32 characters.
5. Set `DATABASE_PATH=/data/openingmaster.db`.
6. Add a Render persistent disk mounted at `/data`.
7. Deploy and open the generated HTTPS URL.

## Railway

1. Create a Railway project from the GitHub repository.
2. Railway reads the root `Dockerfile`.
3. Set `JWT_SECRET` and `DATABASE_PATH=/data/openingmaster.db`.
4. Add a volume mounted at `/data`.
5. Generate a public HTTPS domain.

## Fly.io

```bash
fly launch
fly secrets set JWT_SECRET="<long-random-value>"
fly volumes create openingmaster_data --size 1
fly deploy
```
