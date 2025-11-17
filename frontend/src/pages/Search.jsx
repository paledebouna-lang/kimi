import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { SearchFilters } from '../components/SearchFilters';
import { PropertyCard } from '../components/PropertyCard';
import { axiosInstance } from '../App';
import { Loader2 } from 'lucide-react';

const Search = ({ currentUser }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    property_type: 'all',
    city: '',
    neighborhood: '',
    min_price: '',
    max_price: '',
    min_bedrooms: '',
    min_surface: ''
  });

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const searchData = {
        property_type: filters.property_type === 'all' ? null : filters.property_type,
        city: filters.city || null,
        neighborhood: filters.neighborhood || null,
        min_price: filters.min_price ? parseFloat(filters.min_price) : null,
        max_price: filters.max_price ? parseFloat(filters.max_price) : null,
        min_bedrooms: filters.min_bedrooms ? parseInt(filters.min_bedrooms) : null,
        min_surface: filters.min_surface ? parseFloat(filters.min_surface) : null
      };
      
      const res = await axiosInstance.post('/properties/search', searchData);
      setProperties(res.data);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6F2FF] to-white">
      <Navbar currentUser={currentUser} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Rechercher un bien</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <SearchFilters
              filters={filters}
              setFilters={setFilters}
              onSearch={handleSearch}
            />
          </div>
          
          <div className="lg:col-span-3">
            {loading ? (
              <div data-testid="search-loading" className="flex items-center justify-center h-64">
                <Loader2 className="w-12 h-12 animate-spin text-[#005DAA]" />
              </div>
            ) : (
              <>
                <p data-testid="results-count" className="text-gray-600 mb-6">
                  {properties.length} résultat{properties.length > 1 ? 's' : ''} trouvé{properties.length > 1 ? 's' : ''}
                </p>
                
                {properties.length === 0 ? (
                  <div data-testid="no-results" className="text-center py-20">
                    <p className="text-gray-500 text-lg">Aucun bien ne correspond à vos critères</p>
                  </div>
                ) : (
                  <div data-testid="search-results" className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {properties.map(property => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        currentUser={currentUser}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;