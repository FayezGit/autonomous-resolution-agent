# API Endpoints Documentation

## New Endpoints Added

### Admin Endpoints

#### 1. Get Manual Review History
```
GET /api/admin/manual-review-history
```

**Description**: Returns all completed manual reviews (returns with admin decisions).

**Response**: Array of `ManualReviewItem`
```json
[
  {
    "return_id": 1,
    "order_id": "ORD-001",
    "product_name": "Laptop",
    "product_category": "Electronics",
    "damage_type": "FUNCTIONAL",
    "description": "Screen not turning on...",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

**Status Codes**:
- `200 OK`: Success

---

#### 2. Get Manual Review History Detail
```
GET /api/admin/manual-review-history/{return_id}
```

**Description**: Returns detailed information for a specific manually reviewed return.

**Parameters**:
- `return_id` (path): The ID of the return request

**Response**: `ManualReviewDetail`
```json
{
  "id": 1,
  "order_id": "ORD-001",
  "damage_type": "FUNCTIONAL",
  "description": "Screen not turning on after 2 days of use",
  "status": "RETURN_APPROVED_MANUAL",
  "admin_decision": "APPROVED",
  "admin_note": "Confirmed manufacturing defect. Screen hardware failure.",
  "media_files": "[{...}]",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T14:20:00Z",
  "order": {
    "order_id": "ORD-001",
    "product_name": "Laptop",
    "product_category": "Electronics",
    "purchase_date": "2024-01-13T09:00:00Z"
  }
}
```

**Status Codes**:
- `200 OK`: Success
- `404 Not Found`: Return not found or not a manually reviewed return

---

### User Endpoints

#### 3. Get All User Returns
```
GET /api/user/all-returns
```

**Description**: Returns all return requests for the user with complete order details.

**Response**: Array of `ReturnWithOrder`
```json
[
  {
    "id": 1,
    "order_id": "ORD-001",
    "damage_type": "FUNCTIONAL",
    "description": "Screen not turning on",
    "status": "RETURN_APPROVED_MANUAL",
    "ai_decision": null,
    "ai_confidence": null,
    "ai_reason": null,
    "admin_decision": "APPROVED",
    "admin_note": "Confirmed manufacturing defect",
    "probable_cause": null,
    "decision_type": null,
    "escalation_reason": null,
    "media_files": "[{...}]",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T14:20:00Z",
    "order": {
      "id": 1,
      "order_id": "ORD-001",
      "customer_id": "user_001",
      "product_name": "Laptop",
      "product_category": "Electronics",
      "purchase_date": "2024-01-13T09:00:00Z",
      "status": "delivered",
      "created_at": "2024-01-13T09:00:00Z",
      "updated_at": "2024-01-13T09:00:00Z"
    }
  },
  {
    "id": 2,
    "order_id": "ORD-002",
    "damage_type": "PHYSICAL",
    "description": "Cracked screen upon delivery",
    "status": "RETURN_APPROVED",
    "ai_decision": "APPROVED",
    "ai_confidence": 0.85,
    "ai_reason": "Manufacturing defect detected...",
    "admin_decision": null,
    "admin_note": null,
    "probable_cause": "manufacturing",
    "decision_type": "APPROVED",
    "escalation_reason": null,
    "media_files": "[{...}]",
    "created_at": "2024-01-14T11:00:00Z",
    "updated_at": "2024-01-14T11:05:00Z",
    "order": {
      "id": 2,
      "order_id": "ORD-002",
      "customer_id": "user_001",
      "product_name": "Smartphone",
      "product_category": "Electronics",
      "purchase_date": "2024-01-12T10:00:00Z",
      "status": "delivered",
      "created_at": "2024-01-12T10:00:00Z",
      "updated_at": "2024-01-12T10:00:00Z"
    }
  }
]
```

**Status Codes**:
- `200 OK`: Success

---

## Existing Endpoints (Reference)

### Admin Endpoints

#### Get Pending Manual Reviews
```
GET /api/admin/manual-reviews
```
Returns returns awaiting manual review.

#### Get Manual Review Detail (Pending)
```
GET /api/admin/manual-reviews/{return_id}
```
Returns detail of a pending manual review.

#### Submit Admin Decision
```
POST /api/admin/manual-reviews/{return_id}/decision
```
Submit admin decision for a manual review.

**Request Body**:
```json
{
  "decision": "APPROVED",
  "note": "Confirmed manufacturing defect. Screen hardware failure."
}
```

#### Get AI-Approved Returns
```
GET /api/admin/ai-approved
```
Returns all AI-approved returns.

#### Get AI-Rejected Returns
```
GET /api/admin/ai-rejected
```
Returns all AI-rejected returns.

#### Get AI Decision Detail
```
GET /api/admin/ai-decisions/{return_id}
```
Returns detail of an AI-processed return.

---

### User Endpoints

#### Get User Orders
```
GET /api/user/orders?category={category}
```
Get all orders, optionally filtered by category.

#### Get Order Details
```
GET /api/user/orders/{order_id}
```
Get details of a specific order.

#### Create Return Request
```
POST /api/user/returns
```
Create a new return request.

**Request Body**:
```json
{
  "order_id": "ORD-001",
  "description": "Screen not turning on",
  "damage_type": "FUNCTIONAL",
  "category": "Electronics",
  "media_base64": [
    {
      "data": "base64_encoded_video",
      "mime_type": "video/mp4",
      "filename": "evidence.mp4"
    }
  ]
}
```

#### Get Return by Order ID
```
GET /api/user/returns/{order_id}
```
Get return request details for an order.

---

## Status Values

### Return Status
- `MANUAL_REVIEW_PENDING` - Awaiting admin review
- `RETURN_APPROVED_MANUAL` - Approved by admin
- `RETURN_REJECTED_MANUAL` - Rejected by admin
- `RETURN_APPROVED` - Approved by AI
- `RETURN_REJECTED` - Rejected by AI
- `PROCESSING` - Being processed by AI

### Decision Values
- `APPROVED` - Return approved
- `REJECTED` - Return rejected
- `ESCALATE_TO_HUMAN` - Escalated to manual review

### Damage Types
- `PHYSICAL` - Physical damage
- `FUNCTIONAL` - Functional issues
- `COSMETIC` - Cosmetic damage
- `PACKAGING` - Packaging issues
- `MISSING_PARTS` - Missing parts
- `WRONG_ITEM` - Wrong item received
- `SIZE_ISSUE` - Size issues
- `COLOR_ISSUE` - Color issues
- `QUALITY_ISSUE` - Quality issues
- `OTHER` - Other issues

---

## Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "detail": "Error message describing the issue"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found message"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Error processing request: detailed error message"
}
```

---

## Notes

1. **Authentication**: Currently, the API uses a default user (`user_001`). In production, implement proper authentication and filter by authenticated user.

2. **Pagination**: For large datasets, consider adding pagination to list endpoints.

3. **Filtering**: The `/api/user/all-returns` endpoint returns all returns. Consider adding query parameters for filtering by status, date range, etc.

4. **CORS**: The API allows all origins (`*`). In production, restrict to specific domains.

5. **Rate Limiting**: Consider implementing rate limiting for production use.

