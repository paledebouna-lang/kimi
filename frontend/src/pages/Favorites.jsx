import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { PropertyCard } from '../components/PropertyCard';
import { axiosInstance } from '../App';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';

const Favorites = ({ currentUser }) => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      toast.error('Connectez-vous pour voir vos favoris');
      navigate('/');
      return;
    }
    fetchFavorites();
  }, [currentUser, navigate]);

  const fetchFavorites = async () => {
    try {
      const res = await axiosInstance.get(`/favorites/${currentUser.id}`);
      setFavorites(res.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6F2FF] to-white">
      <Navbar currentUser={currentUser} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center space-x-3 mb-8">
          <Heart className="w-10 h-10 text-[#005DAA] fill-[#005DAA]" />
          <h1 className="text-4xl font-bold">Mes favoris</h1>
        </div>
        
        {loading ? (
          <div data-testid="favorites-loading" className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#005DAA]"></div>
          </div>
        ) : favorites.length === 0 ? (
          <div data-testid="no-favorites" className="text-center py-20">
            <Heart className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Aucun favori pour le moment</p>
          </div>
        ) : (
          <div data-testid="favorites-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {favorites.map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                currentUser={currentUser}
                isFavorite={true}
                onFavoriteToggle={fetchFavorites}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;