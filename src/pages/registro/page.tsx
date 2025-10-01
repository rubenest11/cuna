
import { useState, useEffect } from 'react';
import Button from '../../components/base/Button';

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
}

export default function Registro() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    categoria: '',
    nombreCompanero: '',
    club: '',
    telefono: '',
    email: '',
    torneoId: ''
  });

  useEffect(() => {
    fetchTournaments();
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
        // Filtrar solo torneos activos y próximos
        const availableTournaments = result.data.filter((t: Tournament) => 
          t.status === 'activo' || t.status === 'proximo'
        );
        setTournaments(availableTournaments);
      }
    } catch (err) {
      console.error('Error al cargar torneos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value);
      });

      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/save-registration`, {
        method: 'POST',
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: formDataToSend
      });

      const result = await response.json();

      if (result.success) {
        setMessage('¡Registro exitoso! Te contactaremos pronto con más detalles.');
        setMessageType('success');
        setFormData({
          nombreCompleto: '',
          categoria: '',
          nombreCompanero: '',
          club: '',
          telefono: '',
          email: '',
          torneoId: ''
        });
      } else {
        setMessage(result.message || 'Error al procesar el registro');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error de conexión. Por favor intenta nuevamente.');
      setMessageType('error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTournament = tournaments.find(t => t.id === formData.torneoId);

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start.getMonth() === end.getMonth()) {
      return `Del ${start.getDate()} al ${end.getDate()} de ${start.toLocaleDateString('es-ES', { month: 'long' })} del ${start.getFullYear()}`;
    } else {
      return `Del ${start.getDate()} de ${start.toLocaleDateString('es-ES', { month: 'long' })} al ${end.getDate()} de ${end.toLocaleDateString('es-ES', { month: 'long' })} del ${start.getFullYear()}`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-blue-600 animate-spin mb-4"></i>
          <p className="text-gray-600">Cargando formulario de registro...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Registro de Torneos
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Completa el formulario para registrarte en los torneos CUNA. ¡No te pierdas la oportunidad de competir!
          </p>
        </div>

        {tournaments.length === 0 ? (
          <div className="text-center py-12">
            <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No hay torneos disponibles para registro
            </h3>
            <p className="text-gray-500 mb-6">
              Actualmente no hay torneos abiertos para inscripciones. Mantente atento a nuestras redes sociales.
            </p>
            <a 
              href="/calendario"
              className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <i className="ri-calendar-line mr-2"></i>
              Ver calendario de torneos
            </a>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Formulario */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Formulario de Registro
              </h2>

              {message && (
                <div className={`mb-6 p-4 rounded-lg border ${
                  messageType === 'success' 
                    ? 'bg-green-50 text-green-800 border-green-200' 
                    : 'bg-red-50 text-red-800 border-red-200'
                }`}>
                  <div className="flex items-center">
                    <i className={`mr-2 ${
                      messageType === 'success' ? 'ri-check-line' : 'ri-error-warning-line'
                    }`}></i>
                    {message}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="torneoId" className="block text-sm font-medium text-gray-700 mb-2">
                    Selecciona el Torneo *
                  </label>
                  <div className="relative">
                    <select
                      id="torneoId"
                      name="torneoId"
                      value={formData.torneoId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                      required
                    >
                      <option value="">Selecciona un torneo</option>
                      {tournaments.map(tournament => (
                        <option key={tournament.id} value={tournament.id}>
                          {tournament.name} - {formatDateRange(tournament.date_start, tournament.date_end)}
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label htmlFor="nombreCompleto" className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    id="nombreCompleto"
                    name="nombreCompleto"
                    value={formData.nombreCompleto}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tu nombre completo"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-2">
                    Categoría *
                  </label>
                  <div className="relative">
                    <select
                      id="categoria"
                      name="categoria"
                      value={formData.categoria}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                      required
                    >
                      <option value="">Selecciona tu categoría</option>
                      {selectedTournament?.categories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label htmlFor="nombreCompanero" className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Compañero
                  </label>
                  <input
                    type="text"
                    id="nombreCompanero"
                    name="nombreCompanero"
                    value={formData.nombreCompanero}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nombre de tu compañero de juego (opcional)"
                  />
                </div>

                <div>
                  <label htmlFor="club" className="block text-sm font-medium text-gray-700 mb-2">
                    Club o Academia *
                  </label>
                  <input
                    type="text"
                    id="club"
                    name="club"
                    value={formData.club}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nombre de tu club o academia"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tu número de teléfono"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="tu@email.com"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? (
                    <>
                      <i className="ri-loader-4-line mr-2 animate-spin"></i>
                      Procesando registro...
                    </>
                  ) : (
                    <>
                      <i className="ri-send-plane-line mr-2"></i>
                      Registrarme en el torneo
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Información del torneo seleccionado */}
            <div className="space-y-6">
              {selectedTournament ? (
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <img 
                    src={selectedTournament.image_url}
                    alt={selectedTournament.name}
                    className="w-full h-48 object-cover object-top"
                  />
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                      {selectedTournament.name}
                    </h3>
                    
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-gray-600">
                        <i className="ri-calendar-line mr-3 text-blue-600"></i>
                        <span className="text-sm">
                          {formatDateRange(selectedTournament.date_start, selectedTournament.date_end)}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <i className="ri-map-pin-line mr-3 text-blue-600"></i>
                        <span className="text-sm">{selectedTournament.venue}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <i className="ri-medal-line mr-3 text-blue-600"></i>
                        <span className={`text-sm px-2 py-1 rounded-full ${
                          selectedTournament.status === 'activo' ? 'bg-green-100 text-green-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {selectedTournament.status === 'activo' ? '🟢 Activo' : '🟡 Próximamente'}
                        </span>
                      </div>
                      {selectedTournament.prizes && (
                        <div className="flex items-center text-gray-600">
                          <i className="ri-trophy-line mr-3 text-blue-600"></i>
                          <span className="text-sm">{selectedTournament.prizes}</span>
                        </div>
                      )}
                    </div>

                    {selectedTournament.description && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Descripción:</h4>
                        <p className="text-gray-600 text-sm">{selectedTournament.description}</p>
                      </div>
                    )}

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Categorías disponibles:</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedTournament.categories.map(category => (
                          <span key={category} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                            {category}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                  <i className="ri-information-line text-4xl text-gray-300 mb-4"></i>
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">
                    Selecciona un torneo
                  </h3>
                  <p className="text-gray-500">
                    Elige un torneo del formulario para ver sus detalles aquí
                  </p>
                </div>
              )}

              {/* Información adicional */}
              <div className="bg-blue-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Información Importante
                </h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-start">
                    <i className="ri-check-line text-green-600 mr-2 mt-0.5"></i>
                    <span>El registro es gratuito y se confirma por email</span>
                  </div>
                  <div className="flex items-start">
                    <i className="ri-check-line text-green-600 mr-2 mt-0.5"></i>
                    <span>Recibirás información detallada del torneo</span>
                  </div>
                  <div className="flex items-start">
                    <i className="ri-check-line text-green-600 mr-2 mt-0.5"></i>
                    <span>Puedes registrarte solo o con compañero</span>
                  </div>
                  <div className="flex items-start">
                    <i className="ri-check-line text-green-600 mr-2 mt-0.5"></i>
                    <span>Los cupos son limitados</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
