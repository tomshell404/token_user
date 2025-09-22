# 🚀 XAMPP Setup - Step by Step Guide

## Step 1: Download and Install XAMPP

### Windows:
1. Go to https://www.apachefriends.org/download.html
2. Download XAMPP for Windows (latest version)
3. Run the installer as Administrator
4. Install to default location: `C:\xampp`

### Mac:
1. Download XAMPP for macOS
2. Open the `.dmg` file and drag XAMPP to Applications
3. Install to: `/Applications/XAMPP`

### Linux:
1. Download XAMPP for Linux
2. Make executable: `chmod +x xampp-linux-*-installer.run`
3. Run: `sudo ./xampp-linux-*-installer.run`

## Step 2: Start XAMPP Services

1. **Open XAMPP Control Panel**
   - Windows: Start Menu → XAMPP → XAMPP Control Panel
   - Mac: Applications → XAMPP → XAMPP Control Panel
   - Linux: `sudo /opt/lampp/manager-linux-x64.run`

2. **Start Required Services**
   - Click "Start" next to **Apache** (should show green "Running")
   - Click "Start" next to **MySQL** (should show green "Running")

3. **Verify Services**
   - Apache should be running on port 80
   - MySQL should be running on port 3306
   - If ports are busy, configure different ports in XAMPP config

## Step 3: Copy Project Files

1. **Locate XAMPP htdocs folder:**
   - Windows: `C:\xampp\htdocs\`
   - Mac: `/Applications/XAMPP/htdocs/`
   - Linux: `/opt/lampp/htdocs/`

2. **Create project folder:**
   ```bash
   mkdir htdocs/token-trade-clone
   ```

3. **Copy backend files:**
   - Copy the entire `backend` folder from your project
   - Paste it into `htdocs/token-trade-clone/backend`

4. **Verify structure:**
   ```
   htdocs/
   └── token-trade-clone/
       └── backend/
           ├── api/
           ├── config/
           ├── database/
           ├── models/
           ├── setup-database.php
           ├── test-connection.php
           └── test-registration.php
   ```

## Step 4: Setup Database

### Option A: Automated Setup (Recommended)
1. Open browser and go to: `http://localhost/token-trade-clone/backend/setup-database.php`
2. This will automatically create the database and tables
3. Follow the on-screen instructions

### Option B: Manual Setup
1. Open browser and go to: `http://localhost/phpmyadmin`
2. Click "New" to create database
3. Name: `token_trade_db`
4. Click "Create"
5. Select the database
6. Click "SQL" tab
7. Copy contents of `backend/database/schema.sql`
8. Paste and click "Go"

## Step 5: Test Database Connection

1. **Test Connection:**
   - Go to: `http://localhost/token-trade-clone/backend/test-connection.php`
   - Should show: "Database connection successful!"

2. **Expected Response:**
   ```json
   {
     "status": "success",
     "message": "Database connection successful!",
     "users_count": "1",
     "database": "token_trade_db"
   }
   ```

## Step 6: Test Authentication APIs

1. **Test Registration:**
   - Go to: `http://localhost/token-trade-clone/backend/test-registration.php`
   - Fill in test data (or click "Fill Test Data")
   - Click "Test Registration"
   - Should create user and return session token

2. **Test Login:**
   - Use the same credentials from registration
   - Should return user data and new session token

3. **Test Session Validation:**
   - Should validate the session token and return user info

## Step 7: Configure Frontend

1. **Update API URL in your frontend:**
   ```typescript
   // In src/services/authService.ts
   const API_BASE_URL = 'http://localhost/token-trade-clone/backend/api';
   ```

2. **Start Frontend Development Server:**
   ```bash
   bun run dev
   ```

3. **Test Full Integration:**
   - Open: `http://localhost:3000`
   - Click "Log in" button
   - Try registering a new account
   - Should work with real database now!

## Step 8: Troubleshooting

### Common Issues:

**❌ Apache won't start:**
- Port 80 might be busy (Skype, IIS, etc.)
- Change Apache port in XAMPP config to 8080
- Access via: `http://localhost:8080`

**❌ MySQL won't start:**
- Port 3306 might be busy
- Stop other MySQL services
- Or change MySQL port in XAMPP config

**❌ Database connection failed:**
- Check MySQL is running in XAMPP
- Verify database name: `token_trade_db`
- Check credentials in `backend/config/database.php`

**❌ API returns 404:**
- Verify backend files are in correct XAMPP path
- Check `.htaccess` file exists
- Ensure Apache mod_rewrite is enabled

**❌ CORS errors:**
- Check `.htaccess` CORS headers
- Verify frontend API URL is correct
- Clear browser cache

### Enable Required PHP Extensions:

1. **Windows/Mac:**
   - Open XAMPP Control Panel
   - Click "Config" next to Apache
   - Select "PHP (php.ini)"
   - Uncomment these lines:
     ```ini
     extension=pdo_mysql
     extension=openssl
     ```

2. **Linux:**
   ```bash
   sudo nano /opt/lampp/etc/php.ini
   ```

## Step 9: Verify Complete Setup

### ✅ Checklist:
- [ ] XAMPP Apache and MySQL services running
- [ ] Database `token_trade_db` created with all tables
- [ ] Backend files copied to htdocs
- [ ] Database connection test passes
- [ ] Registration API test passes
- [ ] Login API test passes
- [ ] Session validation test passes
- [ ] Frontend connects to backend successfully
- [ ] Can register new users through frontend
- [ ] Can login through frontend
- [ ] User data persists in database

### 🎉 Success Indicators:
1. `http://localhost/token-trade-clone/backend/test-connection.php` shows success
2. `http://localhost/token-trade-clone/backend/test-registration.php` works
3. Frontend registration/login works without errors
4. User data appears in phpMyAdmin users table
5. Session tokens are created and validated

## Step 10: Next Steps

Once everything is working:
1. Test the complete user flow (register → login → logout)
2. Check user data in phpMyAdmin
3. Test session persistence (refresh browser)
4. Try different user accounts
5. Verify error handling (wrong password, duplicate email)

**🔐 Default Admin Account:**
- Email: `admin@tokentrade.com`
- Password: `admin123`
- Balance: 10,000.00 USDT

Your Token Trade platform now has professional MySQL authentication! 🚀
