# InsureFlow - AI Agent Platform

## Quick Start

**Terminal 1 - Orchestrator:**
```powershell
cd "D:\Full code\InsureFlow_Orchestrator"; python main.py
```

**Terminal 2 - AI Agent:**
```powershell
cd "D:\Full code\AI Agent\InsureFlow_AI_Agent"; python main.py
```

**Terminal 3 - Frontend:**
```powershell
cd "D:\Full code\frontend"; npm run dev
```

Then open http://localhost:3000 | Login: `admin` / `admin@123`

## API Endpoints

| Service | Port | Endpoint |
|---------|------|---------|
| Orchestrator | 5050 | `/voice` (POST), `/media-stream` (WS), `/transcript-stream` (WS) |
| AI Agent | 5051 | `/transcript-stream` (WS) |
| Frontend | 3000 | `/` (Login), `/dashboard` |

## Testing with Real Call

1. **Get Twilio account** at twilio.com

2. **Update** `InsureFlow_Orchestrator/.env`:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
   TARGET_PHONE_NUMBER=+your_number
   ```

3. **Expose local server:**
   ```powershell
   ngrok http 5050
   ```

4. **Configure Twilio:** Console → Phone Number → Voice webhook → `https://your-ngrok-url.io/voice`

5. **Make a call** to your Twilio number

## Project Structure
```
D:\Full code\
├── InsureFlow_Orchestrator/   # Handles Twilio calls & transcription
│   ├── main.py
│   └── services/
├── AI Agent/InsureFlow_AI_Agent/  # AI processing
│   ├── main.py
│   ├── core/
│   ├── engine/
│   └── nlu/
└── frontend/                # Next.js dashboard
    └── src/app/
```

## Tech Stack
- **Orchestrator:** FastAPI, Twilio, Deepgram
- **AI Agent:** FastAPI, OpenAI, Pinecone, Redis
- **Frontend:** Next.js, Tailwind CSS, WebSocket

---

# Deployment Guide

## Deploy on VPS (DigitalOcean, Linode, AWS Lightsail)

### 1. Server Setup
```bash
# SSH into your VPS
ssh root@your-vps-ip

# Update and install dependencies
apt update && apt upgrade -y
apt install -y python3 python3-pip nginx git

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

### 2. Clone Project
```bash
cd /opt
git clone your-repo-url insureflow
cd insureflow
```

### 3. Setup Orchestrator
```bash
cd InsureFlow_Orchestrator
pip3 install -r requirements.txt

# Create systemd service
cat > /etc/systemd/system/orchestrator.service << EOF
[Unit]
Description=InsureFlow Orchestrator
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/insureflow/InsureFlow_Orchestrator
ExecStart=/usr/bin/python3 main.py
Restart=always

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable orchestrator
systemctl start orchestrator
```

### 4. Setup AI Agent
```bash
cd /opt/insureflow/AI\ Agent/InsureFlow_AI_Agent
pip3 install -r requirements.txt

# Create systemd service
cat > /etc/systemd/system/ai-agent.service << EOF
[Unit]
Description=InsureFlow AI Agent
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/insureflow/AI\ Agent/InsureFlow_AI_Agent
ExecStart=/usr/bin/python3 main.py
Restart=always

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable ai-agent
systemctl start ai-agent
```

### 5. Build & Setup Frontend
```bash
cd /opt/insureflow/frontend
npm install
npm run build

# Update NEXT_PUBLIC_WS_URL in .env.local
echo "NEXT_PUBLIC_WS_URL=ws://your-vps-ip:5051/transcript-stream" > .env.local
```

### 6. Setup Nginx
```bash
cat > /etc/nginx/sites-available/insureflow << EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /opt/insureflow/frontend/.next;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

ln -s /etc/nginx/sites-available/insureflow /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 7. Open Ports
```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 5050/tcp
ufw allow 5051/tcp
```

---

## Deploy on AWS (EC2)

### 1. Launch EC2 Instance
- Go to AWS Console → EC2 → Launch Instance
- Choose **Ubuntu 22.04** (Free tier eligible: t2.micro)
- Create key pair and download it
- Configure Security Group:
  - SSH (22) - Your IP
  - HTTP (80) - Anywhere
  - HTTPS (443) - Anywhere
  - Custom TCP (5050) - Anywhere
  - Custom TCP (5051) - Anywhere

### 2. Connect to Instance
```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

### 3. Install Dependencies
```bash
sudo apt update
sudo apt install -y python3 python3-pip nginx git nodejs npm

# Install Python dependencies
cd /opt
sudo mkdir insureflow
cd insureflow
```

### 4. Upload Files (from local)
```powershell
# Using SCP (PowerShell)
scp -i "your-key.pem" -r D:\Full code\* ubuntu@your-ec2-ip:/opt/insureflow/
```

### 5. Setup Services (same as VPS)
```bash
# Follow VPS steps 3-7
```

### 6. Configure Domain (Optional)
- Route 53 → Create hosted zone
- Create A record pointing to EC2 IP
- Use AWS Certificate Manager for HTTPS

### 7. Setup PM2 for Node (Alternative to systemd)
```bash
sudo npm install -g pm2
cd /opt/insureflow/frontend
pm2 start npm --name "frontend" -- run start
pm2 save
pm2 startup
```

---

## Production Checklist

- [ ] Update `.env` files with production API keys
- [ ] Enable HTTPS with SSL certificate
- [ ] Configure firewall rules
- [ ] Setup monitoring (optional: PM2, Datadog)
- [ ] Setup backups for Redis data
- [ ] Configure domain DNS
- [ ] Update Twilio webhook to production URL
