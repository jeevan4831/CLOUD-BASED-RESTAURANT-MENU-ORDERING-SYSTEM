# Cloud-Based Restaurant Menu & Ordering System

**Brand:** Kaveri Spice Pavilion  
**Student:** Jeevan M.S.  
**USN:** 4MH24CA020  
**College:** Maharaja Institute of Technology Mysore  
**Course:** 5th Semester Cloud Computing — Mini Project  
**Target Cloud Environment:** OpenStack DevStack Ubuntu Virtual Machine (Apache2 / Nginx Static Hosting)

---

## 1. Project Overview

**Kaveri Spice Pavilion** is a responsive, zero-dependency static web application built exclusively with **HTML5**, **CSS3**, and **vanilla JavaScript**. It models a modern cloud-hosted restaurant menu and digital ordering interface where customers can browse 10 Indian dishes priced in Indian Rupees (`₹`), filter by category or dietary preference, manage their order cart in real time, validate checkout inputs, confirm their order, and print a clean GST tax invoice.

Because the application is completely self-contained (local food images, system typography, and client-side state with `localStorage` persistence), it requires **no external APIs, no Node.js runtime, no database server, and no container orchestrator**, making it ideal for static hosting on a single Ubuntu VM inside OpenStack DevStack.

---

## 2. Project Structure

```text
Restaurant_Cloud_Project/
├── index.html                        # Semantic HTML5 markup, menu workspace, cart panel & printable bill modal
├── style.css                         # Responsive CSS3 layout, design tokens, and @media print invoice styling
├── script.js                         # 10-item menu catalog, cart engine, INR/GST math, form validation & bill modal
├── assets/
│   └── images/                       # Local food images for all 10 dishes (zero external CDN dependency)
│       ├── paneer-tikka.jpg
│       ├── masala-dosa.jpg
│       ├── butter-chicken.jpg
│       ├── paneer-butter-masala.jpg
│       ├── hyderabadi-biryani.jpg
│       ├── garlic-naan.jpg
│       ├── chole-bhature.jpg
│       ├── chicken-65.jpg
│       ├── gulab-jamun.jpg
│       └── mango-lassi.jpg
├── deploy/
│   ├── kaveri-spice.conf             # Apache2 VirtualHost config (DocumentRoot /var/www/kaveri-spice)
│   └── deploy_ubuntu_apache.sh       # Automated Ubuntu Apache2 installation & deployment script
└── README.md                         # Project documentation, local run guide & OpenStack Ubuntu Apache guide
```

---

## 3. Implemented Features

1. **Responsive Restaurant Homepage & Navigation:** Sticky glassmorphic navbar, hero section with Chef's Highlight card, and mobile drawer menu.
2. **10 Curated Indian Menu Items (INR):** Every dish displays its local photograph, category badge, Veg/Non-Veg FSSAI indicator, description, and price in Indian Rupees (`₹`), with search, category tabs, and dietary filters.
3. **Interactive Shopping Cart:** Add dishes from cards or hero quick-add, increment/decrement quantities (`+`/`-`), remove individual items, or clear the cart with an inline confirmation prompt.
4. **Automatic Billing & GST Calculation:** Computes per-item totals (`price × qty`), items subtotal, 2.5% CGST, 2.5% SGST, optional delivery fee (`₹30` for Delivery, `₹0` for Dine-In/Takeaway), and final Grand Total.
5. **Empty Cart State:** Helpful empty-cart message with a quick jump back to the menu.
6. **Input Validation & Friendly Messages:** Validates customer name, 10-digit Indian mobile number, order-type-specific destination (Table Number for Dine-In, Pickup Slot for Takeaway, Street Address for Delivery), and cooking instructions length.
7. **Order Confirmation & Print-Friendly Bill:** Generates a unique Order ID (`KSP-YYYY-XXXX`), timestamp, itemized order summary table, and dedicated `@media print` stylesheet triggered via the **Print Bill** button.

---

## 4. Running Locally

### Option A: VS Code Live Server (Recommended for Development)
1. Open the `Restaurant_Cloud_Project` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`).
3. Right-click `index.html` and choose **Open with Live Server**.
4. The app opens in your browser (typically at `http://127.0.0.1:5500/`).

### Option B: Python Simple HTTP Server
From inside the project directory (`Restaurant_Cloud_Project`), run:

```bash
# Python 3
python -m http.server 8000
```

*(On Linux/macOS if `python` points to Python 2, use `python3 -m http.server 8000`.)*

Then open `http://localhost:8000` in your browser.

