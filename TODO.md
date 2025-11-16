# Smart Parking System Testing Plan

## Database (MySQL) Testing
- [ ] Install MySQL and create database
- [ ] Run schema.sql to create tables
- [ ] Execute test-db.mjs for schema validation
- [ ] Verify table creation and data integrity
- [ ] Test database connections from both backends

## Node.js Backend Testing
- [ ] Install dependencies (npm install)
- [ ] Test database connection
- [ ] Start Express server
- [ ] Test API endpoints (/api/health, /api/auth, /api/slots)
- [ ] Verify CORS configuration
- [ ] Test error handling

## Java Backend Testing
- [ ] Install Maven dependencies
- [ ] Configure application.properties
- [ ] Start Spring Boot server
- [ ] Test authentication endpoints
- [ ] Verify JWT token generation
- [ ] Test user registration/login

## React Frontend Testing
- [ ] Install dependencies (npm install)
- [ ] Start development server
- [ ] Test user authentication flow
- [ ] Test parking slot selection
- [ ] Test booking functionality
- [ ] Test navigation features
- [ ] Verify responsive design

## Integration Testing
- [ ] Test full user flow (register -> login -> book slot -> navigate)
- [ ] Verify data consistency between backends
- [ ] Test payment integration
- [ ] Performance testing

## Issues
- MySQL connection failed: "Access denied for user 'root'@'localhost' (using password: NO)"
- PowerShell && operator syntax error preventing command chaining
- File path issues when running tests from wrong directory
- Maven install failed due to directory issues (need to run from java-backend directory)

## Notes
- MySQL password: 00000
- Node.js backend port: 3000
- Java backend port: 8080
- React frontend port: 5173
- Created .env file with database credentials

## Current Testing Steps
- [x] Test Node.js backend startup - SUCCESS (port 3000, MySQL connected)
- [x] Test Java backend startup - SUCCESS (port 8080, MySQL connected, but schema migration issue)
- [x] Test React frontend startup - SUCCESS (port 8081)
- [x] Test Node.js backend API endpoints - SUCCESS (/api/health returns OK)
- [x] Test React frontend serving - SUCCESS (HTML response received)
- [ ] Test Java backend authentication endpoints - BLOCKED (CSRF protection enabled)
- [ ] Perform integration testing between frontend and Node.js backend
- [ ] Test full user flow (registration → login → parking booking)
