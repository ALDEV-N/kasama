## Use case summary (capstone-friendly)

### Actors
- **Customer/User**
- **Admin**

### Customer/User use cases
- **UC-01 Register**: Create an account with full name, email, and password.
- **UC-02 Login/Logout**: Authenticate using email/password and end session via logout.
- **UC-03 Create delivery request**: Submit a new delivery request with full details.
- **UC-04 View my requests**: List all own delivery requests.
- **UC-05 View request details**: View full details, status, risk score, and (if flagged) reasons.
- **UC-06 Edit pending request**: Update a request only when status is **PENDING**.
- **UC-07 Delete pending request**: Delete a request only when status is **PENDING**.

### Admin use cases
- **UC-08 View dashboard stats**: See totals and counts (pending, suspicious, completed).
- **UC-09 View all requests**: List all delivery requests in the system.
- **UC-10 Search/filter requests**: Filter by status and search by keywords (sender/receiver/address/description).
- **UC-11 Review suspicious requests**: View flagged requests and the reasons from the scoring engine.
- **UC-12 Update request status**: Move requests through workflow: Pending → Under Review → Approved/Rejected → In Process → Completed.
- **UC-13 Manage users**: View users, toggle roles (USER/ADMIN), delete users if required.
- **UC-14 Delete delivery request**: Remove requests if necessary (admin-only).

