# FoodBridge – Backend REST API Documentation

Base URL: `http://localhost:5000/api`

> **Food Safety Notice:** FoodBridge coordinates surplus food donations, NGO requests, and volunteer pickups. Platform date/deadline checks assist logistics coordination only and **do not certify that food is safe for consumption**.

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "message": "Descriptive success message",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

### HTTP Status Codes
- `200`: Successful request
- `201`: Resource created
- `400`: Invalid input / validation failure / business rule error
- `401`: Unauthorized (missing, invalid, expired, or logged-out JWT)
- `403`: Forbidden (insufficient role permissions, non-owner, or deactivated account)
- `404`: Resource not found
- `409`: Conflict (duplicate email, duplicate request, already approved donation, or duplicate volunteer task)
- `500`: Internal server error

---

## Authentication Header
For all protected routes, include:
```
Authorization: Bearer <jwt_token>
```

---

## 1. Health Check

### `GET /api/health`
- **Auth:** None
- **Role:** Public
- **Response (`200`):**
```json
{
  "success": true,
  "message": "FoodBridge API is running",
  "data": {
    "status": "ok",
    "timestamp": "2026-12-05T07:30:00.000Z"
  }
}
```

---

## 2. Authentication APIs (`/api/auth`)

### `POST /api/auth/register`
Register a new `donor`, `ngo`, or `volunteer`. Public registration as `admin` is forbidden (`403`).
- **Auth:** None
- **Role:** Public (`donor` | `ngo` | `volunteer`)
- **Request Body:**
```json
{
  "name": "Green Plate Kitchen",
  "email": "donor@example.com",
  "phone": "9876543210",
  "password": "Password123",
  "confirmPassword": "Password123",
  "address": "123 MG Road, Kochi",
  "role": "donor"
}
```
- **Example Response (`201`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "<jwt_token>",
    "user": {
      "_id": "6751a...",
      "name": "Green Plate Kitchen",
      "email": "donor@example.com",
      "phone": "9876543210",
      "role": "donor",
      "address": "123 MG Road, Kochi",
      "accountStatus": "active",
      "createdAt": "2026-12-05T07:30:00.000Z",
      "updatedAt": "2026-12-05T07:30:00.000Z"
    }
  }
}
```
- **Possible Errors:** `400` (missing fields, password mismatch), `403` (attempting `role: "admin"`), `409` (email already exists).

---

### `POST /api/auth/login`
- **Auth:** None
- **Role:** Public
- **Request Body:**
```json
{
  "email": "donor@example.com",
  "password": "Password123"
}
```
- **Example Response (`200`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt_token>",
    "user": {
      "_id": "6751a...",
      "name": "Green Plate Kitchen",
      "email": "donor@example.com",
      "phone": "9876543210",
      "role": "donor",
      "address": "123 MG Road, Kochi",
      "accountStatus": "active"
    }
  }
}
```
- **Possible Errors:** `400` (invalid input), `401` (invalid email/password), `403` (deactivated account).

---

### `GET /api/auth/me`
- **Auth:** Required
- **Role:** Any authenticated user
- **Example Response (`200`):**
```json
{
  "success": true,
  "message": "Authenticated user fetched successfully",
  "data": {
    "user": {
      "_id": "6751a...",
      "name": "Green Plate Kitchen",
      "email": "donor@example.com",
      "role": "donor",
      "accountStatus": "active"
    }
  }
}
```
- **Possible Errors:** `401` (missing/invalid/revoked token).

---

