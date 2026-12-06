# AeroCool Air Systems — Backend API

Express + MongoDB backend starter for the AeroCool website and private admin dashboard.

The API follows the website blueprint: public quote/enquiry form, company notifications, product and project content, and authorised admin editing. The blueprint allows customer email to be optional; this API therefore requires a phone number and consent, while email is optional.

## 1. Requirements

- Node.js 20 LTS or newer
- MongoDB local instance or MongoDB Atlas database
- SMTP credentials if email notifications are required

## 2. Install

```bash
cd aerocool-backend
npm install
```

Copy `.env.example` to `.env`, then fill in at least `MONGO_URI` and `JWT_SECRET`.

Generate a secure secret (PowerShell):

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `CLIENT_URL` to the exact frontend origin. For multiple trusted origins, separate them with commas.

## 3. Create the first admin

There is intentionally no public admin registration route.

```bash
npm run create-admin -- "AeroCool Admin" admin@example.com "Use-A-Long-Unique-Password"
```

Use a unique password of at least 12 characters. The script stores a bcrypt hash, not the plain password.

## 4. Start the API

```bash
npm run dev
```

Health check: `GET http://localhost:5000/health`

Base API: `http://localhost:5000/api/v1`

## 5. Main endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/login` | Public, rate-limited |
| POST | `/auth/logout` | Admin |
| GET | `/auth/me` | Admin |
| PATCH | `/auth/change-password` | Admin |

Login JSON:

```json
{ "email": "admin@example.com", "password": "your-password" }
```

The API sets an HttpOnly cookie. For a frontend on another origin, send requests with `credentials: "include"`.

### Enquiries

| Method | Endpoint | Access |
|---|---|---|
| POST | `/enquiries` | Public, rate-limited |
| GET | `/enquiries` | Admin |
| POST | `/enquiries/manual` | Admin |
| GET | `/enquiries/:id` | Admin |
| PATCH | `/enquiries/:id` | Admin |
| DELETE | `/enquiries/:id` | Admin (archives; does not hard-delete) |

Public enquiry example:

```json
{
  "name": "Amit Sharma",
  "phone": "+919876543210",
  "email": "amit@example.com",
  "customerType": "commercial",
  "service": "ducting",
  "location": "Jaipur, Rajasthan",
  "message": "We need ducting for a new office. Please contact us.",
  "consent": true
}
```

Allowed `customerType`: `residential`, `commercial`, `industrial`, `other`.

Allowed `service`: `ac_installation`, `ducting`, `ventilation`, `air_purifier`, `maintenance`, `complete_project`, `accessories`, `other`.

Optional email may be an empty string or omitted. Phone and consent are required. The API saves the enquiry before attempting email delivery, so an SMTP failure does not erase the lead. Notification status is stored on the enquiry. This starter logs failures but does not yet implement a durable retry queue.

Admin enquiry filters:
`GET /enquiries?status=new&source=website&search=Jaipur&page=1&limit=20`

Status values: `new`, `contacted`, `quotation_sent`, `resolved`, `closed`.

For manually captured enquiries, use the same fields plus `source` set to `whatsapp`, `phone`, `email`, or `manual`.

### Products and projects

Public:
- `GET /products`
- `GET /products/:slug`
- `GET /projects`
- `GET /projects/:slug`

Admin (requires login):
- `GET /products/admin/all`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id`
- `GET /projects/admin/all`, `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id`

Product example:

```json
{
  "name": "AeroCool AirPure",
  "slug": "aerocool-airpure",
  "category": "Air Purifier",
  "description": "AC-mounted portable air-filtration module. Add only confirmed specifications.",
  "specifications": { "compatibility": "To be confirmed by the company" },
  "images": [],
  "isActive": true
}
```

Do not add HEPA, PM2.5 removal, CADR, germ/virus elimination, allergy, odour, or filter-life claims unless the exact product configuration has supporting test evidence. This follows the product-claim safeguards in the website blueprint.

Project example:

```json
{
  "title": "Commercial HVAC Installation",
  "slug": "commercial-hvac-installation-jaipur",
  "category": "Commercial AC Installation",
  "location": "Jaipur, Rajasthan",
  "scopeOfWork": "Describe the work actually completed.",
  "description": "Optional project summary.",
  "images": [],
  "isPublished": false
}
```

Set `isPublished: true` only after the company approves the content and images.

### Follow-ups

- `GET /follow-ups`
- `POST /follow-ups`
- `PATCH /follow-ups/:id`

Create example:

```json
{
  "enquiryId": "MONGODB_ENQUIRY_ID",
  "note": "Call customer to confirm site visit",
  "scheduledAt": "2026-12-10T10:00:00.000Z"
}
```

### Quotations

- `GET /quotations`
- `POST /quotations`
- `PATCH /quotations/:id`

Create example:

```json
{
  "enquiryId": "MONGODB_ENQUIRY_ID",
  "quotationNumber": "AC-2026-001",
  "items": [
    { "description": "Duct fabrication and installation", "quantity": 1, "unitPrice": 25000 }
  ],
  "tax": 4500,
  "validUntil": "2026-12-31T00:00:00.000Z",
  "notes": "Subject to final site inspection"
}
```

`total` is calculated by the backend as subtotal + tax.

### Analytics

Admin-only:
- `GET /analytics/overview`
- `GET /analytics/locations`
- `GET /analytics/enquiries`

These are enquiry and catalogue metrics, not sales-revenue reporting. Revenue analytics require order/payment records.

## 6. Frontend fetch example

```js
const response = await fetch("http://localhost:5000/api/v1/enquiries", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(formData)
});
const result = await response.json();
if (!response.ok) throw new Error(result.message || "Enquiry failed");
```

Admin requests must include cookies:

```js
fetch("http://localhost:5000/api/v1/enquiries", {
  credentials: "include"
});
```

## 7. Email setup

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `FROM_EMAIL`, and `ADMIN_EMAIL`. Use an authenticated domain email provider and configure SPF, DKIM and DMARC with the email provider's instructions.

The customer confirmation email is sent only when the customer supplied an email address. The company notification is sent to `ADMIN_EMAIL`.

## 8. Important production work still required

This is a functional starter, not a completed security audit or production deployment.

1. Use HTTPS and set `COOKIE_SECURE=true` in production. If frontend and API are cross-site, configure `sameSite=none`, secure cookies, and add CSRF protection before production use.
2. Restrict `CLIENT_URL` to the exact trusted frontend origins.
3. Add a durable email retry queue and operational alerts.
4. Add Cloudinary/S3-compatible file storage, malware scanning and upload limits before enabling attachments. This starter intentionally does not accept uploaded files.
5. Add stricter per-field validation for every admin CRUD route, audit logs, admin account recovery, and CSRF protection for cookie-authenticated mutations.
6. Configure backups, database access restrictions, monitoring, and secret management.
7. Add pagination to product/project lists if the catalogue grows.
8. Confirm business capabilities and all product specifications before publishing website content.

## 9. Project structure

```text
src/
  config/       environment and MongoDB
  controllers/  API request handlers
  middleware/   authentication, rate limiting, errors
  models/       Mongoose schemas
  routes/       API route definitions
  scripts/      one-time admin creation
  services/     email service
  utils/        shared helpers
  app.js
  server.js
```
