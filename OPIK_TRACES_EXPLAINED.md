# Understanding Your Opik Traces

## What You're Seeing

### 1. **Trace Hierarchy (Left Panel)**

The traces are organized in a tree structure showing the flow of your application:

```
process_ai_return (19.2s) ← Main workflow trace
├── vision_node (6.4s) ← Workflow step: Image analysis
│   └── vision_agent_analyze (LLM call) ← GPT-4o Vision API call
├── description_comparison_node (0.3s) ← Description similarity check
├── policy_node (7.6s) ← Policy matching step
│   └── policy_agent_interpret (LLM call) ← GPT-4o policy interpretation
├── resolution_node ← Decision making
└── communication_node ← Message generation
    └── communication_agent_generate (LLM call) ← GPT-4o message generation
```

### 2. **What Each Trace Means**

#### **`process_ai_return`** (Main Trace - 19.2 seconds)
- **What it is**: The entire return request processing workflow
- **Duration**: Total time from start to finish (19.2 seconds)
- **Contains**: All the sub-steps below it
- **Input**: The return request data (order_id, description, images, etc.)
- **Output**: The final Return object with AI decision

#### **`vision_node`** (6.4 seconds)
- **What it is**: The workflow step that analyzes uploaded images
- **What it does**: 
  - Takes the uploaded image (cracked phone screen)
  - Sends it to GPT-4o Vision
  - Extracts defect information
- **Contains**: `vision_agent_analyze` LLM call

#### **`vision_agent_analyze`** (LLM Call)
- **What it is**: Direct call to OpenAI GPT-4o Vision API
- **What it does**: Analyzes the image and extracts:
  - Defect type (cracked screen)
  - Severity
  - Physical damage assessment
- **You can see**: 
  - The image that was analyzed
  - The prompt sent to GPT-4o
  - The response from GPT-4o
  - Token usage and cost

#### **`description_comparison_node`** (0.3 seconds)
- **What it is**: Compares user's text description with AI's image analysis
- **What it does**: Calculates similarity score to detect mismatches
- **Fast**: Uses embeddings, not LLM, so it's quick

#### **`policy_node`** (7.6 seconds)
- **What it is**: Matches the defect with return policy clauses
- **What it does**:
  - Searches ChromaDB for relevant policies
  - Uses GPT-4o to interpret if the defect is covered
- **Contains**: `policy_agent_interpret` LLM call

#### **`policy_agent_interpret`** (LLM Call)
- **What it is**: GPT-4o call to interpret policy clauses
- **What it does**: Determines if the defect qualifies for return/refund
- **You can see**: 
  - Which policies were retrieved
  - The interpretation prompt
  - GPT-4o's decision reasoning

#### **`resolution_node`**
- **What it is**: Makes the final decision (APPROVE/REJECT/MANUAL_REVIEW)
- **What it does**: Combines all information to decide

#### **`communication_node`**
- **What it is**: Generates user-facing message
- **Contains**: `communication_agent_generate` LLM call

#### **`communication_agent_generate`** (LLM Call)
- **What it is**: GPT-4o call to generate friendly message
- **What it does**: Creates the message sent to the user

### 3. **What the Data Shows**

#### **Input Section**
- **`order_id: ORD-001158`**: The order being returned
- **`db`**: Database session (not shown in detail)
- **`return_data`**: The return request details

#### **Attachments**
- **Image**: The cracked phone screen photo you uploaded
- This is what GPT-4o Vision analyzed

#### **Output Section**
- **Return object**: The final result with:
  - Status (APPROVED/REJECTED/MANUAL_REVIEW)
  - AI decision
  - AI confidence score
  - AI reasoning
  - User message

### 4. **Duration Times**

- **19.2s total**: Entire workflow
- **6.4s vision_node**: Image analysis (includes LLM call)
- **7.6s policy_node**: Policy matching (includes LLM call)
- **0.3s description_comparison**: Fast embedding comparison

**Why it takes time**: 
- LLM calls to GPT-4o take several seconds each
- Image processing adds time
- Multiple sequential steps add up

### 5. **What You Can Do in Opik**

1. **Click any trace** to see:
   - Input/Output data
   - LLM prompts and responses
   - Token usage and costs
   - Timing breakdown

2. **View LLM details**:
   - Click on `vision_agent_analyze` or `policy_agent_interpret`
   - See the exact prompt sent to GPT-4o
   - See the response received
   - See token counts and estimated cost

3. **Debug issues**:
   - If a return is rejected incorrectly, check the traces
   - See what the AI "saw" in the image
   - See what policies were considered
   - Understand the decision reasoning

4. **Monitor performance**:
   - Track how long each step takes
   - Identify bottlenecks
   - Monitor LLM costs

### 6. **Metrics You Can Track**

- **Latency**: How long each step takes
- **Cost**: Token usage × pricing for each LLM call
- **Success Rate**: How many returns are auto-approved vs manual review
- **Error Rate**: Failed traces or exceptions

## Summary

Your traces show the complete journey of a return request:
1. **Image uploaded** → Vision AI analyzes it
2. **Description checked** → Compared with image analysis
3. **Policies searched** → Relevant return policies found
4. **Decision made** → APPROVE/REJECT/MANUAL_REVIEW
5. **Message generated** → User-friendly response created

Each step is traced, so you can see exactly what happened and why the AI made its decision!






