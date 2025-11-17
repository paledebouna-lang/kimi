from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import googlemaps
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Google Maps client (optional)
try:
    gmaps_key = os.environ.get('GOOGLE_MAPS_API_KEY', '')
    gmaps = googlemaps.Client(key=gmaps_key) if gmaps_key and gmaps_key != 'YOUR_GOOGLE_MAPS_KEY_HERE' else None
except Exception as e:
    gmaps = None
    logging.warning(f"Google Maps client not initialized: {e}")

# Create the main app
app = FastAPI(title="K2 Immobilier API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    name: str
    email: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    phone: str
    name: str
    email: Optional[str] = None

class UserLogin(BaseModel):
    phone: str
    otp: str

class Property(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    property_type: str  # "vente" ou "location"
    price: float
    currency: str = "FCFA"
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    surface_area: Optional[float] = None  # en m²
    address: str
    city: str
    neighborhood: str
    latitude: float
    longitude: float
    photos: List[str] = []
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "active"  # active, sold, rented

class PropertyCreate(BaseModel):
    title: str
    description: str
    property_type: str
    price: float
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    surface_area: Optional[float] = None
    address: str
    city: str
    neighborhood: str
    latitude: float
    longitude: float
    photos: List[str] = []
    user_id: str

class PropertySearch(BaseModel):
    property_type: Optional[str] = None
    city: Optional[str] = None
    neighborhood: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    min_bedrooms: Optional[int] = None
    min_surface: Optional[float] = None

class Favorite(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    property_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FavoriteCreate(BaseModel):
    user_id: str
    property_id: str

class EstimateRequest(BaseModel):
    property_type: str
    surface_area: float
    bedrooms: int
    bathrooms: int
    neighborhood: str
    city: str
    condition: str  # "neuf", "bon", "rénover"

class PaymentRequest(BaseModel):
    amount: float
    phone: str
    provider: str  # "orange", "mtn", "moov", "wave"

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=User)
async def register(input: UserCreate):
    """Inscription d'un nouvel utilisateur"""
    # Vérifier si l'utilisateur existe déjà
    existing = await db.users.find_one({"phone": input.phone}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Ce numéro existe déjà")
    
    user_dict = input.model_dump()
    user_obj = User(**user_dict)
    
    doc = user_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    return user_obj

@api_router.post("/auth/login")
async def login(input: UserLogin):
    """Connexion avec OTP (mockée)"""
    # Pour le MVP, on accepte n'importe quel OTP "1234"
    if input.otp != "1234":
        raise HTTPException(status_code=401, detail="OTP invalide")
    
    user = await db.users.find_one({"phone": input.phone}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    # Convertir les dates ISO en datetime
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    return {"user": user, "token": f"mock_token_{user['id']}"}

@api_router.get("/auth/me")
async def get_current_user(user_id: str):
    """Récupérer les infos de l'utilisateur connecté"""
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    return user

# ==================== PROPERTY ROUTES ====================

@api_router.post("/properties", response_model=Property)
async def create_property(input: PropertyCreate):
    """Créer une nouvelle annonce"""
    property_dict = input.model_dump()
    property_obj = Property(**property_dict)
    
    doc = property_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.properties.insert_one(doc)
    return property_obj

@api_router.get("/properties", response_model=List[Property])
async def get_properties(
    property_type: Optional[str] = None,
    city: Optional[str] = None,
    limit: int = 50
):
    """Récupérer toutes les annonces avec filtres optionnels"""
    query = {"status": "active"}
    
    if property_type:
        query["property_type"] = property_type
    if city:
        query["city"] = city
    
    properties = await db.properties.find(query, {"_id": 0}).limit(limit).to_list(limit)
    
    for prop in properties:
        if isinstance(prop.get('created_at'), str):
            prop['created_at'] = datetime.fromisoformat(prop['created_at'])
    
    return properties

@api_router.get("/properties/{property_id}", response_model=Property)
async def get_property(property_id: str):
    """Récupérer une annonce par son ID"""
    prop = await db.properties.find_one({"id": property_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Annonce non trouvée")
    
    if isinstance(prop.get('created_at'), str):
        prop['created_at'] = datetime.fromisoformat(prop['created_at'])
    
    return prop

@api_router.post("/properties/search", response_model=List[Property])
async def search_properties(filters: PropertySearch):
    """Recherche avancée d'annonces"""
    query = {"status": "active"}
    
    if filters.property_type:
        query["property_type"] = filters.property_type
    if filters.city:
        query["city"] = filters.city
    if filters.neighborhood:
        query["neighborhood"] = filters.neighborhood
    if filters.min_price is not None:
        query["price"] = {"$gte": filters.min_price}
    if filters.max_price is not None:
        if "price" in query:
            query["price"]["$lte"] = filters.max_price
        else:
            query["price"] = {"$lte": filters.max_price}
    if filters.min_bedrooms is not None:
        query["bedrooms"] = {"$gte": filters.min_bedrooms}
    if filters.min_surface is not None:
        query["surface_area"] = {"$gte": filters.min_surface}
    
    properties = await db.properties.find(query, {"_id": 0}).limit(100).to_list(100)
    
    for prop in properties:
        if isinstance(prop.get('created_at'), str):
            prop['created_at'] = datetime.fromisoformat(prop['created_at'])
    
    return properties

@api_router.delete("/properties/{property_id}")
async def delete_property(property_id: str, user_id: str):
    """Supprimer une annonce"""
    prop = await db.properties.find_one({"id": property_id})
    if not prop:
        raise HTTPException(status_code=404, detail="Annonce non trouvée")
    
    if prop["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Non autorisé")
    
    await db.properties.delete_one({"id": property_id})
    return {"message": "Annonce supprimée"}

# ==================== FAVORITES ROUTES ====================

@api_router.get("/favorites/{user_id}", response_model=List[Property])
async def get_favorites(user_id: str):
    """Récupérer les favoris d'un utilisateur"""
    favorites = await db.favorites.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    property_ids = [f["property_id"] for f in favorites]
    
    if not property_ids:
        return []
    
    properties = await db.properties.find(
        {"id": {"$in": property_ids}},
        {"_id": 0}
    ).to_list(100)
    
    for prop in properties:
        if isinstance(prop.get('created_at'), str):
            prop['created_at'] = datetime.fromisoformat(prop['created_at'])
    
    return properties

@api_router.post("/favorites", response_model=Favorite)
async def add_favorite(input: FavoriteCreate):
    """Ajouter un favori"""
    # Vérifier si déjà en favoris
    existing = await db.favorites.find_one({
        "user_id": input.user_id,
        "property_id": input.property_id
    })
    if existing:
        raise HTTPException(status_code=400, detail="Déjà en favoris")
    
    fav_dict = input.model_dump()
    fav_obj = Favorite(**fav_dict)
    
    doc = fav_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.favorites.insert_one(doc)
    return fav_obj

@api_router.delete("/favorites/{user_id}/{property_id}")
async def remove_favorite(user_id: str, property_id: str):
    """Retirer un favori"""
    result = await db.favorites.delete_one({
        "user_id": user_id,
        "property_id": property_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favori non trouvé")
    
    return {"message": "Favori retiré"}

# ==================== ESTIMATION IA ====================

@api_router.post("/estimate")
async def estimate_price(input: EstimateRequest):
    """Estimation de prix avec IA GPT-5"""
    try:
        # Créer le prompt pour l'estimation
        prompt = f"""
Tu es un expert en évaluation immobilière en Côte d'Ivoire.

Données du bien :
- Type: {input.property_type}
- Surface: {input.surface_area} m²
- Chambres: {input.bedrooms}
- Salles de bain: {input.bathrooms}
- Quartier: {input.neighborhood}, {input.city}
- État: {input.condition}

Donne une estimation de prix en FCFA (fourchette min-max) et explique brièvement les facteurs pris en compte.
Réponds au format JSON:
{{
  "min_price": <nombre>,
  "max_price": <nombre>,
  "explanation": "<explication courte>"
}}
"""
        
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=f"estimate_{uuid.uuid4()}",
            system_message="Tu es un expert en immobilier en Côte d'Ivoire."
        ).with_model("openai", "gpt-5")
        
        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        # Parser la réponse
        import json
        try:
            result = json.loads(response)
        except:
            # Si la réponse n'est pas du JSON, créer une estimation par défaut
            result = {
                "min_price": input.surface_area * 500000,
                "max_price": input.surface_area * 750000,
                "explanation": response[:200]
            }
        
        return result
    except Exception as e:
        logging.error(f"Erreur estimation: {e}")
        # Fallback avec estimation basique
        base_price = input.surface_area * 600000
        return {
            "min_price": base_price * 0.8,
            "max_price": base_price * 1.2,
            "explanation": "Estimation basée sur la surface et le marché local moyen."
        }

# ==================== GEOCODING ====================

@api_router.post("/geocode")
async def geocode_address(address: str, city: str):
    """Convertir une adresse en coordonnées"""
    try:
        full_address = f"{address}, {city}, Côte d'Ivoire"
        result = gmaps.geocode(full_address)
        
        if not result:
            raise HTTPException(status_code=404, detail="Adresse non trouvée")
        
        location = result[0]['geometry']['location']
        formatted_address = result[0]['formatted_address']
        
        return {
            "latitude": location['lat'],
            "longitude": location['lng'],
            "formatted_address": formatted_address
        }
    except Exception as e:
        logging.error(f"Erreur geocoding: {e}")
        # Fallback avec coordonnées par défaut d'Abidjan
        return {
            "latitude": 5.345317,
            "longitude": -4.024429,
            "formatted_address": f"{address}, {city}"
        }

# ==================== PAYMENT (MOCKÉ) ====================

@api_router.post("/payment/initiate")
async def initiate_payment(input: PaymentRequest):
    """Initier un paiement Mobile Money (MOCKÉ pour MVP)"""
    # Simulation d'intégration CinetPay
    transaction_id = str(uuid.uuid4())
    
    return {
        "transaction_id": transaction_id,
        "status": "pending",
        "amount": input.amount,
        "provider": input.provider,
        "message": f"Composez *144# pour {input.provider.upper()} et entrez le code: {transaction_id[:6].upper()}",
        "mock": True
    }

@api_router.get("/payment/status/{transaction_id}")
async def get_payment_status(transaction_id: str):
    """Vérifier le statut d'un paiement (MOCKÉ)"""
    # Pour le MVP, on simule un paiement réussi après quelques secondes
    return {
        "transaction_id": transaction_id,
        "status": "success",
        "message": "Paiement confirmé (simulation)"
    }

# ==================== ROOT ====================

@api_router.get("/")
async def root():
    return {"message": "K2 Immobilier API - Made in Côte d'Ivoire 🇨🇮"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()