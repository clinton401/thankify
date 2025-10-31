import  { useState, useEffect, useRef } from 'react';
import { Search, Download, RefreshCw, Type, Palette, ChevronLeft, ChevronRight } from 'lucide-react';

const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
const IMAGES_PER_PAGE = 4;

interface UnsplashImage {
  id: string;
  urls: {
    regular: string;
    small: string;
  };
  user: {
    name: string;
  };
}

const FONTS = [
  'Inter',
  'Playfair Display',
  'Montserrat',
  'Roboto',
  'Crimson Text',
  'Lora',
  'Open Sans',
  'Raleway'
];

const COLORS = [
  { name: 'White', value: '#FFFFFF' },
  { name: 'Black', value: '#000000' },
  { name: 'Gold', value: '#FFD700' },
  { name: 'Silver', value: '#C0C0C0' },
  { name: 'Rose', value: '#FF6B9D' },
  { name: 'Blue', value: '#4A90E2' },
  { name: 'Purple', value: '#9B59B6' },
  { name: 'Emerald', value: '#2ECC71' }
];

export default function ThankYouCardGenerator() {
  const [images, setImages] = useState<UnsplashImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<UnsplashImage | null>(null);
  const [userName, setUserName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedFont, setSelectedFont] = useState('Playfair Display');
  const [selectedColor, setSelectedColor] = useState('#FFFFFF');
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  useEffect(() => {
    fetchRandomImages();
  }, []);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.trim()) {
      searchTimeoutRef.current = setTimeout(() => {
        searchImages(searchQuery, 1);
      }, 500);
    } else {
      fetchRandomImages();
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const fetchRandomImages = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.unsplash.com/photos/random?count=${IMAGES_PER_PAGE}&client_id=${UNSPLASH_ACCESS_KEY}`
      );
      const data = await response.json();
      setImages(data);
      setPage(1);
    } catch (error) {
      console.error('Error fetching images:', error);
    }
    setLoading(false);
  };

  const searchImages = async (query: string, pageNum: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.unsplash.com/search/photos?query=${query}&page=${pageNum}&per_page=${IMAGES_PER_PAGE}&client_id=${UNSPLASH_ACCESS_KEY}`
      );
      const data = await response.json();
      setImages(data.results);
      setPage(pageNum);
    } catch (error) {
      console.error('Error searching images:', error);
    }
    setLoading(false);
  };

  const handlePageChange = (direction: 'prev' | 'next') => {
    const newPage = direction === 'next' ? page + 1 : page - 1;
    if (newPage < 1) return;
    if (searchQuery.trim()) {
      searchImages(searchQuery, newPage);
    }
  };

  const generateCard = () => {
    if (!selectedImage || !userName.trim()) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = selectedImage.urls.regular;

    img.onload = () => {
      canvas.width = 800;
      canvas.height = 1000;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
      gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = selectedColor;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;

      ctx.font = `bold 80px "${selectedFont}", serif`;
      ctx.fillText('Thank You', canvas.width / 2, 120);

      ctx.font = `600 50px "${selectedFont}", serif`;
      ctx.fillText(userName, canvas.width / 2, canvas.height - 80);
    };
  };

  const downloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `thank-you-card-${userName.replace(/\s+/g, '-')}.png`;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  useEffect(() => {
    if (selectedImage && userName.trim()) {
      generateCard();
    }
  }, [selectedImage, userName, selectedFont, selectedColor]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Thank You Card Generator
          </h1>
          <p className="text-gray-600">Create personalized thank you cards</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex gap-3 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search images..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none transition-colors"
                  />
                </div>
                <button
                  onClick={fetchRandomImages}
                  className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 font-medium"
                >
                  <RefreshCw className="w-5 h-5" />
                  Random
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-gray-900"></div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {images.map((image) => (
                      <button
                        key={image.id}
                        onClick={() => setSelectedImage(image)}
                        className={`relative aspect-4/5 rounded-lg overflow-hidden group cursor-pointer transition-all ${
                          selectedImage?.id === image.id
                            ? "ring-4 ring-gray-900"
                            : "hover:opacity-90"
                        }`}
                      >
                        <img
                          src={image.urls.small}
                          alt={`By ${image.user.name}`}
                          className="w-full h-full object-cover"
                        />
                        {selectedImage?.id === image.id && (
                          <div className="absolute inset-0 bg-gray-900 bg-opacity-10 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                              <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  {searchQuery.trim() && (
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => handlePageChange("prev")}
                        disabled={page === 1}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </button>
                      <div className="px-4 py-2 bg-gray-100 text-gray-900 rounded-lg font-medium">
                        Page {page}
                      </div>
                      <button
                        onClick={() => handlePageChange("next")}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Font Style
                  </label>
                  <button
                    onClick={() => {
                      setShowFontPicker(!showFontPicker);
                      setShowColorPicker(false);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-900 focus:outline-none transition-colors flex items-center justify-between"
                  >
                    <span style={{ fontFamily: selectedFont }}>
                      {selectedFont}
                    </span>
                    <Type className="w-5 h-5 text-gray-400" />
                  </button>
                  {showFontPicker && (
                    <div className="absolute z-10 mt-2 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                      {FONTS.map((font) => (
                        <button
                          key={font}
                          onClick={() => {
                            setSelectedFont(font);
                            setShowFontPicker(false);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                          style={{ fontFamily: font }}
                        >
                          {font}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Text Color
                  </label>
                  <button
                    onClick={() => {
                      setShowColorPicker(!showColorPicker);
                      setShowFontPicker(false);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-900 focus:outline-none transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded border border-gray-300"
                        style={{ backgroundColor: selectedColor }}
                      ></div>
                      <span>
                        {COLORS.find((c) => c.value === selectedColor)?.name}
                      </span>
                    </div>
                    <Palette className="w-5 h-5 text-gray-400" />
                  </button>
                  {showColorPicker && (
                    <div className="absolute z-10 mt-2 w-full bg-white border border-gray-300 rounded-lg shadow-lg">
                      {COLORS.map((color) => (
                        <button
                          key={color.value}
                          onClick={() => {
                            setSelectedColor(color.value);
                            setShowColorPicker(false);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3"
                        >
                          <div
                            className="w-6 h-6 rounded border border-gray-300"
                            style={{ backgroundColor: color.value }}
                          ></div>
                          {color.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Preview</h2>
            {selectedImage && userName.trim() ? (
              <div className="space-y-6">
                <div className="relative aspect-4/5 rounded-lg overflow-hidden shadow-lg mx-auto max-w-md">
                  <img
                    src={selectedImage.urls.regular}
                    alt="Selected"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-b from-black/60 via-transparent to-black/60"></div>
                  <div className="absolute inset-0 flex flex-col justify-between items-center py-8">
                    <h2
                      className="text-5xl font-bold text-center px-4"
                      style={{
                        color: selectedColor,
                        fontFamily: selectedFont,
                        textShadow: "0 4px 20px rgba(0,0,0,0.8)",
                      }}
                    >
                      Thank You
                    </h2>
                    <p
                      className="text-3xl font-semibold text-center px-4"
                      style={{
                        color: selectedColor,
                        fontFamily: selectedFont,
                        textShadow: "0 4px 20px rgba(0,0,0,0.8)",
                      }}
                    >
                      {userName}
                    </p>
                  </div>
                </div>

                <button
                  onClick={downloadCard}
                  className="w-full py-4 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-3 text-lg font-semibold"
                >
                  <Download className="w-6 h-6" />
                  Download Card
                </button>
              </div>
            ) : (
              <div className="aspect-4/5 rounded-lg bg-gray-100 flex flex-col items-center justify-center text-center p-8 max-w-md mx-auto">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-gray-200">
                  <Type className="w-10 h-10 text-gray-900" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Start Creating
                </h3>
                <p className="text-gray-600">
                  Select an image and enter your name to preview your thank you
                  card
                </p>
              </div>
            )}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}