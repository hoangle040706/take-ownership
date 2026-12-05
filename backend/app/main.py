"""Main FastAPI application."""

from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from .db import engine, metadata
from .models import products, orders, order_items
from .routes import products as product_routes
from .routes import orders as order_routes

# Create tables
metadata.create_all(engine)

app = FastAPI(title="Take Ownership Shop")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for images
SEED_PATH = Path(__file__).parent.parent.parent / "seed"
if SEED_PATH.exists():
    app.mount("/images", StaticFiles(directory=SEED_PATH / "images"), name="images")

# Include routers
app.include_router(product_routes.router)
app.include_router(order_routes.router)


@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}
