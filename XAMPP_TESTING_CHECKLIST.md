# 🧪 XAMPP Testing Checklist

## Pre-Setup Verification

### ✅ XAMPP Installation Check
- [ ] XAMPP downloaded and installed
- [ ] XAMPP Control Panel opens successfully
- [ ] Apache service starts (green "Running" status)
- [ ] MySQL service starts (green "Running" status)
- [ ] No port conflicts (80 for Apache, 3306 for MySQL)

### ✅ File Structure Check
- [ ] Backend files copied to: `[XAMPP]/htdocs/token-trade-clone/backend/`
- [ ] Can access: `http://localhost/token-trade-clone/backend/`
- [ ] Files present:
  - [ ] `config/database.php`
  - [ ] `api/auth/register.php`
  - [ ] `api/auth/login.php`
  - [ ] `api/auth/logout.php`
  - [ ] `api/auth/validate.php`
  - [ ] `setup-database.php`
  - [ ] `test-connection.php`
  - [ ] `test-registration.php`

## Database Setup Tests

### ✅ Database Creation
- [ ] Open `http://localhost/phpmyadmin`
- [ ] phpMyAdmin loads successfully
- [ ] Can create new database
- [ ] Database `token_trade_db` exists

### ✅ Automated Setup Test
1. **Go to:** `http://localhost/token-trade-clone/backend/setup-database.php`
2. **Expected Result:**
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
3. **Check:**
   - [ ] All green checkmarks appear
   - [ ] No error messages
   - [ ] All 5 tables created

### ✅ Manual Database Verification
1. **In phpMyAdmin:**
   - [ ] Select `token_trade_db` database
   - [ ] 5 tables visible: `users`, `user_sessions`, `portfolios`, `transactions`, `user_favorites`
   - [ ] `users` table has 1 row (admin user)
   - [ ] Table structures match schema

## Connection Tests

### ✅ Database Connection Test
1. **Go to:** `http://localhost/token-trade-clone/backend/test-connection.php`
2. **Expected JSON Response:**
   ```json
   {
     "status": "success",
     "message": "Database connection successful!",
     "users_count": "1",
     "database": "token_trade_db",
     "timestamp": "2024-XX-XX XX:XX:XX"
   }
   ```
3. **Check:**
   - [ ] Status is "success"
   - [ ] Users count is "1"
   - [ ] No error messages

## API Endpoint Tests

### ✅ Registration API Test
1. **Go to:** `http://localhost/token-trade-clone/backend/test-registration.php`
2. **Test New User Registration:**
   - [ ] Form loads properly
   - [ ] Click "Fill Test Data" button works
   - [ ] Form fields populated with test data
   - [ ] Click "Test Registration" button
3. **Expected Success Response:**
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
4. **Check:**
   - [ ] Green success message appears
   - [ ] User ID generated (should be 2)
   - [ ] Session token provided
   - [ ] "Test Login" button appears

### ✅ Login API Test
1. **Click "Test Login with These Credentials"**
2. **Expected Success Response:**
   ```json
   {
     "message": "Login successful.",
     "user": {
       "id": 2,
       "email": "test@example.com",
       "full_name": "Test User",
       "balance": "100.00"
     },
     "session_token": "xyz789..."
   }
   ```
3. **Check:**
   - [ ] Green success message appears
   - [ ] Same user data returned
   - [ ] New session token generated
   - [ ] "Test Session Validation" button appears

### ✅ Session Validation Test
1. **Click "Test Session Validation"**
2. **Expected Success Response:**
   ```json
   {
     "message": "Session valid.",
     "user": {
       "id": 2,
       "email": "test@example.com",
       "full_name": "Test User",
       "balance": "100.00"
     }
   }
   ```
3. **Check:**
   - [ ] Green success message appears
   - [ ] User data validated
   - [ ] "🎉 All Authentication Tests Passed!" message

### ✅ Database Verification After Tests
1. **In phpMyAdmin, check `users` table:**
   - [ ] 2 rows total (admin + test user)
   - [ ] Test user data correct
   - [ ] Password is hashed (not plain text)
2. **Check `user_sessions` table:**
   - [ ] Session records created
   - [ ] Session tokens are long random strings
   - [ ] Expiry dates are future dates

## Frontend Integration Tests

### ✅ Frontend Configuration
1. **Update API URL in `src/services/authService.ts`:**
   ```typescript
   const API_BASE_URL = 'http://localhost/token-trade-clone/backend/api';
   ```
