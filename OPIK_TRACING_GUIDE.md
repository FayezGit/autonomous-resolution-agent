# Opik Tracing Guide

## How to View Traces in Opik Dashboard

### 1. Access Your Opik Dashboard

Your Opik dashboard is available at:
```
https://www.comet.com/opik/{workspace-name}/projects/{project-name}
```

Based on your configuration:
- **Workspace**: `manna-oleeviya`
- **Project**: `Auto`

**Dashboard URL**: https://www.comet.com/opik/manna-oleeviya/projects/Auto

### 2. Start Your Application

```bash
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

You should see on startup:
```
✓ Opik tracing initialized successfully
  Workspace: manna-oleeviya
  Project: Auto
```

### 3. Generate Traces

To see traces, you need to make API calls that trigger LLM interactions. Here are ways to generate traces:

#### Option A: Using the Frontend
1. Start your frontend: `cd frontend && npm run dev`
2. Navigate to http://localhost:3000
3. Create a return request with an image
4. This will trigger the full workflow and generate traces

#### Option B: Using curl/Postman
Make a POST request to create a return:

```bash
curl -X POST "http://localhost:8000/api/user/returns" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "ORD-001000",
    "description": "The screen is completely cracked",
    "damage_type": "PHYSICAL",
    "category": "Electronics",
    "media_base64": []
  }'
```

#### Option C: Using Python Script
See `test_opik_tracing.py` below for a test script.

### 4. What You'll See in Opik Dashboard

#### Traces Hierarchy:
1. **Top Level Trace**: `process_ai_return`
   - Contains the entire return processing workflow
   
2. **Workflow Node Spans**:
   - `vision_node` - Image analysis step
   - `description_comparison_node` - Description similarity check
   - `policy_node` - Policy matching step
   - `resolution_node` - Decision making step
   - `communication_node` - Message generation step

3. **LLM Call Spans** (nested within nodes):
   - `vision_agent_analyze` - GPT-4o Vision API call
   - `policy_agent_interpret` - GPT-4o policy interpretation
   - `communication_agent_generate` - GPT-4o message generation

### 5. Trace Details You Can View

For each trace/span, you can see:
- **Input/Output**: Function arguments and return values
- **Metadata**: Custom metadata and tags
- **Timing**: Start time, end time, duration
- **LLM Details** (for LLM spans):
  - Model used (gpt-4o)
  - Prompt messages
  - Response content
  - Token usage
  - Cost information
  - Latency metrics

### 6. Filtering and Searching

In the Opik dashboard, you can:
- Filter by trace name (e.g., "vision_agent_analyze")
- Filter by type (llm, general, tool)
- Search by metadata or tags
- View traces by time range
- Compare multiple traces

### 7. Real-time Updates

Traces appear in the dashboard in near real-time as your application processes requests. You may need to refresh the dashboard to see new traces.

## Troubleshooting

### No Traces Appearing?

1. **Check Opik Configuration**:
   ```bash
   python -c "from app.config import settings; print('API Key:', 'Set' if settings.opik_api_key else 'NOT SET')"
   ```

2. **Check Startup Logs**:
   Look for "✓ Opik tracing initialized successfully" message

3. **Verify API Key**:
   Ensure your `OPIK_API_KEY` in `.env` is correct

4. **Check Network**:
   Ensure your application can reach `https://www.comet.com`

### Traces Not Complete?

- Make sure you're making requests that trigger LLM calls
- Check that `OPENAI_API_KEY` is set (required for LLM calls)
- Verify the workflow completes successfully (check application logs)






