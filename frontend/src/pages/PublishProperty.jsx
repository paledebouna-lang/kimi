import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { axiosInstance } from '../App';
import { toast } from 'sonner';
import { Loader2, Sparkles } from 'lucide-react';

const PublishProperty = ({ currentUser }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [estimate, setEstimate] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: 'vente',
    price: '',
    bedrooms: '',
    bathrooms: '',
    surface_area: '',
    address: '',
    city: 'Abidjan',
    neighborhood: '',
    latitude: 5.345317,
    longitude: -4.024429,
    photos: []
  });

  React.useEffect(() => {
    if (!currentUser) {
      toast.error('Connectez-vous pour publier une annonce');
      navigate('/');
    }
  }, [currentUser, navigate]);

  const handleEstimate = async () => {
    if (!formData.surface_area || !formData.bedrooms || !formData.bathrooms || !formData.neighborhood) {
      toast.error('Remplissez tous les champs pour l\'estimation');
      return;
    }
    
    setEstimating(true);
    try {
      const res = await axiosInstance.post('/estimate', {
        property_type: formData.property_type,
        surface_area: parseFloat(formData.surface_area),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        neighborhood: formData.neighborhood,
        city: formData.city,
        condition: 'bon'
      });
      setEstimate(res.data);
      toast.success('Estimation calculée !');
    } catch (error) {
      toast.error('Erreur lors de l\'estimation');
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.error('Connectez-vous pour publier');
      return;
    }
    
    setLoading(true);
    try {
      // Geocode address first
      const geoRes = await axiosInstance.post(`/geocode?address=${encodeURIComponent(formData.address)}&city=${encodeURIComponent(formData.city)}`);
      
      const propertyData = {
        ...formData,
        price: parseFloat(formData.price),
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
        bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : null,
        surface_area: formData.surface_area ? parseFloat(formData.surface_area) : null,
        latitude: geoRes.data.latitude,
        longitude: geoRes.data.longitude,
        user_id: currentUser.id,
        photos: ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800']
      };
      
      await axiosInstance.post('/properties', propertyData);
      toast.success('Annonce publiée avec succès !');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la publication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6F2FF] to-white">
      <Navbar currentUser={currentUser} />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Publier une annonce</h1>
        
        <form data-testid="publish-form" onSubmit={handleSubmit} className="glass-card p-8 rounded-2xl space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Titre de l'annonce *</Label>
            <Input
              data-testid="title-input"
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Villa moderne à Cocody"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              data-testid="description-input"
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Décrivez votre bien en détail..."
              rows={4}
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="property_type">Type *</Label>
              <Select
                value={formData.property_type}
                onValueChange={(value) => setFormData({ ...formData, property_type: value })}
              >
                <SelectTrigger data-testid="property-type-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vente">Vente</SelectItem>
                  <SelectItem value="location">Location</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="price">Prix (FCFA) *</Label>
              <Input
                data-testid="price-input"
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="50000000"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Chambres</Label>
              <Input
                data-testid="bedrooms-input"
                id="bedrooms"
                type="number"
                value={formData.bedrooms}
                onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                placeholder="3"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Salles de bain</Label>
              <Input
                data-testid="bathrooms-input"
                id="bathrooms"
                type="number"
                value={formData.bathrooms}
                onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                placeholder="2"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="surface_area">Surface (m²)</Label>
              <Input
                data-testid="surface-area-input"
                id="surface_area"
                type="number"
                value={formData.surface_area}
                onChange={(e) => setFormData({ ...formData, surface_area: e.target.value })}
                placeholder="150"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="city">Ville *</Label>
              <Input
                data-testid="city-input"
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Abidjan"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="neighborhood">Quartier *</Label>
              <Input
                data-testid="neighborhood-input"
                id="neighborhood"
                value={formData.neighborhood}
                onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                placeholder="Cocody"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="address">Adresse complète *</Label>
            <Input
              data-testid="address-input"
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Rue des Jardins, Cocody"
              required
            />
          </div>
          
          {/* Estimation */}
          <div className="bg-gradient-to-r from-[#E6F2FF] to-[#FFF9E6] p-6 rounded-xl space-y-4">
            <h3 className="font-bold text-lg">Estimation IA du prix</h3>
            <Button
              data-testid="estimate-button"
              type="button"
              onClick={handleEstimate}
              disabled={estimating}
              className="btn-secondary text-gray-900"
            >
              {estimating ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Calcul...</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" /> Obtenir une estimation</>  
              )}
            </Button>
            
            {estimate && (
              <div data-testid="estimate-result" className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">{estimate.explanation}</p>
                <p className="font-bold text-[#005DAA]">
                  Fourchette: {new Intl.NumberFormat('fr-FR').format(estimate.min_price)} - {new Intl.NumberFormat('fr-FR').format(estimate.max_price)} FCFA
                </p>
              </div>
            )}
          </div>
          
          <Button
            data-testid="submit-button"
            type="submit"
            disabled={loading}
            className="w-full btn-primary text-white py-6"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Publication...</>
            ) : (
              'Publier l\'annonce'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default PublishProperty;