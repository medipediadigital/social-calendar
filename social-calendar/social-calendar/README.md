# Social Media Calendar

A shared, self-hosted social media calendar for Facebook, Instagram, and YouTube.

## Requirements
- Node.js 16+

## Setup

1. **Install dependencies**
   ```
   npm install
   ```

2. **Start the server**
   ```
   npm start
   ```
   The server runs on **http://localhost:3000** by default.

3. **Change the port** (optional)
   ```
   PORT=8080 npm start
   ```

## Deploying to your server

Upload the entire folder to your server, then:
```
npm install
npm start
```

To keep it running permanently, use **PM2**:
```
npm install -g pm2
pm2 start server.js --name social-calendar
pm2 save
```

## Data
All posts and history are stored in `data.json` in the project root.
Back it up regularly — deleting it resets everything.

## Sharing
Once running, share your server URL (e.g. `http://your-server-ip:3000`) with your team.
Everyone who visits the URL sees the same live calendar.
The calendar auto-refreshes every 30 seconds to pick up changes from others.
