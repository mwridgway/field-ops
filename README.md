# Field Operations Tracker

A QR code-based workforce management PWA for tracking field activities (deliveries, sales visits, technical calls).

## Tech Stack

- **Next.js 15** with App Router and TypeScript
- **Prisma v5** with PostgreSQL
- **NextAuth.js v5** for authentication
- **Tailwind CSS** + **shadcn/ui** components
- **PWA** with offline support
- **html5-qrcode** for camera scanning
- **qrcode** for QR generation

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file:

```env
DATABASE_URL="prisma://localhost:5555"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Generate a secure secret:

```bash
openssl rand -base64 32
```

### 3. Start Database

```bash
npx prisma migrate dev
```

### 4. Create Admin User

Execute the SQL file to create the default admin:

```bash
npx prisma db execute --file create-admin.sql
```

**Default admin credentials:**
- Phone: `+27123456789`
- PIN: `1234`

### 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Usage

### Mobile Interface (Field Workers)

**Login:** `/login`
- Enter phone number and 4-digit PIN
- First login creates a device record (requires admin approval)

**Scan QR Code:** `/scan`
- Point camera at customer QR code
- Select activity type (Delivery, Sales Visit In/Out, Technical Call)
- For deliveries: capture photo proof
- Confirm to create scan record

**View History:** `/history`
- See your own scan records
- Grouped by date with activity details

### Management Dashboard (Admins/Managers)

**Overview:** `/dashboard`
- Today's stats (total scans, active workers, open visits, deliveries)
- Recent activity feed with real-time updates

**Customers:** `/customers`
- View all customers with scan counts
- Add new customers
- View customer details and recent activity
- Download/print QR codes

**Employees:** `/employees`
- View all employees
- See device count and scan count per employee

**Devices:** `/devices`
- Approve pending device registrations
- Revoke approved devices

**Reports:** `/reports`
- Placeholder for future reporting features

## Database Schema

### Employee
- Stores field workers and admins
- Phone number is unique identifier
- PIN hashed with bcrypt
- Roles: ADMIN, MANAGER, FIELD_WORKER

### Device
- Tracks approved devices per employee
- Status: PENDING, APPROVED, REVOKED
- Device approval workflow enforced via middleware

### Customer
- Business customers with unique QR codes
- QR code is separate from ID (can be regenerated)

### Scan
- Activity records with employee attribution
- Types: DELIVERY, SALES_VISIT_IN, SALES_VISIT_OUT, TECHNICAL_CALL
- Sales visits paired via `pairedScanId` for duration tracking
- GPS coordinates and photos optional

### AuditLog
- Tracks admin actions for compliance
- Records device approvals/revokes

## Key Features

### QR Code System
- Each customer gets a unique QR code
- QR encodes URL: `https://yourapp.com/scan?c=<customer-qr-code>`
- Works with default camera apps

### Device Whitelisting
- On first login, device requires admin approval
- Middleware checks device status on every request
- Prevents unauthorized access

### Sales Visit Duration
- Check-in creates `SALES_VISIT_IN` scan
- Check-out creates `SALES_VISIT_OUT` and links to check-in
- Duration calculated: checkout timestamp - checkin timestamp

### Delivery Photos
- Camera capture using `<input type="file" capture="environment">`
- Photos uploaded to `/public/uploads/`
- Photo URL stored in scan record

### Geolocation
- Browser Geolocation API captures GPS coordinates
- Optional: works offline if location unavailable

## API Endpoints

### Authentication
- `POST /api/auth/signin` - Phone + PIN login

### Customers
- `GET /api/customers` - List customers
- `POST /api/customers` - Create customer
- `GET /api/customers/[id]` - Get customer details
- `PATCH /api/customers/[id]` - Update customer
- `GET /api/customers/[id]/qrcode` - Download QR code PNG

### Employees
- `GET /api/employees` - List employees
- `POST /api/employees` - Create employee
- `GET /api/employees/[id]` - Get employee details
- `PATCH /api/employees/[id]` - Update employee

### Devices
- `GET /api/devices` - List devices
- `PATCH /api/devices/[id]` - Approve/revoke device

### Scans
- `GET /api/scans` - List scans (with filters)
- `POST /api/scans` - Create scan
- `GET /api/scans/[id]` - Get scan details

### Upload
- `POST /api/upload` - Upload delivery photo

### Reports
- `GET /api/reports` - Get aggregated report data

## Production Deployment

### Environment Variables

Set these in your production environment:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="production-secret-key"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

### Build

```bash
npm run build
npm start
```

### Database Migration

```bash
npx prisma migrate deploy
```

### Recommended Hosting

- **App:** Vercel (Cape Town region available)
- **Database:** Neon PostgreSQL (London region, ~120ms latency to SA)
- **File Storage:** Cloudflare R2 or S3 (migrate from local uploads/)

## Known Limitations

- Reports page is a placeholder (needs implementation)
- Photos stored locally (migrate to object storage for production)
- No real-time dashboard updates (uses polling)
- No offline scan queue (requires service worker implementation)

## Future Enhancements

- Advanced reporting with date filters and CSV export
- Real-time dashboard with WebSockets or SSE
- Offline scan queue with service worker
- Object storage integration (R2/S3)
- Employee performance analytics
- Route optimization for field workers
- SMS notifications for device approvals

## License

Proprietary - All rights reserved
