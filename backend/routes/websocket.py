from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, List
import json

router = APIRouter()

# { item_id: [WebSocket, ...] }
active_connections: Dict[int, List[WebSocket]] = {}


async def broadcast(item_id: int, message: dict):
    connections = active_connections.get(item_id, [])
    dead = []
    for ws in connections:
        try:
            await ws.send_text(json.dumps(message))
        except Exception:
            dead.append(ws)
    for ws in dead:
        connections.remove(ws)


@router.websocket("/ws/auction/{item_id}")
async def auction_websocket(websocket: WebSocket, item_id: int):
    await websocket.accept()
    active_connections.setdefault(item_id, []).append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            # Broadcast new bid to all watchers of this item
            await broadcast(item_id, {
                "type": "new_bid",
                "item_id": item_id,
                "amount": message.get("amount"),
                "bidder": message.get("bidder"),
                "timestamp": message.get("timestamp"),
            })
    except WebSocketDisconnect:
        active_connections[item_id].remove(websocket)
