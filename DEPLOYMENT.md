# Deploying RecipeProMax to a Proxmox VM

This guide covers 3 methods to get RecipeProMax running on your Proxmox VM.

---

## Prerequisites on your Proxmox VM

1. **A VM or LXC container** running **Ubuntu 22.04+** or **Debian 12+**
2. **Docker + Docker Compose** installed on the VM
3. **SSH access** to the VM

### Install Docker on the VM (if not already installed)
```bash
# SSH into your Proxmox VM
ssh user@VM_IP

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Log out and back in for group change to take effect
exit
ssh user@VM_IP

# Verify
docker --version
docker compose version
```

---

## Method 1: Git Clone (Simplest — if you push to a Git repo)

If you push the project to GitHub/GitLab:

```bash
# On your Proxmox VM
sudo mkdir -p /opt/recipepromax
sudo chown $USER:$USER /opt/recipepromax
cd /opt/recipepromax

# Clone your repo
git clone https://github.com/YOUR_USERNAME/RecipeProMax.git .

# Create .env from template
cp .env.example .env
nano .env  # ← EDIT: set OPENROUTER_API_KEY, APP_PASSWORD, SESSION_SECRET

# Build and run
docker compose up -d --build

# Check it's running
docker compose ps
```

App will be at `http://VM_IP:3000`.

> **HTTP-only LAN deployment:** the app's login cookie is secure by default and
> browsers only accept secure cookies over HTTPS. If you access the app directly
> at `http://VM_IP:3000`, add `SESSION_COOKIE_SECURE=false` to `.env` before
> starting the container. Keep the default for a domain served through HTTPS.

---

## Method 2: Transfer via SCP (No Git repo needed)

### Step 1: On your Windows machine — package the project
```powershell
# In PowerShell, from the project root:
# Create a tarball excluding node_modules, .next, and data
tar -czf recipepromax.tar.gz --exclude=node_modules --exclude=.next --exclude=data --exclude=.git .
```

### Step 2: Copy to the VM
```powershell
# SCP the tarball to your VM
scp recipepromax.tar.gz user@VM_IP:/tmp/
```

### Step 3: On the VM — extract and deploy
```bash
# SSH into the VM
ssh user@VM_IP

# Create directory and extract
sudo mkdir -p /opt/recipepromax
sudo chown $USER:$USER /opt/recipepromax
cd /opt/recipepromax
tar xzf /tmp/recipepromax.tar.gz

# Create .env
cp .env.example .env
nano .env  # ← EDIT: set your secrets

# Build and run
docker compose up -d --build

# Verify
docker compose ps
curl http://localhost:3000/api/health
```

---

## Method 3: Build Image Locally, Save & Transfer (No build on VM)

Use this if your VM is low on RAM and you want to build on your Windows machine.

### Step 1: Start Docker Desktop on Windows
```powershell
# Make sure Docker Desktop is running, then:
cd "C:\Users\wegas\Documents\Home server\RecipeProMax"

# Build the image
docker build -t recipepromax:latest .

# Save as a tar file (~200-500MB)
docker save recipepromax:latest -o recipepromax-image.tar
```

### Step 2: Transfer both the image and compose file to the VM
```powershell
scp recipepromax-image.tar user@VM_IP:/tmp/
scp docker-compose.yml user@VM_IP:/tmp/
scp .env.example user@VM_IP:/tmp/
```

### Step 3: On the VM — load and run
```bash
ssh user@VM_IP

# Load the Docker image
docker load -i /tmp/recipepromax-image.tar

# Set up directory
sudo mkdir -p /opt/recipepromax
sudo chown $USER:$USER /opt/recipepromax
cd /opt/recipepromax

# Copy files
cp /tmp/docker-compose.yml .
cp /tmp/.env.example .env
nano .env  # ← EDIT: set your secrets

# The compose file uses `build: .` — change it to use the pre-built image:
# Edit docker-compose.yml and replace `build: .` with `image: recipepromax:latest`
sed -i 's/build: \./image: recipepromax:latest/' docker-compose.yml

# Run
docker compose up -d

# Verify
docker compose ps
curl http://localhost:3000/api/health
```

---

## Post-Deployment

### Check logs
```bash
cd /opt/recipepromax
docker compose logs -f
```

### Restart
```bash
docker compose restart
```

### Update (after code changes)
```bash
# If using Method 1 (Git):
cd /opt/recipepromax
git pull
docker compose up -d --build

# If using Method 2 (SCP):
# Re-transfer the tarball, then:
cd /opt/recipepromax
tar xzf /tmp/recipepromax.tar.gz
docker compose up -d --build
```

### Backup data
```bash
# Backup the volume (DB + images)
docker run --rm \
  -v recipepromax-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/recipepromax-backup-$(date +%Y%m%d).tar.gz -C /data .
```

### Restore data
```bash
docker compose down
docker run --rm \
  -v recipepromax-data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/recipepromax-backup-YYYYMMDD.tar.gz -C /data
docker compose up -d
```

---

## Optional: Reverse Proxy with Nginx + SSL

