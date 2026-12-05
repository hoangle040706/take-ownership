"""Main FastAPI application."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .db import engine, metadata, seed_if_empty
from .models import order_items, orders, products  # noqa: F401
from .routes import orders as order_routes
from .routes import products as product_routes

# Create tables on import so TestClient without lifespan still works
metadata.create_all(engine)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed_if_empty()
    yield


app = FastAPI(title="Take Ownership Shop", lifespan=lifespan)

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
if (SEED_PATH / "images").exists():
    app.mount("/images", StaticFiles(directory=SEED_PATH / "images"), name="images")

# Include routers
app.include_router(product_routes.router)
app.include_router(order_routes.router)


@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}
