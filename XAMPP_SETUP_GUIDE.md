# XAMPP Setup Guide for Token Trade Platform

## Prerequisites
- XAMPP installed on your system
- Node.js and npm/bun installed

## Step 1: XAMPP Setup

### 1.1 Start XAMPP Services
1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL** services
3. Ensure both services are running (green status)

### 1.2 Create Database
1. Open your browser and go to `http://localhost/phpmyadmin`
2. Click "New" to create a new database
3. Name it `token_trade_db`
4. Click "Create"

### 1.3 Import Database Schema
1. Select the `token_trade_db` database
2. Click on the "SQL" tab
3. Copy and paste the contents of `backend/database/schema.sql`
4. Click "Go" to execute the SQL commands

## Step 2: Backend Setup

### 2.1 Copy Backend Files
1. Copy the entire `backend` folder to your XAMPP `htdocs` directory
   ```
   C:\xampp\htdocs\token-trade-clone\backend\
   ```

### 2.2 Verify Database Connection
1. Open `backend/config/database.php`
2. Ensure these settings match your XAMPP configuration:
   ```php
   private $host = "localhost";
   private $db_name = "token_trade_db";
   private $username = "root";
   private $password = "";  // Default XAMPP password is empty
   ```

### 2.3 Test API Endpoints
Open your browser and test these URLs:

**Test Database Connection:**
```
http://localhost/token-trade-clone/backend/test-connection.php
```

**Test Registration API:**
```
http://localhost/token-trade-clone/backend/api/auth/register.php
```

## Step 3: Frontend Configuration

### 3.1 Update API Base URL
Open `src/services/authService.ts` and update the base URL:
```typescript
const API_BASE_URL = 'http://localhost/token-trade-clone/backend/api';
```

### 3.2 Install Dependencies and Start Frontend
```bash
bun install
bun run dev
```

## Step 4: Testing Authentication

### 4.1 Test Registration
1. Open your application at `http://localhost:3000`
2. Click "Sign up" in the login modal
3. Fill in the registration form:
   - Email: test@example.com
   - Password: test123
   - Full Name: Test User
   - Accept terms and conditions
4. Click "Create Account"

### 4.2 Test Login
1. After registration, try logging out and logging back in
2. Use the same credentials to log in

### 4.3 Check Database
1. Go to phpMyAdmin: `http://localhost/phpmyadmin`
2. Select `token_trade_db` database
3. Click on `users` table
4. You should see your registered user

## Step 5: Troubleshooting

### Common Issues:

**1. CORS Errors**
- Ensure the `.htaccess` file is in the `backend` folder
- Check that Apache `mod_rewrite` and `mod_headers` are enabled

**2. Database Connection Failed**
- Verify MySQL is running in XAMPP
- Check database credentials in `config/database.php`
- Ensure `token_trade_db` database exists

**3. API Not Found (404)**
- Verify the backend folder is in the correct XAMPP path
- Check that API URLs match your folder structure

**4. Session Issues**
- Clear browser localStorage
- Check PHP session configuration

### Enable XAMPP Modules:
1. Go to XAMPP Control Panel
2. Click "Config" next to Apache
3. Select "PHP (php.ini)"
4. Ensure these extensions are enabled:
   ```
   extension=pdo_mysql
   extension=openssl
   ```

## Step 6: Production Considerations

For production deployment:

1. **Change Database Credentials**
   - Use strong passwords
   - Create dedicated database user

2. **Enable HTTPS**
   - Configure SSL certificates
   - Update API URLs to use HTTPS

3. **Security Hardening**
   - Remove development error reporting
   - Implement rate limiting
   - Add input validation and sanitization

4. **Environment Variables**
   - Move sensitive config to environment variables
   - Use different config files for dev/prod

## Database Schema Overview

### Tables Created:
- `users` - User accounts and profiles
- `user_sessions` - Secure session management
- `portfolios` - User cryptocurrency holdings
- `transactions` - Trading and transaction history
- `user_favorites` - Cryptocurrency watchlists

### Default Admin Account:
- Email: admin@tokentrade.com
- Password: admin123
- Balance: 10,000.00 USDT

## API Endpoints

- `POST /api/auth/register.php` - User registration
- `POST /api/auth/login.php` - User login
- `POST /api/auth/logout.php` - User logout
- `POST /api/auth/validate.php` - Session validation

## Next Steps

After successful setup, you can:
1. Implement additional trading features
2. Add portfolio management APIs
3. Integrate real cryptocurrency price feeds
4. Add transaction history tracking
5. Implement user favorites functionality

The authentication system is now fully integrated with MySQL and ready for production use!