---

## 5. OpenStack DevStack Ubuntu VM Deployment (Apache2 · `/var/www/kaveri-spice`)

> **Important:** The commands below target an external OpenStack DevStack Ubuntu Virtual Machine and must be executed from your Windows workstation and inside your Ubuntu VM.

### Step 1: Configure OpenStack Security Group Rules
In the OpenStack Horizon dashboard (or CLI) for your Ubuntu VM, add **Ingress (Inbound)** rules to the instance's Security Group:

| Protocol | Port | Direction | Source CIDR | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| **TCP** | `22` | Ingress | `0.0.0.0/0` *(or your IP)* | SSH access & Windows SCP file transfer |
| **TCP** | `80` | Ingress | `0.0.0.0/0` | Public HTTP access to Kaveri Spice Pavilion on Apache2 |

Confirm your Ubuntu VM has an attached **Floating IP** (`<VM_FLOATING_IP>`).

---

### Step 2: Upload Project Files From Windows via SCP
Open **PowerShell** or **Command Prompt** on Windows inside `D:\Restaurant_Cloud_Project`:

```powershell
cd D:\Restaurant_Cloud_Project
```

First create the staging directory on the Ubuntu VM, then upload the static files and `deploy/` folder:

**Using an SSH private key (`.pem`):**
```powershell
ssh -i "<PATH_TO_KEY.pem>" <VM_USER>@<VM_FLOATING_IP> "mkdir -p ~/restaurant-site"
scp -i "<PATH_TO_KEY.pem>" -r index.html style.css script.js assets deploy <VM_USER>@<VM_FLOATING_IP>:~/restaurant-site/
```

**Or using password authentication (no key file):**
```powershell
ssh <VM_USER>@<VM_FLOATING_IP> "mkdir -p ~/restaurant-site"
scp -r index.html style.css script.js assets deploy <VM_USER>@<VM_FLOATING_IP>:~/restaurant-site/
```

> Replace `<PATH_TO_KEY.pem>` (e.g., `C:\Users\<YourName>\Downloads\devstack-key.pem`), `<VM_USER>` (typically `ubuntu`), and `<VM_FLOATING_IP>` (e.g., `172.24.4.55`) with your OpenStack VM values.

---

### Step 3: Run the Automated Apache Deployment Script on Ubuntu
Connect to your Ubuntu VM via SSH:

```bash
ssh -i "<PATH_TO_KEY.pem>" <VM_USER>@<VM_FLOATING_IP>
```

Navigate to the uploaded folder, convert Windows CRLF (`\r\n`) line endings to Unix LF (`\n`), and execute `deploy/deploy_ubuntu_apache.sh`:

```bash
cd ~/restaurant-site
sed -i 's/\r$//' deploy/deploy_ubuntu_apache.sh deploy/kaveri-spice.conf
chmod +x deploy/deploy_ubuntu_apache.sh
sudo ./deploy/deploy_ubuntu_apache.sh
sudo systemctl restart apache2
```

**What `deploy/deploy_ubuntu_apache.sh` + `deploy/kaveri-spice.conf` perform automatically:**
1. Installs `apache2` (`apt-get update && apt-get install -y apache2`).
2. Copies `index.html`, `style.css`, `script.js`, and `assets/` into **`/var/www/kaveri-spice`** and applies `www-data:www-data` ownership (`755` directories, `644` files).
3. Enables Apache modules `headers`, `expires`, and `deflate`.
4. Installs `/etc/apache2/sites-available/kaveri-spice.conf` (with `Options -Indexes`, security headers, Gzip compression, and caching), disables `000-default.conf`, and enables `kaveri-spice.conf`.
5. Permits `'Apache'` through `ufw` if UFW is active, validates syntax via `apache2ctl configtest`, enables Apache at boot, and reloads the service.

*(Optional)* If you bind a domain or want `ServerName` set to your Floating IP in `/etc/apache2/sites-available/kaveri-spice.conf`, update `ServerName kaveri-spice.local` and run `sudo systemctl reload apache2`.

---

### Step 4: Verify Deployment on the Ubuntu VM & Browser
Run these checks over SSH on the Ubuntu VM:

```bash
# 1. Confirm Apache2 service is active
sudo systemctl status apache2 --no-pager

# 2. Confirm active VirtualHost points to /var/www/kaveri-spice
sudo apache2ctl -S

# 3. Verify deployed files exist under /var/www/kaveri-spice
ls -la /var/www/kaveri-spice /var/www/kaveri-spice/assets/images

# 4. Probe HTTP 200 locally on the VM for HTML, CSS, JS, and a sample image
curl -I http://localhost/
curl -I http://localhost/style.css
curl -I http://localhost/script.js
curl -I http://localhost/assets/images/hyderabadi-biryani.jpg
```

