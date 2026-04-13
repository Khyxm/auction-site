from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from .database import Base


class ItemStatus(str, enum.Enum):
    active = "active"
    ended = "ended"
    cancelled = "cancelled"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_seller = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    items = relationship("Item", back_populates="seller")
    bids = relationship("Bid", back_populates="bidder")


class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String)
    category = Column(String, nullable=False)
    condition = Column(String, nullable=False)
    starting_price = Column(Float, nullable=False)
    reserve_price = Column(Float, nullable=True)
    current_price = Column(Float, nullable=False)
    image_url = Column(String, nullable=True)
    status = Column(Enum(ItemStatus), default=ItemStatus.active)
    ends_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    seller_id = Column(Integer, ForeignKey("users.id"))
    seller = relationship("User", back_populates="items")
    bids = relationship("Bid", back_populates="item", order_by="Bid.created_at.desc()")


class Bid(Base):
    __tablename__ = "bids"

    id = Column(Integer, primary_key=True, index=True)
    amount = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    item_id = Column(Integer, ForeignKey("items.id"))
    item = relationship("Item", back_populates="bids")

    bidder_id = Column(Integer, ForeignKey("users.id"))
    bidder = relationship("User", back_populates="bids")
