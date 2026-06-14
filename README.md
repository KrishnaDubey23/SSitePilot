# SitePilot — Local MongoDB Setup

To run the app with a local MongoDB instance:

- Install MongoDB Community Server for your OS: https://www.mongodb.com/try/download/community
- Start the MongoDB daemon (example using the bundled `mongod`):

```powershell
# Windows (PowerShell)
# If you installed MongoDB as a service you can start it via:
net start MongoDB

# Or run mongod directly (adjust the path to your installation):
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe" --dbpath "C:\data\db"
```

- Copy `.env.local.example` to `.env.local` and update if needed.
- Test the connection with the included script:

```bash
# from project root
node scripts/test-mongo.js
```

- Start the Next.js dev server:

```bash
npm run dev
```

If you prefer Docker, you can run MongoDB quickly with:

```bash
docker run -d --name sitepilot-mongo -p 27017:27017 -v mongodata:/data/db mongo:6
```
