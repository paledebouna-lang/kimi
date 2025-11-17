import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { PropertyCard } from '../components/PropertyCard';
import { Button } from '../components/ui/button';
import { Search, TrendingUp, MapPin, Shield } from 'lucide-react';
import { axiosInstance } from '../App';

const Home = ({ currentUser, setCurrentUser }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const res = await axiosInstance.get('/properties?limit=6');
      setProperties(res.data);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar currentUser={currentUser} setCurrentUser={setCurrentUser} />
      
      {/* Hero Section */}
      <section data-testid="hero-section" className="hero-gradient py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8 fade-in">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-gray-900 leading-tight">
              La clé digitale de votre <br />
              <span className="text-gradient">prochain bien</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-700 max-w-3xl mx-auto">
              Achetez, vendez et louez en toute confiance en Côte d'Ivoire. 
              100% mobile-money, 100% transparent.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Link to="/search" data-testid="hero-search-button">
                <Button className="btn-primary text-white text-lg px-8 py-6">
                  <Search className="w-5 h-5 mr-2" />
                  Rechercher un bien
                </Button>
              </Link>
              
              {currentUser && (
                <Link to="/publish" data-testid="hero-publish-button">
                  <Button className="btn-secondary text-gray-900 text-lg px-8 py-6">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Publier une annonce
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16">Pourquoi choisir K2 ?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div data-testid="feature-card-1" className="glass-card p-8 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-[#005DAA] to-[#0074D9] rounded-2xl flex items-center justify-center mx-auto">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold">Géolocalisation précise</h3>
              <p className="text-gray-600">Trouvez les biens proches de vous avec notre carte interactive</p>
            </div>
            
            <div data-testid="feature-card-2" className="glass-card p-8 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-[#FFD700] to-[#FFA500] rounded-2xl flex items-center justify-center mx-auto">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold">Estimation IA</h3>
              <p className="text-gray-600">Obtenez une estimation de prix intelligent basée sur le marché</p>
            </div>
            
            <div data-testid="feature-card-3" className="glass-card p-8 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-[#005DAA] to-[#FFD700] rounded-2xl flex items-center justify-center mx-auto">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold">Paiement sécurisé</h3>
              <p className="text-gray-600">Orange Money, MTN, Moov, Wave - tous acceptés</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Properties */}
      <section className="py-20 px-4 hero-gradient">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold">Annonces récentes</h2>
            <Link to="/search" data-testid="view-all-link">
              <Button variant="outline" className="border-[#005DAA] text-[#005DAA]">
                Voir tout
              </Button>
            </Link>
          </div>
          
          {loading ? (
            <div data-testid="loading-skeleton" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-card rounded-2xl h-96 animate-pulse" />
              ))}
            </div>
          ) : (
            <div data-testid="properties-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map(property => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  currentUser={currentUser}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-lg font-semibold mb-4">K2 - Made in Côte d'Ivoire 🇨🇮</p>
          <p className="text-gray-400 text-sm">
            La plateforme immobilière nouvelle génération
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;