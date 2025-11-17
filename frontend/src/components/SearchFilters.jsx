import React from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Search } from 'lucide-react';

export const SearchFilters = ({ filters, setFilters, onSearch }) => {
  return (
    <div data-testid="search-filters" className="glass-card p-6 rounded-2xl space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Filtres de recherche</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="property_type">Type</Label>
          <Select
            value={filters.property_type}
            onValueChange={(value) => setFilters({ ...filters, property_type: value })}
          >
            <SelectTrigger data-testid="property-type-select">
              <SelectValue placeholder="Tous" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="vente">Vente</SelectItem>
              <SelectItem value="location">Location</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="city">Ville</Label>
          <Input
            data-testid="city-input"
            id="city"
            type="text"
            placeholder="Abidjan, Yamoussoukro..."
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="neighborhood">Quartier</Label>
          <Input
            data-testid="neighborhood-input"
            id="neighborhood"
            type="text"
            placeholder="Cocody, Plateau..."
            value={filters.neighborhood}
            onChange={(e) => setFilters({ ...filters, neighborhood: e.target.value })}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="min_bedrooms">Chambres (min)</Label>
          <Input
            data-testid="min-bedrooms-input"
            id="min_bedrooms"
            type="number"
            min="0"
            placeholder="0"
            value={filters.min_bedrooms}
            onChange={(e) => setFilters({ ...filters, min_bedrooms: e.target.value })}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="min_price">Prix minimum (FCFA)</Label>
          <Input
            data-testid="min-price-input"
            id="min_price"
            type="number"
            min="0"
            placeholder="0"
            value={filters.min_price}
            onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="max_price">Prix maximum (FCFA)</Label>
          <Input
            data-testid="max-price-input"
            id="max_price"
            type="number"
            min="0"
            placeholder="Illimité"
            value={filters.max_price}
            onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
          />
        </div>
      </div>
      
      <Button data-testid="search-button" onClick={onSearch} className="w-full btn-primary text-white">
        <Search className="w-4 h-4 mr-2" />
        Rechercher
      </Button>
    </div>
  );
};