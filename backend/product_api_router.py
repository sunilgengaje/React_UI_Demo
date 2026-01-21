from fastapi import APIRouter, Depends
from app.schemas.dynamic import DynamicResponse
from app.core.auth import token_auth
from sqlalchemy.orm import Session
from app.core.deps import get_db
from app.models.product import Product
from uuid import uuid4
import base64

router = APIRouter()

@router.post("/products", response_model=DynamicResponse)
def add_product(product: dict, user=Depends(token_auth), db: Session = Depends(get_db)):
    # Convert sizes to comma-separated string for storage
    sizes = product.get("sizes")
    if isinstance(sizes, list):
        sizes_str = ",".join(sizes)
    else:
        sizes_str = str(sizes) if sizes else ""

    # Convert sizeQuantities dict to string for storage
    size_quantities = product.get("sizeQuantities")
    if isinstance(size_quantities, dict):
        size_quantities_str = str(size_quantities)
    else:
        size_quantities_str = "{}"

    image_blob = None
    if product.get("image"):
        try:
            # Accepts base64 string from UI
            image_blob = base64.b64decode(product["image"].split(",")[-1])
        except Exception:
            image_blob = None

    db_product = Product(
        id=str(uuid4()),
        name=product.get("name", ""),
        category=product.get("category", ""),
        color=product.get("color", ""),
        purchase_price=product.get("purchasePrice", 0),
        price=product.get("price", 0),
        original_price=product.get("originalPrice", 0),
        discount=product.get("discount", 0),
        barcode=product.get("barcode", ""),
        description=product.get("description", ""),
        is_set=product.get("is_set", False),
        sizes=sizes_str,
        set_count=product.get("setCount", 1),
        size_quantities=size_quantities_str,
        vendor_id=product.get("vendor", {}).get("label", "") if isinstance(product.get("vendor"), dict) else product.get("vendor", ""),
        image_url=product.get("image_url"),
        image_blob=image_blob
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return DynamicResponse(
        status="success",
        data={"product_id": db_product.id},
        message="Product saved successfully"
    )