2. **Or create `.env.local` file:**
   ```
   NEXT_PUBLIC_API_URL=http://localhost/token-trade-clone/backend/api
   ```
3. **Check:**
   - [ ] URL matches your XAMPP setup
   - [ ] No trailing slashes
   - [ ] Port correct (80 or 8080)

### ✅ Frontend Development Server
1. **Start frontend:**
   ```bash
   bun run dev
   ```
2. **Check:**
   - [ ] Server starts on `http://localhost:3000`
   - [ ] No build errors
   - [ ] Page loads in browser

### ✅ Complete User Flow Test
1. **Open:** `http://localhost:3000`
2. **Test Registration:**
   - [ ] Click "Log in" button
   - [ ] Click "Sign up" tab
   - [ ] Fill registration form with NEW email
   - [ ] Click "Create Account"
   - [ ] Success notification appears
   - [ ] User logged in automatically
   - [ ] User name shows in header
3. **Test Logout:**
   - [ ] Find logout option in UI
   - [ ] Click logout
   - [ ] User logged out
   - [ ] Login button reappears
4. **Test Login:**
   - [ ] Click "Log in"
   - [ ] Use same credentials from registration
   - [ ] Click "Sign In"
   - [ ] User logged in successfully
   - [ ] User data persists

### ✅ Browser Storage Check
1. **Open Browser Developer Tools (F12)**
2. **Application/Storage tab:**
   - [ ] `localStorage` contains `session_token`
   - [ ] `localStorage` contains `user` data
   - [ ] Data persists after page refresh

### ✅ Network Requests Check
1. **Network tab in Developer Tools:**
2. **During registration/login:**
   - [ ] POST requests to `/api/auth/register.php`
   - [ ] POST requests to `/api/auth/login.php`
   - [ ] Responses are 200 OK
   - [ ] No CORS errors
   - [ ] JSON responses received

## Error Handling Tests

### ✅ Test Error Scenarios
1. **Duplicate Email Registration:**
   - [ ] Try registering with same email twice
   - [ ] Should show "Email already exists" error
2. **Wrong Password Login:**
   - [ ] Try logging in with wrong password
   - [ ] Should show "Invalid email or password" error
3. **Empty Fields:**
   - [ ] Try submitting empty forms
   - [ ] Should show validation errors

## Performance and Security

### ✅ Security Checks
1. **Password Storage:**
   - [ ] Check `users` table in phpMyAdmin
   - [ ] Passwords are hashed (start with `$2y$`)
   - [ ] No plain text passwords stored
2. **Session Tokens:**
   - [ ] Session tokens are long random strings
   - [ ] Different token each login
   - [ ] Tokens expire (check `expires_at` column)

### ✅ Final Verification
- [ ] All API endpoints working
- [ ] Database properly connected
- [ ] User registration works
- [ ] User login works
- [ ] Session validation works
- [ ] Frontend-backend integration complete
- [ ] User data persists in database
- [ ] No JavaScript console errors
- [ ] No PHP errors in XAMPP logs

## 🎉 Success Criteria

**Your XAMPP setup is successful when:**
1. ✅ All database tests pass
2. ✅ All API tests pass
3. ✅ Frontend registration works
4. ✅ Frontend login works
5. ✅ User data appears in database
6. ✅ Session persistence works
7. ✅ No errors in browser console
8. ✅ No errors in XAMPP logs

## 🚨 Common Issues & Solutions

**❌ "Database connection failed"**
- Restart MySQL in XAMPP
- Check database credentials in `config/database.php`
- Verify database name is `token_trade_db`

**❌ "API returns 404"**
- Check backend files are in correct XAMPP path
- Verify Apache is running
- Check URL spelling and case sensitivity

**❌ "CORS error"**
- Ensure `.htaccess` file exists in backend folder
- Check Apache has mod_headers enabled
- Clear browser cache

**❌ "Frontend can't connect"**
- Verify API URL in `authService.ts`
- Check if using correct port (80 vs 8080)
- Ensure both Apache and frontend dev server running

## Next Steps After Successful Setup

1. ✅ **Add more features:**
   - Portfolio API endpoints
   - Transaction history
   - User favorites integration

2. ✅ **Security enhancements:**
   - Input validation
   - Rate limiting
   - HTTPS configuration

3. ✅ **Production deployment:**
   - Environment variables
   - Database optimization
   - Error logging
