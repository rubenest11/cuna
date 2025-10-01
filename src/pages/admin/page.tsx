
import { useState, useEffect } from 'react';
import Button from '../../components/base/Button';

interface Registration {
  id: string;
  nombre_completo: string;
  categoria: string;
  nombre_companero: string | null;
  club: string;
  telefono: string;
  email: string;
  torneo_id: string;
  torneo_nombre: string;
  fecha_registro: string;
  estado: string;
}

interface Tournament {
  id: string;
  name: string;
  date_start: string;
  date_end: string;
  venue: string;
  description: string;
  image_url: string;
  categories: string[];
  prizes: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedTournament, setSelectedTournament] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('registrations');
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [showTournamentModal, setShowTournamentModal] = useState(false);
  
  // Nuevos estados para filtros de torneos
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' para más recientes arriba, 'desc' para más lejanos arriba

  // Nuevo estado para manejo de imágenes
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePosition, setImagePosition] = useState<'object-top' | 'object-center' | 'object-bottom'>('object-top');

  const [tournamentForm, setTournamentForm] = useState({
    name: '',
    date_start: '',
    date_end: '',
    venue: '',
    description: '',
    image_url: '',
    categories: [] as string[],
    prizes: '',
    status: 'proximo'
  });

  const availableCategories = [
    'Octava', 'Séptima', 'Sexta', 'Quinta', 'Cuarta', 'Tercera', 'Segunda', 'Primera',
    'Masculino A', 'Masculino B', 'Masculino C',
    'Femenino A', 'Femenino B', 'Femenino C',
    'Mixto A', 'Mixto B', 'Mixto C',
    'Veteranos +40', 'Veteranos +50', 'Juvenil'
  ];

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        if (decoded.expires > Date.now()) {
          setIsLoggedIn(true);
          fetchRegistrations(token);
          fetchTournaments();
        } else {
          localStorage.removeItem('admin_token');
        }
      } catch {
        localStorage.removeItem('admin_token');
      }
    }
  }, []);

  const fetchTournaments = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success) {
        setTournaments(result.data);
      }
    } catch (err) {
      console.error('Error al cargar torneos:', err);
    }
  };

  // Función para filtrar y ordenar torneos
  const getFilteredAndSortedTournaments = () => {
    let filtered = [...tournaments];

    // Filtrar por estado
    if (statusFilter !== 'all') {
      filtered = filtered.filter(tournament => tournament.status === statusFilter);
    }

    // Filtrar por fecha
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    if (dateFilter === 'upcoming') {
      filtered = filtered.filter(tournament => new Date(tournament.date_start) >= today);
    } else if (dateFilter === 'past') {
      filtered = filtered.filter(tournament => new Date(tournament.date_end) < today);
    } else if (dateFilter === 'current') {
      filtered = filtered.filter(tournament => {
        const startDate = new Date(tournament.date_start);
        const endDate = new Date(tournament.date_end);
        return startDate <= today && endDate >= today;
      });
    }

    // Ordenar por fecha
    filtered.sort((a, b) => {
      const dateA = new Date(a.date_start).getTime();
      const dateB = new Date(b.date_start).getTime();
      
      if (sortOrder === 'asc') {
        return dateA - dateB; // Más recientes primero
      } else {
        return dateB - dateA; // Más lejanos primero
      }
    });

    return filtered;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/admin-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(loginData)
      });

      const result = await response.json();

      if (result.success) {
        localStorage.setItem('admin_token', result.token);
        setIsLoggedIn(true);
        fetchRegistrations(result.token);
        fetchTournaments();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async (token: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/get-registrations`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.registrations) {
        setRegistrations(result.registrations);
      }
    } catch (err) {
      setError('Error al cargar registros');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsLoggedIn(false);
    setRegistrations([]);
    setTournaments([]);
  };

  const openTournamentModal = (tournament?: Tournament) => {
    if (tournament) {
      setEditingTournament(tournament);
      setTournamentForm({
        name: tournament.name,
        date_start: tournament.date_start,
        date_end: tournament.date_end,
        venue: tournament.venue,
        description: tournament.description,
        image_url: tournament.image_url,
        categories: tournament.categories,
        prizes: tournament.prizes,
        status: tournament.status
      });
      setImagePreview(tournament.image_url);
      setImagePosition('object-top'); // Reset position when opening modal
    } else {
      // Plantilla base usando el formato de Padel Garden
      setEditingTournament(null);
      setTournamentForm({
        name: '',
        date_start: '',
        date_end: '',
        venue: 'Academia Pádel Diamante', // Valor por defecto basado en Padel Garden
        description: 'Torneo del circuito CUNA en las mejores instalaciones de pádel de Acapulco.',
        image_url: '',
        categories: ['Octava', 'Séptima', 'Sexta', 'Quinta', 'Cuarta', 'Tercera', 'Segunda'], // Categorías por defecto de Padel Garden
        prizes: 'Premios en efectivo y trofeos para los primeros 3 lugares de cada categoría',
        status: 'proximo'
      });
      setImagePreview('');
      setImagePosition('object-top');
    }
    setImageFile(null);
    setShowTournamentModal(true);
  };

  const closeTournamentModal = () => {
    setShowTournamentModal(false);
    setEditingTournament(null);
    setImageFile(null);
    setImagePreview('');
    setImagePosition('object-top');
    setTournamentForm({
      name: '',
      date_start: '',
      date_end: '',
      venue: '',
      description: '',
      image_url: '',
      categories: [],
      prizes: '',
      status: 'proximo'
    });
  };

  // Función para manejar la selección de archivo de imagen
  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setError('Por favor selecciona un archivo de imagen válido');
        return;
      }

      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('La imagen debe ser menor a 5MB');
        return;
      }

      setImageFile(file);
      
      // Crear preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
      };
      reader.readAsDataURL(file);
      
      setError('');
    }
  };

  // Función para subir imagen a Supabase Storage
  const uploadImageToSupabase = async (file: File): Promise<string> => {
    const fileName = `tournament-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
    
    try {
      // Convertir archivo a base64
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]); // Remover el prefijo data:image/...;base64,
        };
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/upload-tournament-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          fileName,
          fileData: base64,
          contentType: file.type
        })
      });

      const result = await response.json();
      
      if (result.success) {
        return result.publicUrl;
      } else {
        throw new Error(result.error || 'Error al subir la imagen');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleTournamentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalImageUrl = tournamentForm.image_url;

      // Si hay un archivo de imagen seleccionado, subirlo primero
      if (imageFile) {
        setUploadingImage(true);
        try {
          finalImageUrl = await uploadImageToSupabase(imageFile);
        } catch (uploadError) {
          setError('Error al subir la imagen. Intenta nuevamente.');
          setLoading(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const token = localStorage.getItem('admin_token');
      const url = editingTournament 
        ? `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments?id=${editingTournament.id}`
        : `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments`;

      const response = await fetch(url, {
        method: editingTournament ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          ...tournamentForm,
          image_url: finalImageUrl
        })
      });

      const result = await response.json();

      if (result.success) {
        await fetchTournaments();
        closeTournamentModal();
        setError('');
      } else {
        setError(result.error || 'Error al guardar el torneo');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const generateImageUrl = (prompt: string) => {
    const encodedPrompt = encodeURIComponent(prompt);
    return `https://readdy.ai/api/search-image?query=$%7BencodedPrompt%7D&width=800&height=400&seq=${Date.now()}&orientation=landscape`;
  };

  const handleGenerateImage = () => {
    if (tournamentForm.name) {
      // Generar imagen usando el estilo de Padel Garden
      const prompt = `Professional padel tennis tournament at modern sports facility in Acapulco, ${tournamentForm.name} tournament, beautiful padel courts with professional lighting, tropical setting, high quality sports photography, clean and elegant design, tournament atmosphere`;
      const imageUrl = generateImageUrl(prompt);
      setTournamentForm(prev => ({ ...prev, image_url: imageUrl }));
      setImagePreview(imageUrl);
      setImageFile(null); // Limpiar archivo seleccionado si se genera una imagen
    }
  };

  // Función para limpiar la imagen
  const clearImage = () => {
    setImageFile(null);
    setImagePreview('');
    setImagePosition('object-top');
    setTournamentForm(prev => ({ ...prev, image_url: '' }));
  };

  // Función para togglear categorías
  const toggleCategory = (category: string) => {
    setTournamentForm(prev => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category];
      return { ...prev, categories };
    });
  };

  // Función para eliminar torneo (placeholder)
  const handleDeleteTournament = async (id: string) => {
    const confirmDelete = window.confirm('¿Estás seguro de eliminar este torneo?');
    if (!confirmDelete) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });
      const result = await response.json();
      if (result.success) {
        await fetchTournaments();
      } else {
        setError(result.error || 'Error al eliminar el torneo');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-shield-user-line text-white text-2xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Panel Administrador</h1>
            <p className="text-gray-600 mt-2">Acceso restringido - Solo personal autorizado</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Usuario
              </label>
              <input
                type="text"
                id="username"
                value={loginData.username}
                onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ingresa tu usuario"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                id="password"
                value={loginData.password}
                onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200">
                <div className="flex items-center">
                  <i className="ri-error-warning-line mr-2"></i>
                  {error}
                </div>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <i className="ri-loader-4-line mr-2 animate-spin"></i>
                  Verificando...
                </>
              ) : (
                <>
                  <i className="ri-login-box-line mr-2"></i>
                  Iniciar Sesión
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const filteredRegistrations = registrations.filter(reg => {
    const matchesTournament = selectedTournament === 'all' || reg.torneo_id === selectedTournament;
    const matchesCategory = selectedCategory === 'all' || reg.categoria === selectedCategory;
    const matchesSearch = searchTerm === '' || 
      reg.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.club.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesTournament && matchesCategory && matchesSearch;
  });

  const getStats = () => {
    const total = registrations.length;
    const byTournament = registrations.reduce((acc, reg) => {
      acc[reg.torneo_nombre] = (acc[reg.torneo_nombre] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const byCategory = registrations.reduce((acc, reg) => {
      acc[reg.categoria] = (acc[reg.categoria] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total, byTournament, byCategory };
  };

  const stats = getStats();
  const filteredTournaments = getFilteredAndSortedTournaments();

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Panel Administrador</h1>
            <p className="text-gray-600 mt-1">Gestión de registros y torneos CUNA</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
          >
            <i className="ri-logout-box-line mr-2"></i>
            Cerrar Sesión
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-8 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('registrations')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'registrations'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-user-line mr-2"></i>
            Registros
          </button>
          <button
            onClick={() => setActiveTab('tournaments')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'tournaments'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-calendar-line mr-2"></i>
            Editor de Torneos
          </button>
        </div>

        {activeTab === 'registrations' && (
          <>
            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="ri-user-line text-blue-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Registros</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="ri-trophy-line text-green-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Torneos Activos</p>
                    <p className="text-2xl font-bold text-gray-900">{Object.keys(stats.byTournament).length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <i className="ri-medal-line text-yellow-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Categorías</p>
                    <p className="text-2xl font-bold text-gray-900">{Object.keys(stats.byCategory).length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <i className="ri-calendar-check-line text-purple-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Hoy</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {registrations.filter(r => 
                        new Date(r.fecha_registro).toDateString() === new Date().toDateString()
                      ).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Buscar</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Nombre, email o club..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Torneo</label>
                  <div className="relative">
                    <select
                      value={selectedTournament}
                      onChange={(e) => setSelectedTournament(e.target.value)}
                      className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                    >
                      <option value="all">Todos los torneos</option>
                      {Object.entries(stats.byTournament).map(([tournament, count]) => (
                        <option key={tournament} value={tournament}>
                          {tournament} ({count})
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                    >
                      <option value="all">Todas las categorías</option>
                      {Object.entries(stats.byCategory).map(([category, count]) => (
                        <option key={category} value={category}>
                          {category} ({count})
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabla de registros */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Registros de Torneos ({filteredRegistrations.length})
                </h2>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <i className="ri-loader-4-line text-2xl text-blue-600 animate-spin mr-3"></i>
                  <span className="text-gray-600">Cargando registros...</span>
                </div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-inbox-line text-4xl text-gray-400 mb-4"></i>
                  <p className="text-gray-600">No se encontraron registros</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Participante
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Torneo
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Categoría
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Compañero
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Club
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contacto
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Fecha
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredRegistrations.map((registration) => (
                        <tr key={registration.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {registration.nombre_completo}
                              </div>
                              <div className="text-sm text-gray-500">
                                {registration.email}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{registration.torneo_nombre}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                              {registration.categoria}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {registration.nombre_companero || 'Sin compañero'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {registration.club}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>{registration.telefono}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(registration.fecha_registro).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'tournaments' && (
          <>
            {/* Header del editor de torneos */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Editor de Torneos</h2>
                <p className="text-gray-600">Gestiona todos los torneos del calendario CUNA</p>
              </div>
              <Button
                onClick={() => openTournamentModal()}
                className="whitespace-nowrap"
              >
                <i className="ri-add-line mr-2"></i>
                Nuevo Torneo
              </Button>
            </div>

            {/* Filtros de torneos */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros y Ordenamiento</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por Fecha</label>
                  <div className="relative">
                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                    >
                      <option value="all">Todas las fechas</option>
                      <option value="upcoming">Próximos torneos</option>
                      <option value="current">Torneos actuales</option>
                      <option value="past">Torneos pasados</option>
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por Estado</label>
                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                    >
                      <option value="all">Todos los estados</option>
                      <option value="proximo">🟡 Próximamente</option>
                      <option value="activo">🟢 Activo</option>
                      <option value="finalizado">🔴 Finalizado</option>
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ordenar por Fecha</label>
                  <div className="relative">
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                    >
                      <option value="asc">Más recientes primero</option>
                      <option value="desc">Más lejanos primero</option>
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div className="flex items-end">
                  <div className="bg-blue-50 px-4 py-2 rounded-lg">
                    <span className="text-sm font-medium text-blue-800">
                      {filteredTournaments.length} torneo{filteredTournaments.length !== 1 ? 's' : ''} encontrado{filteredTournaments.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Grid de torneos */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTournaments.map(tournament => (
                <div key={tournament.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="relative">
                    <img 
                      src={tournament.image_url}
                      alt={tournament.name}
                      className="w-full h-96 object-cover object-top"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${
                        tournament.status === 'activo' ? 'bg-green-500' :
                        tournament.status === 'proximo' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}>
                        {tournament.status === 'activo' ? '🟢 Activo' :
                         tournament.status === 'proximo' ? '🟡 Próximo' : '🔴 Finalizado'}
                      </span>
                    </div>
                    <div className="absolute top-4 right-4 bg-white/90 px-2 py-1 rounded-lg">
                      <span className="text-xs font-semibold text-gray-900">
                        {new Date(tournament.date_start).toLocaleDateString('es-ES', { 
                          day: 'numeric',
                          month: 'short'
                        })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {tournament.name}
                    </h3>
                    
                    {/* Sección de información del torneo */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-gray-600">
                        <i className="ri-calendar-line mr-2 text-blue-600"></i>
                        <span className="text-sm">
                          {new Date(tournament.date_start).toLocaleDateString('es-ES')} - {new Date(tournament.date_end).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        onClick={() => openTournamentModal(tournament)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap mr-2"
                      >
                        <i className="ri-edit-line mr-1"></i>
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteTournament(tournament.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-delete-bin-line mr-1"></i>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredTournaments.length === 0 && (
              <div className="text-center py-12">
                <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No hay torneos que coincidan con los filtros
                </h3>
                <p className="text-gray-500 mb-6">
                  Ajusta los filtros o crea un nuevo torneo
                </p>
                <Button onClick={() => openTournamentModal()}>
                  <i className="ri-add-line mr-2"></i>
                  Crear Nuevo Torneo
                </Button>
              </div>
            )}
          </>
        )}

        {/* Modal de edición/creación de torneo */}
        {showTournamentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-5xl max-h-[90vh] overflow-y-auto w-full">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingTournament ? 'Editar Torneo' : 'Nuevo Torneo'}
                  </h2>
                  <button
                    onClick={closeTournamentModal}
                    className="text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200 mb-6">
                    <div className="flex items-center">
                      <i className="ri-error-warning-line mr-2"></i>
                      {error}
                    </div>
                  </div>
                )}

                <form onSubmit={handleTournamentSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sede *
                      </label>
                      <input
                        type="text"
                        value={tournamentForm.name}
                        onChange={(e) => setTournamentForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ej: Padel Garden"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Inicio *
                      </label>
                      <input
                        type="date"
                        value={tournamentForm.date_start}
                        onChange={(e) => setTournamentForm(prev => ({ ...prev, date_start: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Fin *
                      </label>
                      <input
                        type="date"
                        value={tournamentForm.date_end}
                        onChange={(e) => setTournamentForm(prev => ({ ...prev, date_end: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Estado
                      </label>
                      <div className="relative">
                        <select
                          value={tournamentForm.status}
                          onChange={(e) => setTournamentForm(prev => ({ ...prev, status: e.target.value }))}
                          className="w-full px-4 py-3 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                        >
                          <option value="proximo">🟡 Próximamente</option>
                          <option value="activo">🟢 Activo</option>
                          <option value="finalizado">🔴 Finalizado</option>
                        </select>
                        <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Premios
                      </label>
                      <input
                        type="text"
                        value={tournamentForm.prizes}
                        onChange={(e) => setTournamentForm(prev => ({ ...prev, prizes: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ej: $50,000 pesos en premios"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción
                    </label>
                    <textarea
                      value={tournamentForm.description}
                      onChange={(e) => setTournamentForm(prev => ({ ...prev, description: e.target.value }))}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Describe el torneo, sus características especiales, etc."
                    />
                  </div>

                  {/* Sección ampliada de imagen */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Imagen del Torneo</h3>
                    
                    {/* Subir imagen */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Subir imagen
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileSelect}
                          className="hidden"
                          id="image-upload"
                        />
                        <label
                          htmlFor="image-upload"
                          className="w-full flex items-center justify-center px-6 py-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer group"
                        >
                          <div className="text-center">
                            <div className="w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                              <i className="ri-upload-cloud-2-line text-blue-600 text-xl"></i>
                            </div>
                            <p className="text-sm font-medium text-gray-700 group-hover:text-blue-600">
                              Haz clic para subir una imagen
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              PNG, JPG hasta 5MB
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>
                    
                    {/* Generar imagen IA */}
                    <div className="mb-6">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleGenerateImage}
                        disabled={!tournamentForm.name || !tournamentForm.venue}
                        className="w-full"
                      >
                        <i className="ri-robot-line mr-2"></i>
                        Generar imagen con IA
                      </Button>
                    </div>

                    {/* Preview y controles de imagen */}
                    {imagePreview && (
                      <div className="space-y-4">
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className={`w-full h-96 object-cover rounded-lg shadow-lg ${imagePosition}`}
                          />
                          <button
                            type="button"
                            onClick={clearImage}
                            className="absolute top-3 right-3 bg-red-500 text-white w-8 h-8 rounded-full hover:bg-red-600 transition-colors flex items-center justify-center shadow-lg"
                          >
                            <i className="ri-close-line text-sm"></i>
                          </button>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-3">
                            Ajustar posición de imagen
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setImagePosition('object-top')}
                              className={`flex-1 px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
                                imagePosition === 'object-top'
                                  ? 'bg-blue-600 text-white shadow-md'
                                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              <i className="ri-arrow-up-line mr-1"></i>
                              Arriba
                            </button>
                            <button
                              type="button"
                              onClick={() => setImagePosition('object-center')}
                              className={`flex-1 px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
                                imagePosition === 'object-center'
                                  ? 'bg-blue-600 text-white shadow-md'
                                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              <i className="ri-subtract-line mr-1"></i>
                              Centro
                            </button>
                            <button
                              type="button"
                              onClick={() => setImagePosition('object-bottom')}
                              className={`flex-1 px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
                                imagePosition === 'object-bottom'
                                  ? 'bg-blue-600 text-white shadow-md'
                                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              <i className="ri-arrow-down-line mr-1"></i>
                              Abajo
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Categorías */}
                    <div className="mt-6">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Categorías
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {availableCategories.map(category => (
                          <button
                            key={category}
                            type="button"
                            onClick={() => toggleCategory(category)}
                            className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                              tournamentForm.categories.includes(category)
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                            }`}
                          >
                            {category}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Botones del formulario */}
                    <div className="flex gap-3 mt-8">
                      <Button
                        type="submit"
                        disabled={loading || uploadingImage}
                        className="flex-1"
                      >
                        {loading || uploadingImage ? (
                          <>
                            <i className="ri-loader-4-line mr-2 animate-spin"></i>
                            {uploadingImage ? 'Subiendo imagen...' : 'Guardando...'}
                          </>
                        ) : (
                          <>
                            <i className="ri-save-line mr-2"></i>
                            Guardar Torneo
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={closeTournamentModal}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
