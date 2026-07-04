import os
from pathlib import Path
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# Collections
users_col = db.users
programs_col = db.programs


async def ensure_indexes():
    await users_col.create_index("id", unique=True)
    await users_col.create_index("email", unique=True)
    await programs_col.create_index("id", unique=True)
    await programs_col.create_index("owner_id")
    await programs_col.create_index("share_id")
