"""Direct test of Opik tracing to verify it's working."""
import opik
from app.config import settings

# Configure Opik
opik.configure(
    api_key=settings.opik_api_key,
    workspace=settings.opik_workspace
)

print(f"Opik configured:")
print(f"  Workspace: {settings.opik_workspace}")
print(f"  Project: {settings.opik_project_name}")
print(f"  Tracing Active: {opik.is_tracing_active()}")

# Test with @track decorator
from opik import track

@track(name="test_trace_direct", type="llm", project_name=settings.opik_project_name, flush=True)
def test_function():
    """Test function to generate a trace."""
    return {"result": "success", "message": "This is a test trace"}

print("\nCalling test function...")
result = test_function()
print(f"Result: {result}")

# Flush traces
print("\nFlushing traces...")
opik.flush_tracker()
print("✓ Traces flushed!")

print("\n" + "="*60)
print("Check your Opik dashboard in 30 seconds:")
print(f"https://www.comet.com/opik/{settings.opik_workspace}/projects/{settings.opik_project_name}/traces")
print("="*60)






