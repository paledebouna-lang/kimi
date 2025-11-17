import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, Maximize } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { axiosInstance } from '../App';
import { toast } from 'sonner';

export const PropertyCard = ({ property, currentUser, isFavorite, onFavoriteToggle }) => {
  const handleFavorite = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.error('Connectez-vous pour ajouter aux favoris');
      return;
    }
    
    try {
      if (isFavorite) {
        await axiosInstance.delete(`/favorites/${currentUser.id}/${property.id}`);
        toast.success('Retiré des favoris');
      } else {
        await axiosInstance.post('/favorites', {
          user_id: currentUser.id,
          property_id: property.id
        });
        toast.success('Ajouté aux favoris');
      }
      onFavoriteToggle && onFavoriteToggle();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  return (
    <Link to={`/property/${property.id}`} data-testid={`property-card-${property.id}`}>
      <div className="property-card glass-card rounded-2xl overflow-hidden group">
        <div className="relative h-64 overflow-hidden">
          <img
            src={property.photos[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <Button
            data-testid={`favorite-button-${property.id}`}
            onClick={handleFavorite}
            variant="secondary"
            size="icon"
            className="absolute top-4 right-4 rounded-full bg-white/90 hover:bg-white"
          >
            <Heart
              className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-700'}`}
            />
          </Button>
          <Badge className="absolute top-4 left-4 bg-[#005DAA] text-white">
            {property.property_type === 'vente' ? 'Vente' : 'Location'}
          </Badge>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{property.title}</h3>
            <div className="flex items-center text-gray-600 mt-2">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm">{property.neighborhood}, {property.city}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-sm text-gray-600">
            {property.bedrooms && (
              <div className="flex items-center">
                <Bed className="w-4 h-4 mr-1" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center">
                <Bath className="w-4 h-4 mr-1" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.surface_area && (
              <div className="flex items-center">
                <Maximize className="w-4 h-4 mr-1" />
                <span>{property.surface_area} m²</span>
              </div>
            )}
          </div>
          
          <div className="pt-4 border-t border-gray-200">
            <p className="text-2xl font-bold text-[#005DAA]">
              {new Intl.NumberFormat('fr-FR').format(property.price)} FCFA
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {property.property_type === 'location' && '/ mois'}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};