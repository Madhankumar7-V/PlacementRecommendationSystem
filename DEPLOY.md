# Public HTTPS Access (Internet Access)

To make the website **publicly accessible over HTTPS** (anyone on the internet can open it), use one of these approaches.

---

## Option A: Cloudflare Tunnel (recommended, free HTTPS)

1. **Install Cloudflare Tunnel (cloudflared)**  
   - Windows: `winget install cloudflared` or download from https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/  
   - Or use the standalone executable from the same page.

2. **Build the frontend** (from project root):
   ```bash
   cd frontend
   npm install
   npm run build
   cd ..
   ```

3. **Start the backend** (serves both API and frontend):
   ```bash
   cd backend
   npm install
   npm run init-db
   node server.js
   ```
   The server will serve the app from `frontend/dist` automatically.

4. **Expose with Cloudflare Tunnel** (in a new terminal):
   ```bash
   cloudflared tunnel --url http://localhost:3001
   ```
   You’ll get a public **HTTPS** URL like `https://xxxx-xx-xx.trycloudflare.com`. Share that link; anyone can open it in a browser.

5. **Admin login**  
   If admin login fails, reset the default admin password:
   ```bash
   cd backend
   npm run reset-admin
   ```
   Then use **admin@placement.edu** / **admin123**.

---

## Option B: Local HTTPS (development only)

1. Install the selfsigned package (already in `package.json`).
2. Build the frontend (see step 2 above).
3. Run the server with HTTPS:
   ```bash
   cd backend
   HTTPS=1 node server.js
   ```
   Open **https://localhost:3001** in the browser (accept the self-signed certificate warning).  
   This is for local testing only; it is not a public URL.

---

## Option C: Deploy to a hosting provider

- **Frontend**: Deploy the `frontend` build (e.g. Vercel, Netlify) and set the API base URL to your backend.
- **Backend**: Deploy the `backend` (e.g. Railway, Render, Fly.io) with Node and SQLite (or their DB).  
These platforms provide **HTTPS** and a public URL by default.

---

## Admin login troubleshooting

If **admin@placement.edu** / **admin123** does not work:

1. From the **backend** folder run:
   ```bash
   npm run reset-admin
   ```
2. Restart the server and try again with **admin@placement.edu** and **admin123**.
