from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from routes import auth, items, bids, predict, websocket
from models.database import engine, Base


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Auction Site API",
    description="Full Stack Auction Platform with Predictive Bidding",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(items.router, prefix="/items", tags=["items"])
app.include_router(bids.router, prefix="/bids", tags=["bids"])
app.include_router(predict.router, prefix="/predict", tags=["predict"])
app.include_router(websocket.router, tags=["websocket"])


@app.get("/")
def root():
    return {"message": "Auction Site API", "docs": "/docs"}
