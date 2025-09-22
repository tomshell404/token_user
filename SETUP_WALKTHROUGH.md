# 🚀 XAMPP Setup Walkthrough - Follow Along

## Phase 1: Download and Install XAMPP

### Step 1.1: Download XAMPP
1. **Go to:** https://www.apachefriends.org/download.html
2. **Choose your operating system:**
   - **Windows:** Download "XAMPP for Windows"
   - **Mac:** Download "XAMPP for macOS"
   - **Linux:** Download "XAMPP for Linux"
3. **Download the latest version** (PHP 8.x recommended)

### Step 1.2: Install XAMPP

**For Windows:**
1. Run the downloaded `.exe` file **as Administrator**
2. Choose installation directory: `C:\xampp` (recommended)
3. Select components to install:
   - ✅ Apache
   - ✅ MySQL
   - ✅ PHP
   - ✅ phpMyAdmin
4. Complete the installation

**For Mac:**
1. Open the downloaded `.dmg` file
2. Drag XAMPP to Applications folder
3. Installation path will be: `/Applications/XAMPP`

**For Linux:**
1. Make the installer executable: `chmod +x xampp-linux-*-installer.run`
2. Run as root: `sudo ./xampp-linux-*-installer.run`
3. Installation path will be: `/opt/lampp`

### Step 1.3: Launch XAMPP Control Panel

**Windows:** Start Menu → XAMPP → XAMPP Control Panel
**Mac:** Applications → XAMPP → XAMPP Control Panel
**Linux:** `sudo /opt/lampp/manager-linux-x64.run`

### Step 1.4: Start Services
1. **Start Apache:**
   - Click "Start" button next to Apache
   - Status should show green "Running"
   - Port should be 80 (or 8080 if 80 is busy)

2. **Start MySQL:**
   - Click "Start" button next to MySQL
   - Status should show green "Running"
   - Port should be 3306

### ✅ **Verification Step 1:**
- Open browser and go to: `http://localhost`
- You should see the XAMPP welcome page
- If using port 8080: `http://localhost:8080`

---

## Phase 2: Copy Backend Files

### Step 2.1: Locate XAMPP htdocs Directory

**Find your htdocs folder:**
- **Windows:** `C:\xampp\htdocs\`
- **Mac:** `/Applications/XAMPP/htdocs/`
- **Linux:** `/opt/lampp/htdocs/`

### Step 2.2: Create Project Directory
1. Navigate to the htdocs folder
2. Create a new folder called: `token-trade-clone`
3. Full path should be: `[XAMPP]/htdocs/token-trade-clone/`

### Step 2.3: Copy Backend Files
1. **From your project directory:** Copy the entire `backend` folder
2. **Paste it into:** `[XAMPP]/htdocs/token-trade-clone/backend/`

### Step 2.4: Verify File Structure
Your structure should look like this:
```
htdocs/
└── token-trade-clone/
    └── backend/
        ├── api/
        │   └── auth/
        │       ├── register.php
        │       ├── login.php
        │       ├── logout.php
        │       └── validate.php
        ├── config/
        │   └── database.php
        ├── database/
        │   └── schema.sql
        ├── models/
        │   └── User.php
        ├── .htaccess
        ├── setup-database.php
        ├── test-connection.php
        └── test-registration.php
```

### ✅ **Verification Step 2:**
- Open browser and go to: `http://localhost/token-trade-clone/backend/`
- You should see a directory listing or an index page
- If you get 404, check the folder path and Apache status

---

## Phase 3: Run Automated Database Setup

### Step 3.1: Access Setup Script
- Open browser and go to: `http://localhost/token-trade-clone/backend/setup-database.php`

### Step 3.2: Expected Setup Results
You should see output like this:
```
✅ Connected to MySQL server
✅ Database 'token_trade_db' created
✅ Database schema created successfully
✅ Table 'users' exists
✅ Table 'user_sessions' exists
✅ Table 'portfolios' exists
✅ Table 'transactions' exists
✅ Table 'user_favorites' exists
✅ Admin user exists (admin@tokentrade.com / admin123)
🎉 Database setup completed successfully!
```

### Step 3.3: Troubleshoot Setup Issues

**❌ If you see "Connection error":**
1. Check MySQL is running in XAMPP Control Panel
2. Restart MySQL service
3. Verify port 3306 is not blocked

**❌ If you see "Permission denied":**
1. Check file permissions on backend folder
2. Run XAMPP as administrator (Windows)
3. Check folder ownership (Linux/Mac)

### ✅ **Verification Step 3:**
- Setup script shows all green checkmarks
- No error messages displayed
- All 5 tables created successfully

---

## Phase 4: Test Database Connection

