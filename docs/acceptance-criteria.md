## Acceptance criteria (MVP)

### Authentication
- Users can register with **full name, email, password**.
- Passwords are stored **hashed** (not plain text).
- Users can login and receive a **JWT** token.
- Protected routes require a valid JWT.
- Role-based access:
  - USER cannot access admin endpoints/pages
  - ADMIN can access admin endpoints/pages

### Delivery request CRUD (User)
- User can create a delivery request with all required fields.
- User can view a list of their own requests.
- User can view full request details.
- User can edit and delete **only if status is PENDING**.

### Delivery request management (Admin)
- Admin can view all requests.
- Admin can search/filter requests.
- Admin can update request status.
- Admin can view suspicious requests and see **suspicious reasons**.
- Admin can delete requests if needed.

### Suspicious detection
- Every request creation/update computes:
  - **riskScore** (0–100)
  - **isSuspicious** (boolean)
  - **suspiciousReasons** (array of strings)
- Flagging rules cover at least:
  - high declared value
  - invalid contact details
  - suspicious keywords
  - duplicates in short time
  - unusual address patterns
  - too many requests in short time
- Suspicious reasons are saved and viewable to admins.

### UX/UI
- Responsive layout on mobile and desktop.
- Dashboard pages use a sidebar layout.
- Tables show status badges and risk indicators.
- Forms have basic validation and show error states.
- Loading and empty states exist for lists/pages.

