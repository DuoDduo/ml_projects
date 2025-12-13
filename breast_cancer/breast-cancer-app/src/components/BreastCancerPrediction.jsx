import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Activity, Info, Loader2, Moon, Sun, ArrowRight, Shield, Zap, Brain } from 'lucide-react';

const BreastCancerPrediction = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    radius_mean: '', texture_mean: '', smoothness_mean: '', compactness_mean: '',
    concavity_mean: '', symmetry_mean: '', fractal_dimension_mean: '', radius_se: '',
    texture_se: '', smoothness_se: '', compactness_se: '', concavity_se: '',
    concave_points_se: '', symmetry_se: '', fractal_dimension_se: '', smoothness_worst: '',
    compactness_worst: '', concavity_worst: '', symmetry_worst: '', fractal_dimension_worst: ''
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('mean');

  useEffect(() => {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode) setDarkMode(JSON.parse(savedMode));
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const fieldGroups = {
    mean: [
      { key: 'radius_mean', label: 'Radius', range: '6.98 - 28.11' },
      { key: 'texture_mean', label: 'Texture', range: '9.71 - 39.28' },
      { key: 'smoothness_mean', label: 'Smoothness', range: '0.05 - 0.16' },
      { key: 'compactness_mean', label: 'Compactness', range: '0.02 - 0.35' },
      { key: 'concavity_mean', label: 'Concavity', range: '0 - 0.43' },
      { key: 'symmetry_mean', label: 'Symmetry', range: '0.11 - 0.30' },
      { key: 'fractal_dimension_mean', label: 'Fractal Dimension', range: '0.05 - 0.10' }
    ],
    se: [
      { key: 'radius_se', label: 'Radius SE', range: '0.11 - 2.87' },
      { key: 'texture_se', label: 'Texture SE', range: '0.36 - 4.88' },
      { key: 'smoothness_se', label: 'Smoothness SE', range: '0.002 - 0.03' },
      { key: 'compactness_se', label: 'Compactness SE', range: '0.002 - 0.14' },
      { key: 'concavity_se', label: 'Concavity SE', range: '0 - 0.40' },
      { key: 'concave_points_se', label: 'Concave Points SE', range: '0 - 0.05' },
      { key: 'symmetry_se', label: 'Symmetry SE', range: '0.008 - 0.08' },
      { key: 'fractal_dimension_se', label: 'Fractal Dimension SE', range: '0.001 - 0.03' }
    ],
    worst: [
      { key: 'smoothness_worst', label: 'Smoothness', range: '0.07 - 0.22' },
      { key: 'compactness_worst', label: 'Compactness', range: '0.03 - 1.06' },
      { key: 'concavity_worst', label: 'Concavity', range: '0 - 1.25' },
      { key: 'symmetry_worst', label: 'Symmetry', range: '0.16 - 0.66' },
      { key: 'fractal_dimension_worst', label: 'Fractal Dimension', range: '0.06 - 0.21' }
    ]
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    if (Object.values(formData).some(v => v === '')) {
      setError('Please fill in all fields before submitting.');
      setLoading(false);
      return;
    }

    try {
      const numericData = Object.fromEntries(
        Object.entries(formData).map(([k, v]) => [k, parseFloat(v)])
      );

      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(numericData)
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('Unable to connect to the API. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setFormData({
      radius_mean: '17.99', texture_mean: '10.38', smoothness_mean: '0.1184',
      compactness_mean: '0.2776', concavity_mean: '0.3001', symmetry_mean: '0.2419',
      fractal_dimension_mean: '0.07871', radius_se: '1.095', texture_se: '0.9053',
      smoothness_se: '0.006399', compactness_se: '0.04904', concavity_se: '0.05373',
      concave_points_se: '0.01587', symmetry_se: '0.03003', fractal_dimension_se: '0.006193',
      smoothness_worst: '0.1622', compactness_worst: '0.6656', concavity_worst: '0.7119',
      symmetry_worst: '0.4601', fractal_dimension_worst: '0.1189'
    });
    setError(null);
  };

  const renderFields = (fields) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {fields.map(({ key, label, range }) => (
        <div key={key}>
          <label className={`flex items-center justify-between text-sm font-medium mb-2 ${
            darkMode ? 'text-gray-300' : 'text-gray-700'
          }`}>
            <span>{label}</span>
            <span className="text-xs opacity-60">{range}</span>
          </label>
          <input
            type="number"
            step="0.001"
            name={key}
            value={formData[key]}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all ${
              darkMode 
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' 
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
            placeholder="0.000"
          />
        </div>
      ))}
    </div>
  );

  // Landing Page View
  if (!showForm && !result) {
    return (
      <div className={`min-h-screen transition-colors duration-500 ${
        darkMode 
          ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900' 
          : 'bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50'
      }`}>
        {/* Header */}
        <nav className={`backdrop-blur-sm border-b transition-colors ${
          darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white/50 border-gray-200'
        }`}>
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl shadow-lg">
                <Activity className="text-white" size={24} />
              </div>
              <span className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                CancerAI
              </span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-lg transition-all ${
                darkMode 
                  ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center max-w-4xl mx-auto mb-16">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 ${
              darkMode ? 'bg-pink-500/20 text-pink-400' : 'bg-pink-100 text-pink-700'
            }`}>
              <Shield size={16} />
              <span className="text-sm font-medium">HIPAA Compliant & Secure</span>
            </div>
            
            <h1 className={`text-5xl md:text-6xl font-bold mb-6 leading-tight ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              AI-Powered Breast Cancer
              <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent"> Detection</span>
            </h1>
            
            <p className={`text-xl mb-10 leading-relaxed ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Advanced machine learning analysis for early detection and diagnosis support.
              Fast, accurate, and designed for healthcare professionals.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowForm(true)}
                className="group px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Start Analysis
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => { loadSampleData(); setShowForm(true); }}
                className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 ${
                  darkMode 
                    ? 'bg-gray-800 text-white hover:bg-gray-700' 
                    : 'bg-white text-gray-900 hover:bg-gray-50 border-2 border-gray-200'
                }`}
              >
                Try Sample Data
              </button>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Brain, title: 'Advanced AI', desc: 'Deep learning model trained on thousands of cases' },
              { icon: Zap, title: 'Instant Results', desc: 'Get predictions in seconds with confidence scores' },
              { icon: Shield, title: 'HIPAA Secure', desc: 'Your data is encrypted and never stored' }
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className={`p-6 rounded-2xl transition-all duration-300 hover:scale-105 ${
                  darkMode 
                    ? 'bg-gray-800/50 backdrop-blur border border-gray-700' 
                    : 'bg-white/80 backdrop-blur border border-gray-200 shadow-lg'
                }`}
              >
                <div className={`p-3 rounded-xl inline-block mb-4 ${
                  darkMode ? 'bg-pink-500/20' : 'bg-pink-100'
                }`}>
                  <Icon className={darkMode ? 'text-pink-400' : 'text-pink-600'} size={24} />
                </div>
                <h3 className={`text-lg font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {title}
                </h3>
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                  {desc}
                </p>
              </div>
            ))}
          </div>

          {/* Info Banner */}
          <div className={`mt-16 max-w-3xl mx-auto p-6 rounded-2xl border ${
            darkMode 
              ? 'bg-blue-900/20 border-blue-800' 
              : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex gap-4">
              <Info className={darkMode ? 'text-blue-400' : 'text-blue-600'} size={24} />
              <div>
                <h4 className={`font-semibold mb-1 ${darkMode ? 'text-blue-300' : 'text-blue-900'}`}>
                  For Healthcare Professionals
                </h4>
                <p className={`text-sm ${darkMode ? 'text-blue-200' : 'text-blue-800'}`}>
                  This AI tool provides diagnostic support and should not replace professional medical judgment. 
                  All predictions must be validated by qualified medical personnel.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Analysis Form View
  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900' 
        : 'bg-gradient-to-br from-pink-50 via-white to-purple-50'
    }`}>
      {/* Header */}
      <header className={`backdrop-blur-sm border-b transition-colors ${
        darkMode ? 'bg-gray-900/80 border-gray-800' : 'bg-white/80 border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => { setShowForm(false); setResult(null); }}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ← Back to Home
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2.5 rounded-lg transition-all ${
              darkMode 
                ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className={`rounded-2xl shadow-2xl p-8 transition-colors ${
              darkMode ? 'bg-gray-800/80 backdrop-blur' : 'bg-white'
            }`}>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className={`text-2xl font-bold mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Patient Analysis
                  </h2>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Enter cell nucleus measurements from FNA biopsy
                  </p>
                </div>
                <button
                  onClick={loadSampleData}
                  className={`text-sm font-medium px-4 py-2 rounded-lg transition-all ${
                    darkMode 
                      ? 'text-pink-400 hover:bg-gray-700' 
                      : 'text-pink-600 hover:bg-pink-50'
                  }`}
                >
                  Load Sample
                </button>
              </div>

              {/* Tabs */}
              <div className={`flex gap-2 mb-8 p-1 rounded-xl ${
                darkMode ? 'bg-gray-900' : 'bg-gray-100'
              }`}>
                {[
                  { id: 'mean', label: 'Mean Values' },
                  { id: 'se', label: 'Standard Error' },
                  { id: 'worst', label: 'Worst Values' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-all ${
                      activeTab === tab.id
                        ? darkMode
                          ? 'bg-pink-600 text-white shadow-lg'
                          : 'bg-white text-pink-600 shadow-md'
                        : darkMode
                          ? 'text-gray-400 hover:text-gray-200'
                          : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'mean' && renderFields(fieldGroups.mean)}
              {activeTab === 'se' && renderFields(fieldGroups.se)}
              {activeTab === 'worst' && renderFields(fieldGroups.worst)}

              <div className="flex gap-4 mt-8">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-4 rounded-xl transition-all hover:shadow-2xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Activity size={20} />
                      Run Analysis
                    </>
                  )}
                </button>
                <button
                  onClick={() => setFormData(Object.fromEntries(Object.keys(formData).map(k => [k, ''])))}
                  className={`px-8 py-4 rounded-xl font-semibold transition-all ${
                    darkMode 
                      ? 'bg-gray-700 text-white hover:bg-gray-600' 
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  Clear
                </button>
              </div>

              {error && (
                <div className={`mt-6 p-4 rounded-xl flex gap-3 ${
                  darkMode ? 'bg-yellow-900/30 border border-yellow-800' : 'bg-yellow-50 border border-yellow-200'
                }`}>
                  <AlertCircle className={darkMode ? 'text-yellow-400' : 'text-yellow-600'} size={20} />
                  <p className={`text-sm ${darkMode ? 'text-yellow-200' : 'text-yellow-800'}`}>{error}</p>
                </div>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-1">
            <div className={`rounded-2xl shadow-2xl p-8 sticky top-8 transition-colors ${
              darkMode ? 'bg-gray-800/80 backdrop-blur' : 'bg-white'
            }`}>
              <h3 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Analysis Results
              </h3>

              {!result ? (
                <div className="text-center py-16">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                    darkMode ? 'bg-gray-700' : 'bg-gray-100'
                  }`}>
                    <Activity className={darkMode ? 'text-gray-500' : 'text-gray-400'} size={36} />
                  </div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Complete the form and run analysis to see results
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className={`p-6 rounded-xl border-2 ${
                    result.prediction === 'Malignant'
                      ? darkMode ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-300'
                      : darkMode ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      {result.prediction === 'Malignant' ? (
                        <AlertCircle className={darkMode ? 'text-red-400' : 'text-red-600'} size={32} />
                      ) : (
                        <CheckCircle className={darkMode ? 'text-green-400' : 'text-green-600'} size={32} />
                      )}
                      <div>
                        <p className={`text-xs font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Diagnosis
                        </p>
                        <p className={`text-2xl font-bold ${
                          result.prediction === 'Malignant' 
                            ? darkMode ? 'text-red-400' : 'text-red-600'
                            : darkMode ? 'text-green-400' : 'text-green-600'
                        }`}>
                          {result.prediction}
                        </p>
                      </div>
                    </div>
                  </div>

                  {result.confidence && (
                    <div className={`p-5 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Confidence Score
                      </p>
                      <div className="flex items-center gap-3">
                        <div className={`flex-1 h-3 rounded-full overflow-hidden ${darkMode ? 'bg-gray-600' : 'bg-gray-200'}`}>
                          <div
                            className="bg-gradient-to-r from-pink-500 to-purple-600 h-full rounded-full transition-all duration-1000"
                            style={{ width: `${result.confidence * 100}%` }}
                          />
                        </div>
                        <span className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {(result.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  )}

                  {result.risk_level && (
                    <div className={`p-5 rounded-xl border ${
                      darkMode ? 'bg-purple-900/20 border-purple-700' : 'bg-purple-50 border-purple-200'
                    }`}>
                      <p className={`text-sm font-semibold mb-1 ${darkMode ? 'text-purple-300' : 'text-purple-900'}`}>
                        Risk Assessment
                      </p>
                      <p className={`text-xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-700'}`}>
                        {result.risk_level} Risk
                      </p>
                    </div>
                  )}

                  {result.recommendations && result.recommendations.length > 0 && (
                    <div className={`p-5 rounded-xl border ${
                      darkMode ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'
                    }`}>
                      <p className={`text-sm font-semibold mb-3 ${darkMode ? 'text-blue-300' : 'text-blue-900'}`}>
                        Clinical Recommendations
                      </p>
                      <ul className={`space-y-2 text-sm ${darkMode ? 'text-blue-200' : 'text-blue-800'}`}>
                        {result.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-blue-500">•</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BreastCancerPrediction;