
import { useState } from 'react';
import { venues } from '../../mocks/venues';

export default function Sedes() {
  const [filterType, setFilterType] = useState('todas');

  const filteredVenues = filterType === 'todas' 
    ? venues 
    : venues.filter(venue => {
        if (filterType === 'premium') return venue.courts >= 6;
        if (filterType === 'familiar') return venue.services.includes('Área familiar') || venue.services.includes('Área infantil');
        if (filterType === 'playa') return venue.services.includes('Frente a la playa') || venue.services.includes('Vista al mar');
        return true;
      });

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Sedes CUNA 2025
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Conoce todos los clubes y academias que forman parte del circuito CUNA 2025. Instalaciones de primer nivel para vivir la mejor experiencia de pádel.
          </p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => setFilterType('todas')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterType === 'todas'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 shadow-md'
            }`}
          >
            Todas las Sedes
          </button>
          <button
            onClick={() => setFilterType('premium')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterType === 'premium'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-purple-50 hover:text-purple-600 shadow-md'
            }`}
          >
            Premium (6+ canchas)
          </button>
          <button
            onClick={() => setFilterType('familiar')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterType === 'familiar'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-green-50 hover:text-green-600 shadow-md'
            }`}
          >
            Familiares
          </button>
          <button
            onClick={() => setFilterType('playa')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterType === 'playa'
                ? 'bg-cyan-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-cyan-50 hover:text-cyan-600 shadow-md'
            }`}
          >
            Vista al Mar
          </button>
        </div>

        {/* Grid de sedes */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVenues.map(venue => (
            <div key={venue.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="relative">
                <img 
                  src={venue.image}
                  alt={venue.name}
                  className="w-full h-48 object-cover object-top"
                />
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {venue.courts} canchas
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {venue.name}
                </h3>
                
                <div className="flex items-start text-gray-600 mb-3">
                  <i className="ri-map-pin-line mr-2 mt-1 text-blue-600 flex-shrink-0"></i>
                  <span className="text-sm">{venue.address}</span>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {venue.description}
                </p>

                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2 text-sm">Servicios:</h4>
                  <div className="flex flex-wrap gap-1">
                    {venue.services.slice(0, 3).map(service => (
                      <span key={service} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                        {service}
                      </span>
                    ))}
                    {venue.services.length > 3 && (
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                        +{venue.services.length - 3} más
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex space-x-3">
                    {venue.website && (
                      <a 
                        href={`https://${venue.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <i className="ri-global-line text-lg"></i>
                      </a>
                    )}
                    {venue.social && (
                      <a 
                        href={`https://instagram.com/${venue.social.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <i className="ri-instagram-line text-lg"></i>
                      </a>
                    )}
                  </div>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap">
                    <i className="ri-information-line mr-1"></i>
                    Ver detalles
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mensaje si no hay sedes */}
        {filteredVenues.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-building-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No hay sedes en esta categoría
            </h3>
            <p className="text-gray-500">
              Selecciona otro filtro para ver más sedes
            </p>
          </div>
        )}

        {/* Estadísticas */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Nuestro Circuito en Números
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-building-line text-blue-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{venues.length}</div>
              <div className="text-sm text-gray-600">Sedes Afiliadas</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-layout-grid-line text-green-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {venues.reduce((total, venue) => total + venue.courts, 0)}
              </div>
              <div className="text-sm text-gray-600">Canchas Disponibles</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-map-pin-line text-yellow-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">6</div>
              <div className="text-sm text-gray-600">Zonas de Acapulco</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-star-line text-purple-600 text-2xl"></i>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">5★</div>
              <div className="text-sm text-gray-600">Calidad Promedio</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            ¿Tu club quiere ser parte de CUNA?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Únete al circuito de torneos más prestigioso de Acapulco y ofrece a tus socios la mejor experiencia competitiva.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap">
              <i className="ri-phone-line mr-2"></i>
              Contactar CUNA
            </button>
            <button className="inline-flex items-center border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap">
              <i className="ri-information-line mr-2"></i>
              Más información
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