Finally, open your browser and test:
```text
http://<VM_FLOATING_IP>/
```

---

## 6. Checking Apache Logs & Troubleshooting

### Log Inspection Commands (Ubuntu VM)
`kaveri-spice.conf` writes dedicated VirtualHost logs to `${APACHE_LOG_DIR}` (`/var/log/apache2`):

```bash
# View recent errors for Kaveri Spice Pavilion
sudo tail -n 50 /var/log/apache2/kaveri-spice-error.log

# Follow live HTTP access requests
sudo tail -f /var/log/apache2/kaveri-spice-access.log

# Check system-wide Apache / systemd service logs
sudo journalctl -u apache2 -n 50 --no-pager
```

### Common Troubleshooting Scenarios

| Symptom | Cause | Resolution |
| :--- | :--- | :--- |
| **`/usr/bin/env: 'bash\r': No such file or directory`** | Windows CRLF line endings in `.sh` | Run `sed -i 's/\r$//' deploy/deploy_ubuntu_apache.sh deploy/kaveri-spice.conf` before executing |
| **Site times out at `http://<VM_FLOATING_IP>/` (`curl localhost` works)** | Port `80` blocked externally | Add Ingress rule for **TCP `80`** (`0.0.0.0/0`) in OpenStack Security Group and run `sudo ufw allow 'Apache'` |
| **SSH / SCP times out** | Port `22` blocked or wrong Floating IP | Verify **TCP `22`** in OpenStack Security Group and confirm `<VM_FLOATING_IP>` & `<VM_USER>` |
| **`403 Forbidden`** | Wrong permissions or `000-default` conflict | Ensure `sudo chown -R www-data:www-data /var/www/kaveri-spice`, `chmod 755` dirs / `644` files, and `sudo a2dissite 000-default.conf && sudo a2ensite kaveri-spice.conf && sudo systemctl reload apache2` |
| **Default Apache Ubuntu page shows instead of Kaveri Spice** | `000-default.conf` still enabled | Run `sudo a2dissite 000-default.conf && sudo a2ensite kaveri-spice.conf && sudo systemctl reload apache2` |
| **`404 Not Found` on dish images** | `assets/` not copied cleanly | Verify `/var/www/kaveri-spice/assets/images/*.jpg` exists with exact lowercase filenames |

---

## 7. Deployment Checklist

### Pre-Deployment (Local Windows Verification)
- [ ] Confirm `index.html`, `style.css`, `script.js`, all 10 files in `assets/images/`, and `deploy/` (`kaveri-spice.conf`, `deploy_ubuntu_apache.sh`) are present.
- [ ] Confirm zero external CDN dependencies (site works fully from local files).
- [ ] Test menu filtering, cart quantity `+`/`-`, GST calculation (`2.5%` CGST + `2.5%` SGST + `₹30` Delivery), checkout validation, and **Print Bill** locally.

### Cloud Infrastructure & Upload (OpenStack DevStack)
- [ ] Ubuntu VM is running in OpenStack DevStack with an assigned `<VM_FLOATING_IP>`.
- [ ] OpenStack Security Group allows inbound **TCP `22`** (SSH/SCP) and **TCP `80`** (HTTP).
- [ ] Uploaded `index.html`, `style.css`, `script.js`, `assets/`, and `deploy/` via `scp` to `~/restaurant-site/`.

### Ubuntu Apache Setup & Verification
- [ ] Stripped Windows `\r` line endings (`sed -i 's/\r$//' ...`) and ran `sudo ./deploy/deploy_ubuntu_apache.sh`.
- [ ] `sudo apache2ctl configtest` returns `Syntax OK` and `sudo systemctl status apache2` shows `active (running)`.
- [ ] `sudo apache2ctl -S` confirms `kaveri-spice.conf` serves `/var/www/kaveri-spice` on port `80`.
- [ ] `curl -I http://localhost/` and `curl -I http://localhost/assets/images/hyderabadi-biryani.jpg` return `HTTP/1.1 200 OK`.
- [ ] Loaded `http://<VM_FLOATING_IP>/` in a browser: all 10 dish images render, cart + GST totals work, and **Print Bill** formats cleanly.
- [ ] Checked `/var/log/apache2/kaveri-spice-error.log` for any unexpected 404 or permission errors.
