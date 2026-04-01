import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { itemsAPI } from '../utils/api';

export default function Scanner() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [scanning, setScanning] = useState(false);
  const [scannedCode, setScannedCode] = useState('');
  const [error, setError] = useState('');
  const [foundItem, setFoundItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState('');
  
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const prefilledBarcode = searchParams.get('barcode') || '';

  useEffect(() => {
    if (prefilledBarcode) {
      setScannedCode(prefilledBarcode);
      lookupBarcode(prefilledBarcode);
    }
    
    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    setError('');
    setCameraError('');
    
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('scanner-region');
      }
      
      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 150 },
          aspectRatio: 1.777
        },
        onScanSuccess,
        onScanError
      );
      
      setScanning(true);
    } catch (err) {
      console.error('Scanner error:', err);
      if (err.toString().includes('Permission')) {
        setCameraError('Camera permission denied. Please allow camera access in your browser settings.');
      } else if (err.toString().includes('NotFound')) {
        setCameraError('No camera found. Please connect a camera or use manual entry.');
      } else {
        setCameraError('Failed to start camera: ' + err.message);
      }
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current && scanning) {
      try {
        await html5QrCodeRef.current.stop();
        setScanning(false);
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
  };

  const onScanSuccess = async (decodedText) => {
    // Stop scanning after success
    await stopScanner();
    setScannedCode(decodedText);
    await lookupBarcode(decodedText);
  };

  const onScanError = (errorMessage) => {
    // Ignore continuous scanning errors
  };

  const lookupBarcode = async (code) => {
    if (!code) return;
    
    setLoading(true);
    setError('');
    
    try {
      const res = await itemsAPI.getByBarcode(code);
      setFoundItem(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setFoundItem(null);
        // Option to create new item with this barcode
      } else {
        setError('Error looking up barcode');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleManualEntry = (e) => {
    e.preventDefault();
    if (scannedCode) {
      lookupBarcode(scannedCode);
    }
  };

  const handleAddNewItem = () => {
    navigate(`/items/add?barcode=${scannedCode}`);
  };

  const handleGoToItem = () => {
    navigate(`/items/${foundItem._id}`);
  };

  const handleQuantityAdjust = async (action) => {
    try {
      await itemsAPI.updateQuantity(foundItem._id, { action });
      // Refresh item data
      const res = await itemsAPI.getById(foundItem._id);
      setFoundItem(res.data);
    } catch (err) {
      console.error('Failed to update quantity:', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary">📷 Barcode Scanner</h1>
          <p className="text-slate-500 mt-1">Scan or enter barcode to find items</p>
        </div>
      </div>

      {/* Scanner View */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-semibold text-primary">Camera Scanner</h2>
        </div>
        
        <div className="p-4">
          {/* Scanner Region */}
          <div className="relative bg-black rounded-lg overflow-hidden min-h-[300px] flex items-center justify-center">
            {!scanning ? (
              <div className="text-center p-8">
                <div className="text-6xl mb-4">📷</div>
                <p className="text-slate-400 mb-4">Click start to begin scanning</p>
                <button
                  onClick={startScanner}
                  className="px-6 py-3 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg transition-all"
                >
                  📷 Start Scanner
                </button>
                <p className="text-xs text-slate-500 mt-4">
                  On mobile, you'll be asked to grant camera permission
                </p>
              </div>
            ) : (
              <div id="scanner-region" className="w-full"></div>
            )}
          </div>
          
          {cameraError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{cameraError}</p>
              <button 
                onClick={startScanner} 
                className="mt-2 text-sm text-red-700 underline"
              >
                Try Again
              </button>
            </div>
          )}
          
          {scanning && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={stopScanner}
                className="px-6 py-3 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 transition-colors"
              >
                ⬛ Stop Scanner
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Manual Entry */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-semibold text-primary">Manual Entry</h2>
        </div>
        
        <div className="p-4">
          <form onSubmit={handleManualEntry} className="flex gap-3">
            <input
              type="text"
              value={scannedCode}
              onChange={(e) => setScannedCode(e.target.value)}
              placeholder="Enter barcode number..."
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
            />
            <button
              type="submit"
              disabled={!scannedCode || loading}
              className="px-6 py-3 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg disabled:opacity-50 transition-all"
            >
              {loading ? '...' : '🔍'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Result */}
      {scannedCode && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h2 className="font-semibold text-primary">Result</h2>
          </div>
          
          <div className="p-4">
            <p className="text-sm text-slate-500 mb-2">Scanned Barcode:</p>
            <p className="font-mono text-lg font-bold text-primary mb-4">{scannedCode}</p>
            
            {foundItem ? (
              <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-lg">
                <div className="w-16 h-16 bg-white rounded-lg overflow-hidden flex-shrink-0">
                  {foundItem.imageUrl ? (
                    <img src={foundItem.imageUrl} alt={foundItem.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-primary">{foundItem.name}</h3>
                  <p className="text-sm text-slate-500">{foundItem.category}</p>
                  <p className="text-sm text-slate-500">
                    Room: {foundItem.roomId?.name || 'Unassigned'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuantityAdjust('decrement')}
                    className="w-10 h-10 rounded-lg bg-red-100 text-red-600 font-bold text-xl hover:bg-red-200 disabled:opacity-50 transition-colors"
                    disabled={foundItem.quantity === 0}
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-bold text-lg text-primary">
                    {foundItem.quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityAdjust('increment')}
                    className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 font-bold text-xl hover:bg-emerald-200 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-slate-500 mb-4">No item found with this barcode</p>
                <button
                  onClick={handleAddNewItem}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-blue-600 text-white font-medium rounded-lg transition-all"
                >
                  <span>➕</span> Add New Item
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}