import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Home, Search, Heart, PlusCircle, User, LogOut } from 'lucide-react';
import { axiosInstance } from '../App';
import { toast } from 'sonner';

export const Navbar = ({ currentUser, setCurrentUser }) => {
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ phone: '', name: '', otp: '' });
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    
    try {
      if (!isLogin && !otpSent) {
        // Register
        await axiosInstance.post('/auth/register', {
          phone: formData.phone,
          name: formData.name
        });
        setOtpSent(true);
        toast.success('Compte créé ! Code OTP: 1234');
      } else if (isLogin && !otpSent) {
        // Request OTP for login
        setOtpSent(true);
        toast.success('Code OTP envoyé ! Utilisez: 1234');
      } else {
        // Login with OTP
        const res = await axiosInstance.post('/auth/login', {
          phone: formData.phone,
          otp: formData.otp
        });
        
        localStorage.setItem('k2_token', res.data.token);
        localStorage.setItem('k2_user_id', res.data.user.id);
        setCurrentUser(res.data.user);
        setShowAuth(false);
        toast.success('Connexion réussie !');
        setFormData({ phone: '', name: '', otp: '' });
        setOtpSent(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur d\'authentification');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('k2_token');
    localStorage.removeItem('k2_user_id');
    setCurrentUser(null);
    toast.success('Déconnexion réussie');
    navigate('/');
  };

  return (
    <>
      <nav data-testid="main-navbar" className="sticky top-0 z-50 glass-card border-b border-[#005DAA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" data-testid="logo-link" className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#005DAA] to-[#FFD700] rounded-xl flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gradient">K2</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/search" data-testid="search-nav-link" className="flex items-center space-x-2 text-gray-700 hover:text-[#005DAA] transition-colors">
                <Search className="w-5 h-5" />
                <span>Rechercher</span>
              </Link>
              
              {currentUser && (
                <>
                  <Link to="/favorites" data-testid="favorites-nav-link" className="flex items-center space-x-2 text-gray-700 hover:text-[#005DAA] transition-colors">
                    <Heart className="w-5 h-5" />
                    <span>Favoris</span>
                  </Link>
                  <Link to="/publish" data-testid="publish-nav-link">
                    <Button className="btn-primary text-white">
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Publier
                    </Button>
                  </Link>
                </>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              {currentUser ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 glass-card px-4 py-2 rounded-full">
                    <User className="w-5 h-5 text-[#005DAA]" />
                    <span className="text-sm font-medium">{currentUser.name}</span>
                  </div>
                  <Button data-testid="logout-button" onClick={handleLogout} variant="outline" size="icon" className="rounded-full">
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button data-testid="login-button" onClick={() => setShowAuth(true)} className="btn-primary text-white">
                  Connexion
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent data-testid="auth-dialog" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              {isLogin ? 'Connexion' : 'Inscription'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleAuth} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Numéro de téléphone</Label>
              <Input
                data-testid="phone-input"
                id="phone"
                type="tel"
                placeholder="+225 07 XX XX XX XX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                disabled={otpSent}
              />
            </div>
            
            {!isLogin && !otpSent && (
              <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>
                <Input
                  data-testid="name-input"
                  id="name"
                  type="text"
                  placeholder="Votre nom"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            )}
            
            {otpSent && (
              <div className="space-y-2">
                <Label htmlFor="otp">Code OTP</Label>
                <Input
                  data-testid="otp-input"
                  id="otp"
                  type="text"
                  placeholder="1234"
                  value={formData.otp}
                  onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                  required
                />
                <p className="text-xs text-gray-500">Code de test: 1234</p>
              </div>
            )}
            
            <Button data-testid="auth-submit-button" type="submit" className="w-full btn-primary text-white">
              {otpSent ? 'Valider' : (isLogin ? 'Continuer' : 'S\'inscrire')}
            </Button>
            
            {!otpSent && (
              <p className="text-center text-sm text-gray-600">
                {isLogin ? 'Pas de compte ? ' : 'Déjà un compte ? '}
                <button
                  data-testid="toggle-auth-mode-button"
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-[#005DAA] font-medium hover:underline"
                >
                  {isLogin ? 'Inscrivez-vous' : 'Connectez-vous'}
                </button>
              </p>
            )}
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};