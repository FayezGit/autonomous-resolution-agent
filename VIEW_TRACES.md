# How to View Opik Traces

## Quick Start Guide

### 1. Access Your Opik Dashboard

**Direct URL:**
```
https://www.comet.com/opik/manna-oleeviya/projects/Auto
```

Or navigate manually:
1. Go to https://www.comet.com/opik
2. Login with your Comet account
3. Select workspace: `manna-oleeviya`
4. Select project: `Auto`

### 2. Start Your Application

Open a terminal and run:
```bash
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Expected output:**
```
Initializing database...
✓ Opik tracing initialized successfully
  Workspace: manna-oleeviya
  Project: Auto
Seeding mock data...
Startup complete!
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 3. Generate Traces

**Option A: Use the Test Script** (Recommended)
```bash
# In a new terminal
cd backend
python test_opik_tracing.py
```

**Option B: Use curl**
```bash
curl -X POST "http://localhost:8000/api/user/returns" \
  -H "Content-Type: application/json" \
  -d "{\"order_id\": \"ORD-001000\", \"description\": \"Screen is cracked\", \"damage_type\": \"PHYSICAL\", \"category\": \"Electronics\"}"
```

**Option C: Use Your Frontend**
1. Start frontend: `cd frontend && npm run dev`
2. Navigate to http://localhost:3000
3. Create a return request through the UI

### 4. View Traces in Dashboard

After making a request, go to your Opik dashboard. You'll see:

#### Trace Hierarchy:

```
process_ai_return (Main Trace)
├── vision_node
│   └── vision_agent_analyze (LLM Call)
│       ├── Input: description, damage_type, category
│       ├── OpenAI Request: GPT-4o Vision
│       └── Output: VisionAgentOutput
├── description_comparison_node
├── policy_node
│   └── policy_agent_interpret (LLM Call)
│       ├── Input: policy_texts, description
│       ├── OpenAI Request: GPT-4o
│       └── Output: Policy interpretation
├── resolution_node
└── communication_node
    └── communication_agent_generate (LLM Call)
        ├── Input: resolution_output
        ├── OpenAI Request: GPT-4o
        └── Output: User message
```

### 5. What You Can See in Each Trace

**For LLM Spans** (`vision_agent_analyze`, `policy_agent_interpret`, `communication_agent_generate`):
- **Model**: gpt-4o
- **Input Messages**: Full prompt and system messages
- **Response**: Complete LLM response
- **Token Usage**: Input tokens, output tokens, total tokens
- **Cost**: Estimated cost for the call
- **Latency**: Request duration
- **Metadata**: Custom tags and information

**For Workflow Nodes**:
- **Input State**: Workflow state at node entry
- **Output State**: Workflow state after node execution
- **Duration**: Time spent in the node
- **Child Spans**: Nested LLM calls within the node

### 6. Dashboard Features

**Filtering:**
- Filter by trace name
- Filter by type (llm, general, tool)
- Filter by time range
- Search by metadata

**Views:**
- **Trace List**: See all traces in a table
- **Trace Detail**: Click any trace to see full details
- **Timeline View**: See traces on a timeline
- **Comparison**: Compare multiple traces side-by-side

**Analytics:**
- Token usage over time
- Cost tracking
- Latency metrics
- Success/failure rates

### 7. Real-time Updates

- Traces appear in the dashboard within seconds
- Refresh the page to see new traces
- Use the auto-refresh feature if available

## Troubleshooting

### No Traces Appearing?

1. **Check Opik is initialized:**
   - Look for "✓ Opik tracing initialized successfully" in startup logs

2. **Verify API Key:**
   ```bash
   python -c "from app.config import settings; print('API Key:', 'Set' if settings.opik_api_key else 'NOT SET')"
   ```

3. **Check Network:**
   - Ensure your app can reach https://www.comet.com
   - Check firewall settings

4. **Verify Requests:**
   - Make sure you're making requests that trigger LLM calls
   - Check application logs for errors

### Traces Incomplete?

- Ensure `OPENAI_API_KEY` is set (required for LLM calls)
- Check that the workflow completes successfully
- Review application logs for any errors

## Example: What a Complete Trace Looks Like

When you click on `process_ai_return` trace, you'll see:

**Trace Overview:**
- Name: `process_ai_return`
- Type: `general`
- Duration: ~2-5 seconds (depending on LLM calls)
- Status: Success/Error

**Spans (Child Traces):**
1. `vision_node` → Contains `vision_agent_analyze` LLM call
2. `description_comparison_node` → Embedding similarity check
3. `policy_node` → Contains `policy_agent_interpret` LLM call
4. `resolution_node` → Business logic decision
5. `communication_node` → Contains `communication_agent_generate` LLM call

**LLM Span Details** (example for `vision_agent_analyze`):
- **Input**: 
  - description: "The screen is completely cracked"
  - damage_type: "PHYSICAL"
  - category: "Electronics"
- **OpenAI Call**:
  - Model: gpt-4o
  - Messages: [system prompt, user prompt with image]
  - Max tokens: 500
  - Temperature: 0.2
- **Output**:
  - defect_label: "cracked_screen"
  - estimated_severity: "severe"
  - vision_confidence: 0.95
- **Metrics**:
  - Tokens used: 450
  - Cost: $0.XX
  - Latency: 1.2s

## Next Steps

1. **Start your server** and make a test request
2. **Open the Opik dashboard** and explore the traces
3. **Click through the trace hierarchy** to see nested spans
4. **Review LLM call details** to see prompts and responses
5. **Use filters** to find specific traces

Happy tracing! 🚀






