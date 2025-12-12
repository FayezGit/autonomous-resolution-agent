# Autonomous Returns & Exchange Resolution System

A full-stack application for processing return requests using AI agents. Processes return requests through a multi-agent workflow that analyzes images, matches policies, and makes approval/rejection decisions.

## Quick Start

### Backend Setup

1. Install dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. Configure OpenAI API Key (optional):
   
   Create a `.env` file in the `backend/` directory:
   ```bash
   OPENAI_API_KEY=your_openai_api_key_here
   ```
   
   Or set the environment variable:
   ```bash
   export OPENAI_API_KEY=your_openai_api_key_here
   ```
   
   Without the API key, the system uses fallback methods (description-based analysis and template messages).

3. Run the server:
   ```bash
   python -m app.main
   # Or using uvicorn:
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

The server will:
- Initialize SQLite database (`returns.db`)
- Create ChromaDB collection (`chroma_db/`)
- Seed mock data on startup

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend
- FastAPI
- SQLAlchemy
- SQLite
- ChromaDB
- SentenceTransformers (`all-MiniLM-L6-v2`)
- OpenAI GPT-4o
- LangGraph

## Architecture

### Multi-Agent Workflow

The system uses LangGraph to orchestrate agents in a stateful workflow (`app/services/returns_workflow.py`):

```
VisionAgent → DescriptionComparison → PolicyAgent → ResolutionAgent → CommunicationAgent
```

1. **VisionAgent** (`app/services/vision_agent.py`)
   - Analyzes uploaded images using GPT-4o Vision API
   - Validates image matches user's description (primary validation)
   - Checks if image matches ordered product (secondary, informational)
   - Extracts defect labels, severity, and probable cause
   - Falls back to description-based analysis if API unavailable

2. **DescriptionComparison** (workflow node)
   - Compares OpenAI-generated image description with user's text description
   - Uses embedding similarity (SentenceTransformers) to compute cosine similarity
   - Early rejection if similarity below threshold (default: 0.50)

3. **PolicyAgent** (`app/services/policy_agent.py`)
   - Embeds defect description using SentenceTransformers
   - Queries ChromaDB for relevant policy clauses (RAG)
   - Uses GPT-4o to interpret policies and determine approval/rejection
   - Returns matched policies and confidence score

4. **ResolutionAgent** (`app/services/resolution_agent.py`)
   - Determines decision (APPROVED/REJECTED/ESCALATE_TO_HUMAN) based on business rules
   - Calculates confidence score for the decision using weighted average:
     - Policy confidence (40% weight)
     - Time window compliance (20% weight)
     - Description similarity (20% weight, if available)
     - Vision confidence (20% weight, if available)
     - Probable cause alignment (10% weight, if available)
   - Applies 30-day return window rule
   - Auto-approves WRONG_ITEM cases when validated

5. **CommunicationAgent** (`app/services/communication_agent.py`)
   - Generates user-facing messages using GPT-4o
   - Falls back to templates if API unavailable

### Confidence Score

The confidence score represents the system's certainty that its decision (APPROVED/REJECTED) is correct. It is calculated after the decision is made using a weighted average of available factors.

For ESCALATE_TO_HUMAN, confidence is set to low (≤0.3) to indicate uncertainty.

### Image Validation

The system validates images based on:
- **Primary**: Does the image match what the user is describing?
- **Secondary**: Does the image match the ordered product? (informational only)

Only rejects if the image doesn't match the user's description. For WRONG_ITEM cases, an image showing a different product is expected and valid.

## API Endpoints

### User Endpoints

- `GET /api/user/orders?category={category}` - Get orders (optional category filter)
- `GET /api/user/orders/{order_id}` - Get order details
- `POST /api/user/returns` - Create return request
  ```json
  {
    "order_id": "ORD-001000",
    "description": "The screen is completely cracked",
    "damage_type": "PHYSICAL",
    "category": "Electronics",
    "media_base64": [
      {
        "data": "base64_string",
        "mime_type": "image/jpeg",
        "filename": "image1.jpg"
      }
    ]
  }
  ```
- `GET /api/user/returns/{order_id}` - Get return details

### Admin Endpoints

- `GET /api/admin/manual-reviews` - Get pending manual reviews
- `GET /api/admin/manual-reviews/{return_id}` - Get review details
- `POST /api/admin/manual-reviews/{return_id}/decision` - Submit admin decision
  ```json
  {
    "decision": "APPROVED",
    "note": "Verified the issue. Return approved."
  }
  ```
- `GET /api/admin/ai-approved` - Get all AI-approved returns
- `GET /api/admin/ai-rejected` - Get all AI-rejected returns
- `GET /api/admin/ai-decisions/{return_id}` - Get details of an AI-processed return

### Development Endpoints

- `POST /api/dev/seed` - Seed mock data

## Business Rules

### Damage Types

Supported damage types:
- PHYSICAL
- FUNCTIONAL (Electronics only, requires manual review)
- COSMETIC
- PACKAGING
- MISSING_PARTS
- WRONG_ITEM (auto-approved when validated)
- SIZE_ISSUE
- COLOR_ISSUE
- QUALITY_ISSUE
- OTHER

### Processing Flow

- **FUNCTIONAL damage**: Always routed to manual review (no AI processing)
- **All other damage types**: Processed through AI pipeline

### Decision Rules

- **APPROVED**: Policy approves + Policy confidence ≥ threshold (0.60) + Within 30-day window
- **REJECTED**: Policy rejects OR Outside 30-day window OR User damage + Policy rejects
- **ESCALATE_TO_HUMAN**: Policy confidence < 0.30 OR Uncertain cause + Low policy confidence
- **WRONG_ITEM**: Auto-approved if validated and within 30-day window

### Early Rejection

- If description similarity < 0.50 (configurable), return is rejected before policy matching

## Configuration

Configuration is set via environment variables or `.env` file in the `backend/` directory:

- `OPENAI_API_KEY`: OpenAI API key
- `PHYSICAL_CONFIDENCE_THRESHOLD`: Confidence threshold for approvals (default: `0.60`)
- `DESCRIPTION_SIMILARITY_THRESHOLD`: Minimum similarity threshold (default: `0.50`)

**Example `.env` file:**
```bash
OPENAI_API_KEY=your_key_here
PHYSICAL_CONFIDENCE_THRESHOLD=0.60
DESCRIPTION_SIMILARITY_THRESHOLD=0.50
```

## Database Schema

**SQLite Tables:**
- `orders`: order_id, product_name, product_category, purchase_date, status
- `returns`: order_id, damage_type, description, status, ai_decision, ai_confidence, ai_reason, admin_decision, admin_note
- `policies`: policy_id, product_category, title, text

**ChromaDB Collection:**
- Collection: `returns_policies`
- Documents: Policy clause texts
- Metadata: product_category, title, policy_id
- Embeddings: Generated using SentenceTransformers

## Project Structure

```
autonomous-return-agent/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── db.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── embedding_service.py
│   │   ├── chroma_client.py
│   │   ├── mock_data.py
│   │   └── services/
│   │       ├── vision_agent.py
│   │       ├── policy_agent.py
│   │       ├── resolution_agent.py
│   │       ├── communication_agent.py
│   │       ├── returns_workflow.py
│   │       ├── returns_service.py
│   │       └── admin_service.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── routes/
│   │   └── styles/
│   └── package.json
├── .gitignore
└── README.md
```

## Development

### Database Reset

To reset the database:
```bash
# Delete SQLite database
rm backend/returns.db

# Delete ChromaDB data
rm -rf backend/chroma_db

# Restart server (data will be reseeded on startup)
```

### Running from Project Root

When running the backend, ensure you're in the `backend/` directory or use:
```bash
python -m app.main
```

## OpenAI API

### Getting an API Key

1. Sign up at [OpenAI Platform](https://platform.openai.com/)
2. Navigate to API Keys section
3. Create a new secret key
4. Add it to your `.env` file or environment variables

### Features with API Key

- GPT-4o Vision: Image analysis for defect detection
- GPT-4o: Policy interpretation and message generation

### Without API Key

The system uses fallback methods:
- Description-based defect analysis (keyword matching)
- Template-based policy interpretations
- Template-based user messages
