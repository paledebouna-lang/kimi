import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { MapPin, Bed, Bath, Maximize, Phone, Heart, ArrowLeft } from 'lucide-react';
import { axiosInstance } from '../App';
import { toast } from 'sonner';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';

const PropertyDetail = ({ currentUser }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const res = await axiosInstance.get(`/properties/${id}`);
      setProperty(res.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async () => {
    if (!currentUser) {
      toast.error('Connectez-vous pour ajouter aux favoris');
      return;
    }
    
    try {
      if (isFavorite) {
        await axiosInstance.delete(`/favorites/${currentUser.id}/${property.id}`);
        setIsFavorite(false);
        toast.success('Retiré des favoris');
      } else {
        await axiosInstance.post('/favorites', {
          user_id: currentUser.id,
          property_id: property.id
        });
        setIsFavorite(true);
        toast.success('Ajouté aux favoris');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar currentUser={currentUser} />
        <div data-testid="property-loading" className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#005DAA]"></div>
        </div>
      </div>
    );
  }

  if (!property) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentUser={currentUser} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Button
          data-testid="back-button"
          onClick={() => navigate(-1)}
          variant="outline"
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            <div data-testid="property-image" className="relative rounded-2xl overflow-hidden h-96">
              <img
                src={property.photos[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200'}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              <Badge className="absolute top-4 left-4 bg-[#005DAA] text-white">
                {property.property_type === 'vente' ? 'Vente' : 'Location'}
              </Badge>
            </div>
            
            <div data-testid="property-details" className="glass-card p-8 rounded-2xl space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{property.title}</h1>
                <div className="flex items-center text-gray-600 mt-3">
                  <MapPin className="w-5 h-5 mr-2" />
                  <span>{property.address}, {property.neighborhood}, {property.city}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                {property.bedrooms && (
                  <div className="flex items-center text-gray-700">
                    <Bed className="w-5 h-5 mr-2" />
                    <span className="font-medium">{property.bedrooms} chambres</span>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="flex items-center text-gray-700">
                    <Bath className="w-5 h-5 mr-2" />
                    <span className="font-medium">{property.bathrooms} salles de bain</span>
                  </div>
                )}
                {property.surface_area && (
                  <div className="flex items-center text-gray-700">
                    <Maximize className="w-5 h-5 mr-2" />
                    <span className="font-medium">{property.surface_area} m²</span>
                  </div>
                )}
              </div>
              
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-bold mb-3">Description</h3>
                <p className="text-gray-700 leading-relaxed">{property.description}</p>
              </div>
            </div>
            
            {/* Map */}
            <div data-testid="property-map" className="glass-card p-6 rounded-2xl">
              <h3 className="text-lg font-bold mb-4">Localisation</h3>
              <div className="h-96 rounded-xl overflow-hidden">
                <APIProvider apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || ''}>
                  <Map
                    defaultCenter={{ lat: property.latitude, lng: property.longitude }}
                    defaultZoom={15}
                    mapId="k2-property-map"
                  >
                    <AdvancedMarker position={{ lat: property.latitude, lng: property.longitude }}>
                      <Pin background="#005DAA" borderColor="#FFD700" glyphColor="#FFF" />
                    </AdvancedMarker>
                  </Map>
                </APIProvider>
              </div>
            </div>
          </div>
          
          {/* Contact Card */}
          <div className="lg:col-span-1">
            <div data-testid="contact-card" className="glass-card p-8 rounded-2xl space-y-6 sticky top-24">
              <div>
                <p className="text-4xl font-bold text-[#005DAA]">
                  {new Intl.NumberFormat('fr-FR').format(property.price)} FCFA
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {property.property_type === 'location' && '/ mois'}
                </p>
              </div>
              
              <div className="space-y-3">
                <Button data-testid="contact-button" className="w-full btn-primary text-white py-6">
                  <Phone className="w-5 h-5 mr-2" />
                  Contacter le vendeur
                </Button>
                
                <Button
                  data-testid="favorite-detail-button"
                  onClick={handleFavorite}
                  variant="outline"
                  className="w-full py-6"
                >
                  <Heart className={`w-5 h-5 mr-2 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                  {isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </Button>
              </div>
              
              <div className="pt-6 border-t border-gray-200 text-sm text-gray-600">
                <p>Annonce publiée le {new Date(property.created_at).toLocaleDateString('fr-FR')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;