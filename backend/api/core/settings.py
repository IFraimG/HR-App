from dotenv import load_dotenv
import os

load_dotenv()

DB_HOST = os.environ.get('DB_HOST')
DB_USER = os.environ.get('DB_USER')
DB_NAME = os.environ.get('DB_NAME')
DB_PASS = os.environ.get('DB_PASS')
DB_PORT = os.environ.get('DB_PORT')
ADMIN_ID = os.environ.get('ADMIN_ID')
ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME')
ADMIN_FIRST_NAME = os.environ.get('ADMIN_FIRST_NAME')
ADMIN_LAST_NAME = os.environ.get('ADMIN_LAST_NAME')



DATABASE_URL = f'postgresql+asyncpg://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}'
ALEMBIC_URL = f'postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}'

DATE_FORMAT = '%m/%d/%Y %H:%M UTC' #%m/%d/%Y - 
# '6/29/2011 4:52:48 AM UTC'

SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# ML API settings
ML_API_URL = os.environ.get('ML_API_URL', 'https://node-api.datasphere.yandexcloud.net/score')
ML_NODE_ID = os.environ.get('ML_NODE_ID', 'bt12cfdr48h5pnksl4gh')
ML_FOLDER_ID = os.environ.get('ML_FOLDER_ID', 'b1grtsvvt97cffa4feas')
ML_TOKEN = os.environ.get('ML_TOKEN', '')