"""
FastAPI main application with routes for user and admin flows.
"""
import logging
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from app.db import get_db, init_db
from app.schemas import (
    OrderResponse,
    ReturnCreate,
    ReturnResponse,
    ReturnWithOrder,
    ManualReviewItem,
    ManualReviewDetail,
    AdminDecision
)
from app.services.returns_service import ReturnsService
from app.services.admin_service import AdminService
from app.models import Order, Return
from app.mock_data import seed_all
from app.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)

app = FastAPI(
    title="Autonomous Returns & Exchange API",
    description="API for processing return requests with AI agents",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Initialize database and seed data on startup."""
    print("Initializing database...")
    init_db()
    
    # Initialize OPIK tracing if configured
    try:
        if settings.opik_api_key and settings.opik_workspace:
            import opik
            opik.configure(
                api_key=settings.opik_api_key,
                workspace=settings.opik_workspace
            )
            print(f"✓ Opik tracing initialized successfully")
            print(f"  Workspace: {settings.opik_workspace}")
            print(f"  Project: {settings.opik_project_name or 'default'}")
            print(f"  OpenAI auto-tracking: Enabled (token usage, costs, LLM details)")
        else:
            print("⚠ Opik tracing not configured (missing OPIK_API_KEY or OPIK_WORKSPACE)")
    except ImportError:
        print("⚠ Opik package not installed. Install with: pip install opik")
    except Exception as e:
        print(f"⚠ Failed to initialize Opik: {str(e)}")
    
    from app.db import SessionLocal
    db = SessionLocal()
    try:
        print("Seeding mock data...")
        seed_all(db)
    finally:
        db.close()
    
    print("Startup complete!")

@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Autonomous Returns & Exchange API", "status": "running"}


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}

@app.get("/api/user/orders", response_model=List[OrderResponse])
async def get_user_orders(
    category: str = None,
    db: Session = Depends(get_db)
):
    """
    Get all orders for the user, optionally filtered by category.
    
    Args:
        category: Optional category filter (Crockery, Clothing, Electronics, Fashion, Footwear)
        db: Database session
    """
    query = db.query(Order)
    
    if category:
        query = query.filter(Order.product_category == category)
    
    orders = query.order_by(Order.purchase_date.desc()).all()
    return orders


@app.get("/api/user/orders/{order_id}", response_model=OrderResponse)
async def get_order_details(
    order_id: str,
    db: Session = Depends(get_db)
):
    """
    Get details of a specific order.
    
    Args:
        order_id: Order ID
        db: Database session
    """
    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order {order_id} not found"
        )
    return order


@app.post("/api/user/returns", response_model=ReturnResponse, status_code=status.HTTP_201_CREATED)
async def create_return_request(
    return_data: ReturnCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new return request.
    
    Flow:
    - FUNCTIONAL damage (Electronics only) → Manual review
    - PHYSICAL damage → AI pipeline (VisionAgent → PolicyAgent → ResolutionAgent)
    
    Args:
        return_data: Return request data
        db: Database session
    """
    try:
        return_obj = ReturnsService.process_return_request(db, return_data)
        db.commit()
        db.refresh(return_obj)
        return return_obj
    except ValueError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing return request: {str(e)}"
        )


@app.get("/api/user/returns/{order_id}", response_model=ReturnWithOrder)
async def get_return_by_order_id(
    order_id: str,
    db: Session = Depends(get_db)
):
    """
    Get return request details for an order.
    
    Args:
        order_id: Order ID
        db: Database session
    """
    return_obj = ReturnsService.get_return_by_order_id(db, order_id)
    if not return_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No return request found for order {order_id}"
        )
    
    return_obj.order = db.query(Order).filter(Order.order_id == order_id).first()
    return return_obj

@app.get("/api/user/all-returns", response_model=List[ReturnWithOrder])
async def get_all_user_returns(
    db: Session = Depends(get_db)
):
    """
    Get all return requests for the user with order details.
    
    Args:
        db: Database session
    """
    # In a real app, this would filter by customer_id from auth token
    # For now, we'll get all returns for the default user
    returns = db.query(Return).order_by(Return.created_at.desc()).all()
    
    # Attach order details to each return
    result = []
    for return_obj in returns:
        order = db.query(Order).filter(Order.order_id == return_obj.order_id).first()
        return_with_order = ReturnWithOrder.model_validate(return_obj)
        return_with_order.order = order
        result.append(return_with_order)
    
    return result

@app.get("/api/admin/manual-reviews", response_model=List[ManualReviewItem])
async def get_manual_reviews(
    db: Session = Depends(get_db)
):
    """
    Get all return requests pending manual review.
    
    Args:
        db: Database session
    """
    return AdminService.get_pending_reviews(db)


@app.get("/api/admin/manual-reviews/{return_id}", response_model=ManualReviewDetail)
async def get_manual_review_detail(
    return_id: int,
    db: Session = Depends(get_db)
):
    """
    Get full details of a return request for admin review.
    
    Args:
        return_id: Return request ID
        db: Database session
    """
    try:
        return AdminService.get_review_detail(db, return_id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@app.post("/api/admin/manual-reviews/{return_id}/decision", response_model=ReturnResponse)
async def submit_admin_decision(
    return_id: int,
    decision: AdminDecision,
    db: Session = Depends(get_db)
):
    """
    Submit admin decision for a manual review.
    
    Args:
        return_id: Return request ID
        decision: Admin decision and note
        db: Database session
    """
    try:
        return_obj = AdminService.submit_decision(db, return_id, decision)
        db.commit()
        db.refresh(return_obj)
        return return_obj
    except ValueError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error submitting decision: {str(e)}"
        )


@app.get("/api/admin/ai-approved", response_model=List[ManualReviewItem])
async def get_ai_approved_returns(
    db: Session = Depends(get_db)
):
    """
    Get all return requests approved by AI.
    
    Args:
        db: Database session
    """
    return AdminService.get_ai_approved_returns(db)


@app.get("/api/admin/ai-rejected", response_model=List[ManualReviewItem])
async def get_ai_rejected_returns(
    db: Session = Depends(get_db)
):
    """
    Get all return requests rejected by AI.
    
    Args:
        db: Database session
    """
    return AdminService.get_ai_rejected_returns(db)


@app.get("/api/admin/ai-decisions/{return_id}", response_model=ManualReviewDetail)
async def get_ai_decision_detail(
    return_id: int,
    db: Session = Depends(get_db)
):
    """
    Get full details of an AI-processed return request.
    
    Args:
        return_id: Return request ID
        db: Database session
    """
    try:
        return AdminService.get_ai_decision_detail(db, return_id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )

@app.get("/api/admin/manual-review-history", response_model=List[ManualReviewItem])
async def get_manual_review_history(
    db: Session = Depends(get_db)
):
    """
    Get all return requests that have been manually reviewed (completed reviews).
    
    Args:
        db: Database session
    """
    return AdminService.get_manual_review_history(db)


@app.get("/api/admin/manual-review-history/{return_id}", response_model=ManualReviewDetail)
async def get_manual_review_history_detail(
    return_id: int,
    db: Session = Depends(get_db)
):
    """
    Get full details of a manually reviewed return request (for history view).
    
    Args:
        return_id: Return request ID
        db: Database session
    """
    try:
        return AdminService.get_manual_review_detail(db, return_id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )

@app.post("/api/dev/seed")
async def seed_data_endpoint(db: Session = Depends(get_db)):
    """Development endpoint to seed mock data."""
    try:
        seed_all(db)
        return {"message": "Data seeded successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error seeding data: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

