#!/usr/bin/env bash
# Deploy Kaveri Spice Pavilion static site to Apache2 on an Ubuntu VM (OpenStack DevStack)
# Run on the Ubuntu VM from inside the uploaded Restaurant_Cloud_Project directory:
#   chmod +x deploy/deploy_ubuntu_apache.sh
#   sudo ./deploy/deploy_ubuntu_apache.sh

set -euo pipefail

APP_ROOT="/var/www/kaveri-spice"
VHOST_CONF="/etc/apache2/sites-available/kaveri-spice.conf"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

echo "[1/6] Installing Apache2 if missing..."
apt-get update -y
apt-get install -y apache2

echo "[2/6] Copying static website files to ${APP_ROOT}..."
mkdir -p "${APP_ROOT}"
cp "${PROJECT_DIR}/index.html" "${APP_ROOT}/index.html"
cp "${PROJECT_DIR}/style.css" "${APP_ROOT}/style.css"
cp "${PROJECT_DIR}/script.js" "${APP_ROOT}/script.js"
rm -rf "${APP_ROOT}/assets"
cp -r "${PROJECT_DIR}/assets" "${APP_ROOT}/assets"

chown -R www-data:www-data "${APP_ROOT}"
find "${APP_ROOT}" -type d -exec chmod 755 {} \;
find "${APP_ROOT}" -type f -exec chmod 644 {} \;

echo "[3/6] Enabling required Apache modules (headers, expires, deflate)..."
a2enmod headers expires deflate

echo "[4/6] Configuring Apache VirtualHost..."
cp "${SCRIPT_DIR}/kaveri-spice.conf" "${VHOST_CONF}"
a2dissite 000-default.conf >/dev/null 2>&1 || true
a2ensite kaveri-spice.conf

echo "[5/6] Opening UFW firewall for Apache HTTP (if UFW is enabled)..."
if command -v ufw >/dev/null 2>&1 && ufw status | grep -qi "Status: active"; then
    ufw allow 'Apache'
fi

echo "[6/6] Validating Apache configuration and reloading service..."
apache2ctl configtest
systemctl enable apache2
systemctl reload apache2

echo "Local Apache deployment prepared on this Ubuntu VM."
echo "Reminder: Ensure your OpenStack Security Group allows inbound TCP port 80 (HTTP)."
