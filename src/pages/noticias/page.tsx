
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { newsArticles } from '../../mocks/news';

export default function Noticias() {
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedArticle, setSelectedArticle] = useState<typeof newsArticles[0] | null>(null);

  const categories = ['Todas', 'Resultados', 'Próximos Torneos', 'Entrevistas', 'Novedades'];
  
  const filteredArticles = selectedCategory === 'Todas' 
    ? newsArticles 
    : newsArticles.filter(article => article.category === selectedCategory);

  const handleReadMore = (article: typeof newsArticles[0]) => {
    setSelectedArticle(article);
  };

  const closeModal = () => {
    setSelectedArticle(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Noticias CUNA
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Mantente al día con las últimas noticias, resultados y novedades del mundo del pádel en Acapulco
          </p>
        </div>

        {/* Filtros de categoría */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 shadow-md'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Grid de noticias */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticles.map(article => (
            <article key={article.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="relative">
                <img 
                  src={article.image}
                  alt={article.title}
                  className="w-full h-96 object-cover object-top"
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                    {article.category}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <i className="ri-calendar-line mr-2"></i>
                  {new Date(article.date).toLocaleDateString('es-ES', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                  <span className="mx-2">•</span>
                  <i className="ri-user-line mr-1"></i>
                  {article.author}
                </div>
                
                <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                  {article.title}
                </h2>
                
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {article.excerpt}
                </p>
                
                <button
                  onClick={() => handleReadMore(article)}
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium transition-colors cursor-pointer"
                >
                  Leer más
                  <i className="ri-arrow-right-line ml-1"></i>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Mensaje si no hay artículos */}
        {filteredArticles.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-newspaper-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No hay artículos en esta categoría
            </h3>
            <p className="text-gray-500">
              Selecciona otra categoría para ver más noticias
            </p>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            ¿Quieres estar en las noticias?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Participa en nuestros torneos y podrías ser protagonista de nuestras próximas publicaciones
          </p>
          <Link 
            to="/registro"
            className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap"
          >
            <i className="ri-trophy-line mr-2"></i>
            Registrarme en un torneo
          </Link>
        </div>
      </div>

      {/* Modal para artículo completo */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="relative">
              <img 
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="w-full h-96 object-cover object-top"
              />
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
              <div className="absolute bottom-4 left-4">
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {selectedArticle.category}
                </span>
              </div>
            </div>
            
            <div className="p-8">
              <div className="flex items-center text-sm text-gray-500 mb-4">
                <i className="ri-calendar-line mr-2"></i>
                {new Date(selectedArticle.date).toLocaleDateString('es-ES', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
                <span className="mx-2">•</span>
                <i className="ri-user-line mr-1"></i>
                {selectedArticle.author}
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-6">
                {selectedArticle.title}
              </h1>
              
              <div className="prose prose-lg max-w-none text-gray-700">
                {selectedArticle.content.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <div className="flex space-x-4">
                    <button className="flex items-center text-gray-600 hover:text-blue-600 transition-colors">
                      <i className="ri-share-line mr-2"></i>
                      Compartir
                    </button>
                    <button className="flex items-center text-gray-600 hover:text-red-600 transition-colors">
                      <i className="ri-heart-line mr-2"></i>
                      Me gusta
                    </button>
                  </div>
                  <Link 
                    to="/registro"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    Registrarme
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