### `POST /api/auth/logout`
Revokes the current JWT so it cannot be reused.
- **Auth:** Required
- **Role:** Any authenticated user
- **Example Response (`200`):**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": {}
}
```
- **Possible Errors:** `401`.

---

## 3. User Management APIs (`/api/users`)

### `GET /api/users/profile`
- **Auth:** Required
- **Role:** Any authenticated user
- **Example Response (`200`):** `{ "success": true, "message": "Profile fetched successfully", "data": { "user": { ... } } }`

### `PUT /api/users/profile`
- **Auth:** Required
- **Role:** Any authenticated user
- **Request Body:**
```json
{
  "name": "Green Plate Catering",
  "phone": "9876500000",
  "address": "45 Marine Drive, Kochi"
}
```
- **Example Response (`200`):** `{ "success": true, "message": "Profile updated successfully", "data": { "user": { ... } } }`

### `GET /api/users`
- **Auth:** Required
- **Role:** `admin`
- **Query Params:** `role`, `accountStatus` (`active` | `inactive`), `search`, `page`, `limit`
- **Example Response (`200`):** `{ "success": true, "message": "Users fetched successfully", "data": { "users": [...], "pagination": { "total": 10, "page": 1, "limit": 10, "totalPages": 1 } } }`
- **Possible Errors:** `401`, `403`.

### `POST /api/users`
Admin-only endpoint to create any user including another `admin`.
- **Auth:** Required
- **Role:** `admin`
- **Request Body:** `{ "name", "email", "phone", "password", "address", "role", "accountStatus" }`
- **Response (`201`):** Created user object.
- **Possible Errors:** `400`, `401`, `403`, `409`.

### `GET /api/users/:id`
- **Auth:** Required
- **Role:** `admin`
- **Response (`200`):** `{ "success": true, "message": "User fetched successfully", "data": { "user": { ... } } }`
- **Possible Errors:** `400`, `401`, `403`, `404`.

### `PATCH /api/users/:id/status`
- **Auth:** Required
- **Role:** `admin`
- **Request Body:** `{ "accountStatus": "inactive" }` (`active` or `inactive`)
- **Response (`200`):** Updated user.
- **Possible Errors:** `400`, `401`, `403`, `404`.

### `PATCH /api/users/:id/role`
Admin-only endpoint to promote or change a user's role.
- **Auth:** Required
- **Role:** `admin`
- **Request Body:** `{ "role": "admin" }`
- **Response (`200`):** Updated user.
- **Possible Errors:** `400`, `401`, `403`, `404`.

### `DELETE /api/users/:id`
- **Auth:** Required
- **Role:** `admin`
- **Response (`200`):** `{ "success": true, "message": "User deleted successfully", "data": { "deletedUserId": "..." } }`
- **Possible Errors:** `400`, `401`, `403`, `404`.

---

## 4. Food Donation APIs (`/api/donations`)

Allowed categories: `Cooked Food`, `Vegetables`, `Fruits`, `Bakery Items`, `Packaged Food`, `Others`  
Allowed statuses: `Available`, `Requested`, `Approved`, `Collected`, `Delivered`, `Cancelled`

### `POST /api/donations`
Supports `multipart/form-data` (field `image` for file upload) or `application/json`.
- **Auth:** Required
- **Role:** `donor`
- **Request Fields:**
  - `foodName` (string, required)
  - `category` (enum, required)
  - `description` (string, required)
  - `quantity` (number > 0, required)
  - `unit` (string, required, e.g. `kg`, `plates`, `packets`)
  - `image` (file upload in `multipart/form-data` or URL string, optional)
  - `preparationTime` (ISO 8601 date string, required)
  - `pickupAddress` (string, required)
  - `collectionDeadline` (ISO 8601 date string, required; must be > `preparationTime` and in the future)
  - `contactNumber` (string, required)
- **Example Response (`201`):**
```json
{
  "success": true,
  "message": "Donation created successfully",
  "data": {
    "donation": {
      "_id": "6751b...",
      "donorId": { "_id": "...", "name": "Green Plate Kitchen" },
      "foodName": "Veg Biryani",
      "category": "Cooked Food",
      "description": "25 fresh plates",
      "quantity": 25,
      "unit": "plates",
      "image": "/uploads/donation_1733384000_biryani.png",
      "preparationTime": "2026-12-05T06:00:00.000Z",
      "pickupAddress": "123 MG Road, Kochi",
      "collectionDeadline": "2026-12-05T14:00:00.000Z",
      "contactNumber": "9876543210",
      "status": "Available",
      "isExpired": false
    },
    "coordinationNotice": "FoodBridge coordinates donation logistics and does not certify food safety."
  }
}
```
- **Possible Errors:** `400` (invalid dates/fields), `401`, `403`.

### `GET /api/donations`
Browse available non-expired donations. Automatically excludes expired donations (`collectionDeadline <= now`).
- **Auth:** Optional / Public
- **Query Params:**
  - `search`: search `foodName` or `description`
  - `category`: exact category or comma-separated list
  - `location`: matches `pickupAddress`
  - `status`: optional (`Available` | `Requested`), defaults to `Available` & `Requested`
  - `sortBy`: `collectionDeadline` (default), `createdAt`, `preparationTime`, `quantity`
  - `order`: `asc` (default) | `desc`
  - `page` (default `1`), `limit` (default `10`)
- **Example Response (`200`):**
```json
{
  "success": true,
  "message": "Available donations fetched successfully",
  "data": {
    "donations": [...],
    "pagination": { "total": 12, "page": 1, "limit": 10, "totalPages": 2 }
  }
}
```

### `GET /api/donations/my-donations`
- **Auth:** Required
- **Role:** `donor`
- **Query Params:** `status`, `page`, `limit`
- **Response (`200`):** Donor's own donations + pagination.

### `GET /api/donations/:id`
- **Auth:** Optional / Public
- **Response (`200`):** Single donation populated with `donorId`.
- **Possible Errors:** `400`, `404`.

### `PUT /api/donations/:id`
Edit an eligible donation (`Available` or `Requested`). Supports `multipart/form-data` or JSON.
- **Auth:** Required
- **Role:** `donor` (must own the donation)
- **Response (`200`):** Updated donation.
- **Possible Errors:** `400` (ineligible status or invalid dates), `401`, `403`, `404`.

### `DELETE /api/donations/:id`
Delete an eligible donation (`Available` or `Requested` for donors; any status for `admin`). Cancels pending requests and notifies affected NGOs.
- **Auth:** Required
- **Role:** `donor` (owner) or `admin`
- **Response (`200`):** `{ "success": true, "message": "Donation deleted successfully", "data": { "deletedDonationId": "..." } }`
- **Possible Errors:** `400`, `401`, `403`, `404`.

---

## 5. NGO Request APIs (`/api/requests`)

### `POST /api/requests`
- **Auth:** Required
- **Role:** `ngo`
- **Request Body:** `{ "donationId": "<id>", "notes": "Optional pickup note" }`
- **Response (`201`):** Created request (`Pending`). Updates donation `Available -> Requested` and notifies donor.
- **Possible Errors:** `400` (expired/cancelled/delivered donation), `401`, `403`, `404`, `409` (duplicate active request or already approved).

### `GET /api/requests/my-requests`
- **Auth:** Required
- **Role:** `ngo`
- **Query Params:** `status` (`Pending` | `Approved` | `Rejected` | `Cancelled`), `page`, `limit`

### `GET /api/requests/received`
- **Auth:** Required
- **Role:** `donor`
- **Query Params:** `status`, `donationId`, `page`, `limit`

### `GET /api/requests/:id`
- **Auth:** Required
- **Role:** Requesting `ngo`, owning `donor`, or `admin`

### `PATCH /api/requests/:id/approve`
Atomically approves one request for a donation, rejects competing `Pending` requests, sets donation status to `Approved`, and notifies all affected NGOs.
- **Auth:** Required
- **Role:** `donor` (owner of donation)
- **Possible Errors:** `400` (expired), `401`, `403`, `404`, `409` (already approved / non-pending).

### `PATCH /api/requests/:id/reject`
- **Auth:** Required
- **Role:** `donor` (owner of donation)
- **Possible Errors:** `400`, `401`, `403`, `404`.

### `PATCH /api/requests/:id/cancel`
- **Auth:** Required
- **Role:** `ngo` (owner of request)
- **Possible Errors:** `400` (cannot cancel after collection/delivery or already rejected/cancelled), `401`, `403`, `404`.

---

## 6. Volunteer Task APIs (`/api/tasks`)

Task statuses: `Assigned`, `Accepted`, `Collected`, `Delivered`, `Cancelled`

### `GET /api/tasks/volunteers`
Lists active volunteers for assignment dropdowns.
- **Auth:** Required
- **Role:** `admin`, `donor`, `ngo`

### `POST /api/tasks`
Assign a volunteer to an `Approved` donation. Prevents duplicate task assignments per donation (`409`).
- **Auth:** Required
- **Role:** `admin`, owning `donor`, or approved `ngo`
- **Request Body:**
```json
{
  "donationId": "<donation_id>",
  "volunteerId": "<volunteer_user_id>",
  "pickupAddress": "Optional override; defaults to donation.pickupAddress",
  "deliveryAddress": "Optional override; defaults to approved NGO address"
}
```
- **Response (`201`):** Created task (`Assigned`) + notifications to volunteer, donor, and NGO.
- **Possible Errors:** `400` (donation not `Approved`, expired, invalid volunteer), `401`, `403`, `404`, `409` (task already exists for donation).

### `GET /api/tasks/my-tasks`
- **Auth:** Required
- **Role:** `volunteer`
- **Query Params:** `status`, `page`, `limit`

### `GET /api/tasks/:id`
- **Auth:** Required
- **Role:** Assigned `volunteer`, owning `donor`, approved `ngo`, or `admin`

### `PATCH /api/tasks/:id/accept`
- **Auth:** Required
- **Role:** `volunteer` (assigned volunteer)
- **Response (`200`):** Task status becomes `Accepted`.

### `PATCH /api/tasks/:id/collect`
Records `collectedAt` timestamp and updates donation status to `Collected`. Blocked if `collectionDeadline` has passed (`400`).
- **Auth:** Required
- **Role:** `volunteer` (assigned volunteer)
- **Possible Errors:** `400` (task not `Accepted`, or collection deadline passed), `401`, `403`, `404`.

### `PATCH /api/tasks/:id/deliver`
Records `deliveredAt` timestamp and updates donation status to `Delivered`. Notifies donor and NGO.
- **Auth:** Required
- **Role:** `volunteer` (assigned volunteer)
- **Possible Errors:** `400` (task not `Collected`), `401`, `403`, `404`.

---

## 7. Admin Management APIs (`/api/admin`)
All routes require `authMiddleware` and `role: "admin"`.

### `GET /api/admin/dashboard`
- **Response (`200`):**
```json
{
  "success": true,
  "message": "Admin dashboard metrics fetched successfully",
  "data": {
    "totalUsers": 25,
    "totalDonors": 10,
    "totalNGOs": 6,
    "totalVolunteers": 8,
    "totalDonations": 40,
    "availableDonations": 12,
    "pendingRequests": 5,
    "completedDeliveries": 18,
    "recentActivities": {
      "recentDonations": [],
      "recentRequests": [],
      "recentDeliveries": []
    }
  }
}
```

### `GET /api/admin/users`
Query params: `role`, `accountStatus`, `search`, `page`, `limit`.

### `GET /api/admin/donations`
Query params: `status`, `category`, `search`, `page`, `limit`.

### `DELETE /api/admin/donations/:id`
Remove an inappropriate donation post and cancel its pending requests.

### `GET /api/admin/requests`
Query params: `requestStatus`, `page`, `limit`.

### `GET /api/admin/reports`
Returns aggregated breakdowns (`donationsByStatus`, `donationsByCategory`, `requestsByStatus`, `tasksByStatus`, `deliverySummary`, `completedDeliveries`).

---

## 8. Notification APIs (`/api/notifications`)
All routes require authentication.

### `GET /api/notifications`
- **Query Params:** `isRead` (`true` | `false`), `page`, `limit`
- **Response (`200`):** `{ "notifications": [...], "unreadCount": 3, "pagination": { ... } }`

### `PATCH /api/notifications/:id/read`
Marks a single notification belonging to the current user as read.

### `PATCH /api/notifications/read-all`
Marks all notifications for the current user as read.

---

## 9. Role Dashboard APIs (`/api/dashboard`)

### `GET /api/dashboard/donor` (`donor`)
Returns `stats` (`totalDonations`, `availableDonations`, `requestedDonations`, `approvedDonations`, `collectedDonations`, `deliveredDonations`, `cancelledDonations`, `totalQuantityDonated`, `pendingRequests`, `unreadNotifications`), `recentDonations`, `recentRequests`.

### `GET /api/dashboard/ngo` (`ngo`)
Returns `stats` (`totalRequests`, `pendingRequests`, `approvedRequests`, `rejectedRequests`, `cancelledRequests`, `availableDonations`, `completedDeliveries`, `unreadNotifications`), `recentRequests`, `upcomingDeliveries`.

### `GET /api/dashboard/volunteer` (`volunteer`)
Returns `stats` (`totalTasks`, `assignedTasks`, `acceptedTasks`, `collectedTasks`, `deliveredTasks`, `cancelledTasks`, `unreadNotifications`), `activeTasks`, `recentCompletedTasks`.
