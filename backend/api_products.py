from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import mysql.connector
from mysql.connector import Error
import os

app = FastAPI()

# Allow CORS for frontend dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MySQL connection config (update with your credentials)
MYSQL_CONFIG = {
    'host': 'localhost',
    'user': 'your_mysql_user',
    'password': 'your_mysql_password',
    'database': 'your_database_name',
    'port': 3306
}

def get_db():
    try:
        conn = mysql.connector.connect(**MYSQL_CONFIG)
        yield conn
    finally:
        if conn.is_connected():
            conn.close()

class ProductIn(BaseModel):
    name: str
    category: str
    price: float
    originalPrice: float
    purchasePrice: float
    discount: float
    description: Optional[str] = None
    barcode: str
    color: str
    is_set: bool
    sizes: List[str]
    setCount: int
    sizeQuantities: dict
    image: Optional[str] = None  # base64 or URL

@app.post("/api/products/add")
def add_product(product: ProductIn, db=Depends(get_db)):
    try:
        cursor = db.cursor()
        sql = """
        INSERT INTO products
        (name, category, price, original_price, purchase_price, discount, description, barcode, color, is_set, sizes, set_count, size_quantities, image)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        cursor.execute(sql, (
            product.name,
            product.category,
            product.price,
            product.originalPrice,
            product.purchasePrice,
            product.discount,
            product.description,
            product.barcode,
            product.color,
            int(product.is_set),
            ','.join(product.sizes),
            product.setCount,
            str(product.sizeQuantities),
            product.image
        ))
        db.commit()
        return {"message": "Product added successfully"}
    except Error as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