### Step 4.1: Test Connection Script
- Go to: `http://localhost/token-trade-clone/backend/test-connection.php`

### Step 4.2: Expected Response
You should see JSON output like:
```json
{
  "status": "success",
  "message": "Database connection successful!",
  "users_count": "1",
  "database": "token_trade_db",
  "timestamp": "2024-XX-XX XX:XX:XX"
}
```

### ✅ **Verification Step 4:**
- Status shows "success"
- Users count is "1" (admin user)
- No error messages

---

## Phase 5: Test Authentication APIs

### Step 5.1: Open API Testing Interface
- Go to: `http://localhost/token-trade-clone/backend/test-registration.php`

### Step 5.2: Test User Registration
1. **Fill Test Data:**
   - Click "Fill Test Data" button
   - Form should populate with test values

2. **Submit Registration:**
   - Click "Test Registration" button
   - Wait for response (should be quick)

### Step 5.3: Expected Registration Response
```json
{
  "message": "User registered successfully.",
  "user": {
    "id": 2,
    "email": "test@example.com",
    "full_name": "Test User",
    "balance": "100.00"
  },
  "session_token": "abc123..."
}
```

### Step 5.4: Test Login
1. Click "Test Login with These Credentials" button
2. Should return success with session token

### Step 5.5: Test Session Validation
1. Click "Test Session Validation" button
2. Should validate the session and return user data

### ✅ **Verification Step 5:**
- Registration creates new user successfully
- Login works with correct credentials
- Session validation passes
- All tests show green success messages

---

## Phase 6: Verify Database Integration

### Step 6.1: Check Database via phpMyAdmin
1. **Open phpMyAdmin:** `http://localhost/phpmyadmin`
2. **Select database:** Click on `token_trade_db`
3. **Check tables:** You should see 5 tables

### Step 6.2: Verify User Data
1. **Click on `users` table**
2. **Browse data:** Should show 2 users:
   - Admin user (ID: 1)
   - Test user (ID: 2)
3. **Check passwords:** Should be hashed (starting with `$2y$`)

### Step 6.3: Check Session Data
1. **Click on `user_sessions` table**
2. **Should show:** Active session records
3. **Verify:** Session tokens are long random strings

### ✅ **Verification Step 6:**
- All 5 tables exist and contain data
- User passwords are properly hashed
- Session records are created
- Test user data matches registration

---

## Phase 7: Test Frontend Integration

### Step 7.1: Configure Frontend API URL
Your frontend is already configured to use:
```
http://localhost/token-trade-clone/backend/api
```

**If you used a different folder name or port, update:**
`src/services/authService.ts` line 7

### Step 7.2: Start Frontend Development Server
In your project terminal:
```bash
bun run dev
```

### Step 7.3: Test Complete User Flow
1. **Open:** `http://localhost:3000`
2. **Click:** "Log in" button
3. **Test Registration:**
   - Click "Sign up" tab
   - Fill in a NEW email address
   - Complete registration form
   - Click "Create Account"
4. **Verify Success:**
   - Should see success notification
   - User should be logged in
   - User name should appear in interface

### Step 7.4: Test Login/Logout
1. **Logout:** Find logout option and click it
2. **Login:** Use same credentials to log back in
3. **Verify:** Session persists across browser refreshes

### ✅ **Verification Step 7:**
- Frontend connects to backend successfully
- User registration works through UI
- Login/logout functionality works
- No errors in browser console
- User data persists in database

---

## 🎉 Success Checklist

**Your setup is complete when you can check ALL of these:**

- [ ] XAMPP Control Panel shows Apache and MySQL running
- [ ] `http://localhost` shows XAMPP welcome page
- [ ] Backend files accessible at `http://localhost/token-trade-clone/backend/`
- [ ] Database setup script shows all green checkmarks
- [ ] Database connection test returns success JSON
- [ ] API registration test creates new users
- [ ] phpMyAdmin shows `token_trade_db` with 5 tables
- [ ] Frontend development server runs without errors
- [ ] Complete user registration works through frontend
- [ ] Login/logout works through frontend
- [ ] User data appears in database tables
- [ ] No JavaScript errors in browser console

## 🆘 Getting Help

**If any step fails:**
1. Check the detailed troubleshooting in `XAMPP_TESTING_CHECKLIST.md`
2. Verify all services are running in XAMPP
3. Check file paths and permissions
4. Look for error messages and match them to solutions in guides

## 🎯 Next Steps After Successful Setup

Once everything is working:
1. ✅ Your authentication system is now professional-grade
2. ✅ User data persists in MySQL database
3. ✅ Ready to add more features like portfolio management
4. ✅ Can deploy to production servers

**Congratulations! You've successfully converted from localStorage to MySQL!** 🚀