If you want to access it via a domain name with HTTPS:

```bash
# Install nginx on the VM
sudo apt install -y nginx certbot python3-certbot-nginx

# Create nginx config
sudo nano /etc/nginx/sites-available/recipepromax
```

Paste this (replace `recipes.yourdomain.com`):
```nginx
server {
    listen 80;
    server_name recipes.yourdomain.com;

    client_max_body_size 15M;  # Allow image uploads

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/recipepromax /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Get SSL certificate
sudo certbot --nginx -d recipes.yourdomain.com
```

Then update your `.env`:
```bash
# Set PUBLIC_BASE_URL to your domain
echo "PUBLIC_BASE_URL=https://recipes.yourdomain.com" >> /opt/recipepromax/.env
docker compose restart
```

---

## Proxmox-Specific Tips

### Create a VM in Proxmox
1. Proxmox Web UI → "Create VM"
2. Use Ubuntu 22.04 Server or Debian 12 cloud image
3. Minimum specs: 1 vCPU, 1GB RAM, 10GB disk (2GB RAM recommended for Docker builds)
4. After creation, note the VM's IP address

### Or use an LXC container (lighter weight)
1. Proxmox Web UI → "Create CT"
2. Use Debian 12 template
3. In "Features", enable "Nesting" (required for Docker)
4. Minimum specs: 1 core, 512MB RAM, 8GB disk
5. Install Docker inside the LXC as shown above

### Firewall
Make sure port 3000 (or 80/443 if using Nginx) is open:
```bash
sudo ufw allow 3000/tcp  # or 80,443 for nginx
```

---

## Troubleshooting

### `npm ci` fails with `Could not find any Python installation to use`

This is the most common build error on a fresh Proxmox VM. It happens during `docker compose up -d --build` at the `[builder 4/6] RUN npm ci` step.

**Root cause:** `better-sqlite3` is a native Node module. On Alpine Linux with Node 20.20.2, no prebuilt binary is available, so it falls back to compiling from source via `node-gyp`. `node-gyp` requires `python3`, `make`, and `g++`. If those build tools are missing from the Docker builder stage, the install fails.

**Important:** You do **not** need to install Python on the Proxmox host. The build tools must live inside the Docker image. The `Dockerfile` already installs them in the builder stage with:
```dockerfile
RUN apk add --no-cache python3 make g++
```

If you still see this error, make sure your `Dockerfile`'s builder stage contains that line **before** `RUN npm ci`. Then rebuild with no cache:
```bash
docker compose build --no-cache
docker compose up -d
```

### Build runs out of memory (OOM) on a small VM

The Next.js build can be memory-hungry. If the build is killed with exit code 137 or you see `Killed` in the logs, either:
- Increase the VM RAM to at least 2GB (recommended), or
- Use **Method 3** (build the image on your Windows machine and transfer it), so the VM doesn't have to build at all.

### `better-sqlite3` native module errors at runtime

If the container starts but the app crashes with errors like `Could not locate the bindings file` or `Module did not self-register`, the native binary was likely built for a different architecture. Rebuild cleanly:
```bash
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Port 3000 already in use

If `docker compose up` fails because port 3000 is taken, either stop the conflicting service or remap the port in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # access via http://VM_IP:3001
```

### Login returns to the sign-in page or stays on “Signing in”

When the app is opened directly with `http://VM_IP:3000`, the browser will not
store a cookie marked `Secure`. Add the following line to `/opt/recipepromax/.env`
(or `~/recipepromax/.env` if that is where you deployed it), then recreate the
container:
```bash
echo 'SESSION_COOKIE_SECURE=false' >> .env
docker compose up -d --force-recreate
```

This setting is appropriate only for a trusted private LAN over plain HTTP. If
you configure the Nginx + HTTPS setup above, remove the line or set it to `true`.

Also confirm that Docker received the expected variables without printing their
secret values:
```bash
docker compose exec recipepromax sh -c 'test -n "$APP_PASSWORD" && echo APP_PASSWORD=set || echo APP_PASSWORD=missing; test -n "$SESSION_SECRET" && echo SESSION_SECRET=set || echo SESSION_SECRET=missing'
```

If the button remains on **“Signing in...”**, the browser is waiting for the
login API response rather than rejecting the password. Test that endpoint from
inside the container, using the configured password without displaying it:
```bash
docker compose exec recipepromax sh -c 'wget -S -O /dev/null --post-data="{\"password\":\"$APP_PASSWORD\"}" --header="Content-Type: application/json" http://127.0.0.1:3000/api/auth/login'
```

It should return `HTTP/1.1 200 OK` and a `Set-Cookie` response header. If it
does not, capture the application error immediately after one browser login
attempt:
```bash
docker compose logs --tail=100 recipepromax
```

After changing `SESSION_COOKIE_SECURE`, confirm that Compose passed the value
to the container and clear the existing site cookies (or use a private window)
before signing in again:
```bash
docker compose exec recipepromax sh -c 'echo "SESSION_COOKIE_SECURE=${SESSION_COOKIE_SECURE:-unset}"'
```


