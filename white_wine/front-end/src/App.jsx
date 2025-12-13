import React, { useState, useEffect } from 'react';
import { Wine, Beaker, Droplet, Activity, Info, TrendingUp, Award, Moon, Sun, Sparkles, ChevronRight, BarChart3 } from 'lucide-react';

export default function WineQualityPredictor() {
  const [darkMode, setDarkMode] = useState(false);
  const [formData, setFormData] = useState({
    fixed_acidity: '',
    volatile_acidity: '',
    citric_acid: '',
    residual_sugar: '',
    chloride: '',
    free_sulfur_dioxide: '',
    total_sulfur_dioxide: '',
    density: '',
    pH: '',
    sulphates: '',
    alcohol: ''
  });
  
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [darkMode]);

  const fields = [
    { name: 'fixed_acidity', label: 'Fixed Acidity', icon: Droplet, unit: 'g/dm³', placeholder: '7.0', info: 'Non-volatile acids like tartaric acid. Typical range: 4.6-15.9', range: '4.6-15.9' },
    { name: 'volatile_acidity', label: 'Volatile Acidity', icon: Droplet, unit: 'g/dm³', placeholder: '0.27', info: 'Amount of acetic acid. High levels lead to vinegar taste. Typical range: 0.08-1.1', range: '0.08-1.1' },
    { name: 'citric_acid', label: 'Citric Acid', icon: Beaker, unit: 'g/dm³', placeholder: '0.36', info: 'Adds freshness and flavor. Typical range: 0-1.66', range: '0-1.66' },
    { name: 'residual_sugar', label: 'Residual Sugar', icon: Beaker, unit: 'g/dm³', placeholder: '20.7', info: 'Sugar remaining after fermentation. Determines sweetness. Typical range: 0.6-65.8', range: '0.6-65.8' },
    { name: 'chloride', label: 'Chlorides', icon: Beaker, unit: 'g/dm³', placeholder: '0.045', info: 'Salt content affecting taste. Typical range: 0.009-0.346', range: '0.009-0.346' },
    { name: 'free_sulfur_dioxide', label: 'Free SO₂', icon: Activity, unit: 'mg/dm³', placeholder: '45', info: 'Prevents microbial growth and oxidation. Typical range: 2-289', range: '2-289' },
    { name: 'total_sulfur_dioxide', label: 'Total SO₂', icon: Activity, unit: 'mg/dm³', placeholder: '170', info: 'Total amount of SO₂ (free + bound). Typical range: 9-440', range: '9-440' },
    { name: 'density', label: 'Density', icon: Droplet, unit: 'g/cm³', placeholder: '1.001', info: 'Depends on alcohol and sugar content. Typical range: 0.987-1.039', range: '0.987-1.039' },
    { name: 'pH', label: 'pH Level', icon: Beaker, unit: '', placeholder: '3.0', info: 'Acidity level (3-4 is typical for wine). Typical range: 2.72-3.82', range: '2.72-3.82' },
    { name: 'sulphates', label: 'Sulphates', icon: Beaker, unit: 'g/dm³', placeholder: '0.45', info: 'Wine additive contributing to SO₂ levels. Typical range: 0.22-1.08', range: '0.22-1.08' },
    { name: 'alcohol', label: 'Alcohol', icon: Wine, unit: '% vol', placeholder: '10.0', info: 'Alcohol content by volume. Typical range: 8-14.2%', range: '8-14.2' }
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setPrediction(null);

    const payload = Object.keys(formData).reduce((acc, key) => {
      acc[key] = parseFloat(formData[key]);
      return acc;
    }, {});

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Prediction failed');

      const data = await response.json();
      console.log('API Response:', data);
      
      let predictionValue = data.prediction;
      
      if (typeof predictionValue === 'string') {
        const categoryMap = {
          'excellent': 8.5, 'very good': 7.5, 'good': 6.5,
          'average': 5.5, 'below average': 4.0, 'poor': 3.0, 'bad': 2.0
        };
        predictionValue = categoryMap[predictionValue.toLowerCase().trim()] || 5.0;
      }
      
      console.log('Parsed prediction:', predictionValue);
      setPrediction(predictionValue);
      document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      console.error('Prediction error:', err);
      setError('Unable to connect to the prediction API. Please ensure your FastAPI server is running on http://localhost:8000');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setFormData({
      fixed_acidity: '6.8', volatile_acidity: '0.26', citric_acid: '0.32',
      residual_sugar: '9.8', chloride: '0.045', free_sulfur_dioxide: '34',
      total_sulfur_dioxide: '134', density: '0.9940', pH: '3.18',
      sulphates: '0.47', alcohol: '10.5'
    });
    setError(null);
    setPrediction(null);
  };

  const handleReset = () => {
    setFormData({
      fixed_acidity: '', volatile_acidity: '', citric_acid: '', residual_sugar: '',
      chloride: '', free_sulfur_dioxide: '', total_sulfur_dioxide: '', density: '',
      pH: '', sulphates: '', alcohol: ''
    });
    setPrediction(null);
    setError(null);
  };

  const getQualityLabel = (score) => {
    if (score >= 7) return { text: 'Excellent Wine', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30', border: 'border-emerald-200 dark:border-emerald-800' };
    if (score >= 6) return { text: 'Good Quality', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-200 dark:border-blue-800' };
    if (score >= 5) return { text: 'Average Quality', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800' };
    return { text: 'Below Average', color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/30', border: 'border-orange-200 dark:border-orange-800' };
  };

  const isFormValid = Object.values(formData).every(value => value !== '');

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-700 dark:from-purple-900 dark:via-indigo-900 dark:to-blue-900">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-purple-600/50 to-transparent dark:from-purple-900/50"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex justify-end mb-8">
            <button onClick={() => setDarkMode(!darkMode)} className="p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all">
              {darkMode ? <Sun className="w-5 h-5 text-yellow-300" /> : <Moon className="w-5 h-5 text-white" />}
            </button>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center p-4 bg-white/10 backdrop-blur-sm rounded-3xl mb-6 border border-white/20">
              <Wine className="w-12 h-12 text-white" />
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">White Wine Quality Predictor</h1>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">Leverage advanced machine learning to assess wine quality based on chemical composition. Get instant predictions powered by AI.</p>

            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
                <TrendingUp className="w-5 h-5 text-white" />
                <span className="text-white font-medium">ML Powered</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
                <BarChart3 className="w-5 h-5 text-white" />
                <span className="text-white font-medium">Accurate Predictions</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
                <Sparkles className="w-5 h-5 text-white" />
                <span className="text-white font-medium">11 Parameters</span>
              </div>
            </div>

            <button onClick={() => document.getElementById('predictor-section')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center gap-2 bg-white text-purple-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-purple-50 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105">
              Start Prediction
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={darkMode ? 'text-gray-900' : 'text-white'}>
            <path d="M0,64 C320,100 420,20 720,64 C1020,108 1120,28 1440,64 L1440,120 L0,120 Z" fill="currentColor"/>
          </svg>
        </div>
      </div>

      <div id="predictor-section" className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl p-6 border-2 border-purple-200 dark:border-purple-800">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-purple-500 rounded-xl"><TrendingUp className="w-6 h-6 text-white" /></div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Linear Regression</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Advanced ML algorithm trained on thousands of wine samples for accurate quality assessment</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-2xl p-6 border-2 border-indigo-200 dark:border-indigo-800">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-indigo-500 rounded-xl"><Award className="w-6 h-6 text-white" /></div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Quality Scale 0-10</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Industry-standard wine quality rating system used by professionals worldwide</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 rounded-2xl p-6 border-2 border-pink-200 dark:border-pink-800">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-pink-500 rounded-xl"><Sparkles className="w-6 h-6 text-white" /></div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">11 Chemical Features</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Comprehensive analysis including acidity, pH, sulfur dioxide, alcohol content and more</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden mb-12">
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 px-8 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Wine Analysis Form</h2>
                <p className="text-purple-100">Enter the chemical properties of your wine sample</p>
              </div>
              <button onClick={loadSampleData} className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-colors font-medium border border-white/30">
                Load Sample Data
              </button>
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {fields.map((field) => {
                const Icon = field.icon;
                return (
                  <div key={field.name} className="group">
                    <div className="flex items-center gap-2 mb-2">
                      <label className="block text-sm font-bold text-gray-900 dark:text-white">{field.label}</label>
                      <div className="relative group/tooltip">
                        <Info className="w-4 h-4 text-gray-400 cursor-help" />
                        <div className="absolute left-0 top-6 w-72 p-4 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-xl shadow-2xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all z-10">
                          <p className="mb-2 font-semibold">{field.info}</p>
                          <p className="text-gray-300 dark:text-gray-400">Typical Range: {field.range}</p>
                        </div>
                      </div>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Icon className="h-5 w-5 text-purple-500 dark:text-purple-400" />
                      </div>
                      <input type="number" step="any" name={field.name} value={formData[field.name]} onChange={handleChange} placeholder={field.placeholder} className="block w-full pl-12 pr-16 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium" />
                      {field.unit && (
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                          <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">{field.unit}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-4">
              <button onClick={handleSubmit} disabled={loading || !isFormValid} className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 px-8 rounded-xl font-bold text-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]">
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyzing Wine Properties...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Predict Wine Quality
                  </span>
                )}
              </button>
              <button onClick={handleReset} className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Reset Form
              </button>
            </div>
          </div>
        </div>

        <div id="results-section">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-800 rounded-2xl p-6 mb-8 animate-pulse">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg"><Info className="w-6 h-6 text-red-600 dark:text-red-400" /></div>
                <div>
                  <h3 className="font-bold text-red-900 dark:text-red-300 mb-1">Connection Error</h3>
                  <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {prediction !== null && (
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-fadeIn">
              <div className="bg-gradient-to-r from-purple-500 to-indigo-600 px-8 py-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <Award className="w-8 h-8" />
                  Quality Assessment Results
                </h2>
              </div>

              <div className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className={`${getQualityLabel(prediction).bg} ${getQualityLabel(prediction).border} border-2 rounded-3xl p-8 text-center`}>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 font-semibold uppercase tracking-wide">Quality Score</p>
                    <div className="text-8xl font-black mb-4 bg-gradient-to-br from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-400 bg-clip-text text-transparent">
                      {prediction.toFixed(2)}
                    </div>
                    <div className={`inline-block px-8 py-3 rounded-full ${getQualityLabel(prediction).color} font-bold text-xl border-2 ${getQualityLabel(prediction).border}`}>
                      {getQualityLabel(prediction).text}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-6 rounded-2xl border-2 border-purple-200 dark:border-purple-800">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Score Range</span>
                        <span className="text-2xl font-black text-gray-900 dark:text-white">0 - 10</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 h-3 rounded-full transition-all duration-1000" style={{ width: `${(prediction / 10) * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 p-6 rounded-2xl border-2 border-indigo-200 dark:border-indigo-800">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Model Type</span>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">Linear Regression</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 p-6 rounded-2xl border-2 border-pink-200 dark:border-pink-800">
                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                        <span className="font-bold">Analysis Complete:</span> This prediction is based on comprehensive chemical analysis of 11 wine properties using machine learning algorithms trained on historical wine quality data from certified sommeliers.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">Powered by Machine Learning • Built with FastAPI & React</p>
        </div>
      </div>
    </div>
  );
}