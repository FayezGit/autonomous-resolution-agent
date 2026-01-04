"""Simple test to verify Opik traces are working."""
import requests
import time

API_BASE = "http://localhost:8000"

print("=" * 60)
print("Testing Opik Trace Generation")
print("=" * 60)

# Get an available order
print("\n1. Getting available order...")
try:
    orders_response = requests.get(f"{API_BASE}/api/user/orders")
    if orders_response.status_code == 200:
        orders = orders_response.json()
        if orders:
            order = orders[0]
            order_id = order["order_id"]
            category = order["product_category"]
            print(f"   ✓ Using order: {order_id} (Category: {category})")
        else:
            print("   ✗ No orders available")
            exit(1)
    else:
        print(f"   ✗ Failed to get orders: {orders_response.status_code}")
        exit(1)
except Exception as e:
    print(f"   ✗ Error: {e}")
    exit(1)

# Create a return request
print("\n2. Creating return request (this will generate traces)...")
return_data = {
    "order_id": order_id,
    "description": "Item is damaged and needs return",
    "damage_type": "PHYSICAL",
    "category": category,
    "media_base64": []
}

try:
    response = requests.post(
        f"{API_BASE}/api/user/returns",
        json=return_data,
        headers={"Content-Type": "application/json"},
        timeout=60
    )
    
    if response.status_code == 201:
        result = response.json()
        print(f"   ✓ Return created successfully!")
        print(f"   Return ID: {result.get('id')}")
        print(f"   Status: {result.get('status')}")
        print(f"   AI Decision: {result.get('ai_decision')}")
    else:
        print(f"   ✗ Request failed: {response.status_code}")
        print(f"   Response: {response.text}")
except Exception as e:
    print(f"   ✗ Error: {e}")

print("\n3. Waiting 5 seconds for traces to be sent...")
time.sleep(5)

print("\n" + "=" * 60)
print("✓ Test complete!")
print("=" * 60)
print("\nNow check your Opik dashboard:")
print("https://www.comet.com/opik/manna-oleeviya/projects/Auto/traces")
print("\nRefresh the page to see new traces.")
print("=" * 60)

