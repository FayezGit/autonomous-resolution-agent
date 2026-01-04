"""
Test script to generate Opik traces.
Run this after starting your FastAPI server to generate test traces.
"""
import requests
import json
import time

API_BASE = "http://localhost:8000"

def test_return_request():
    """Create a test return request to generate traces."""
    print("Creating test return request...")
    
    # First, get an available order
    try:
        orders_response = requests.get(f"{API_BASE}/api/user/orders")
        if orders_response.status_code == 200:
            orders = orders_response.json()
            if orders:
                # Use the first available order
                order = orders[0]
                order_id = order["order_id"]
                category = order["product_category"]
                print(f"Using order: {order_id} (Category: {category})")
            else:
                print("No orders available. Using default order.")
                order_id = "ORD-001000"
                category = "Electronics"
        else:
            order_id = "ORD-001000"
            category = "Electronics"
    except:
        order_id = "ORD-001000"
        category = "Electronics"
    
    # Test data for a return request
    return_data = {
        "order_id": order_id,
        "description": "The item is damaged and needs to be returned",
        "damage_type": "PHYSICAL",
        "category": category,
        "media_base64": []  # No image for this test
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/api/user/returns",
            json=return_data,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 201:
            result = response.json()
            print(f"[SUCCESS] Return request created successfully!")
            print(f"  Return ID: {result.get('id')}")
            print(f"  Status: {result.get('status')}")
            print(f"  AI Decision: {result.get('ai_decision')}")
            print(f"  AI Confidence: {result.get('ai_confidence')}")
            print("\n[SUCCESS] Traces should now be visible in your Opik dashboard!")
            print(f"  Dashboard: https://www.comet.com/opik/manna-oleeviya/projects/Auto")
        else:
            print(f"[ERROR] HTTP {response.status_code}")
            print(f"  Response: {response.text}")
    except requests.exceptions.ConnectionError:
        print("[ERROR] Could not connect to server")
        print("  Make sure the FastAPI server is running on http://localhost:8000")
        print("  Start it with: python -m uvicorn app.main:app --host 0.0.0.0 --port 8000")
    except Exception as e:
        print(f"[ERROR] {str(e)}")

if __name__ == "__main__":
    print("=" * 60)
    print("Opik Tracing Test Script")
    print("=" * 60)
    print("\nThis script will create a test return request")
    print("which will generate traces in your Opik dashboard.\n")
    
    # Wait a moment for user to read
    time.sleep(2)
    
    test_return_request()
    
    print("\n" + "=" * 60)
    print("NEXT STEPS:")
    print("1. Open your Opik dashboard:")
    print("   https://www.comet.com/opik/manna-oleeviya/projects/Auto")
    print("2. Look for traces named:")
    print("   - process_ai_return (main trace)")
    print("   - vision_agent_analyze (LLM call)")
    print("   - policy_agent_interpret (LLM call)")
    print("   - communication_agent_generate (LLM call)")
    print("3. Click on any trace to see detailed information")
    print("=" * 60)

