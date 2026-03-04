import React, { useState, useEffect } from 'react';
import { storageAPI } from '../services/api';

const SampleForm = () => {
  // États pour les données
  const [refrigerateurs, setRefrigerateurs] = useState([]);
  const [etageres, setEtageres] = useState([]);
  const [racks, setRacks] = useState([]);
  const [boites, setBoites] = useState([]);
  const [ziplocs, setZiplocs] = useState([]);
  const [sampleTypes, setSampleTypes] = useState([]);

  // États pour les sélections
  const [formData, setFormData] = useState({
    labNo: '',
    spotNumber: '',
    sampleTypeId: '',
    refrigerateurId: '',
    etagereId: '',
    rackId: '',
    boiteId: '',
    ziplocId: ''
  });

  // États pour le chargement
  const [loading, setLoading] = useState({
    refrigerateurs: false,
    etageres: false,
    racks: false,
    boites: false,
    ziplocs: false,
    submit: false
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  // Chargement initial
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(prev => ({ ...prev, refrigerateurs: true }));
      
      const [typesResponse, unitsResponse] = await Promise.all([
        storageAPI.getSampleTypes(),
        storageAPI.getStorageUnits()
      ]);

      setSampleTypes(typesResponse.data.datas || []);
      setRefrigerateurs(unitsResponse.data.datas || []);
      
    } catch (error) {
      setMessage('Erreur lors du chargement des données initiales');
    } finally {
      setLoading(prev => ({ ...prev, refrigerateurs: false }));
    }
  };

  // Gestionnaires de changement en cascade
  const handleRefrigerateurChange = async (refrigerateurId) => {
    setFormData({ 
      ...formData, 
      refrigerateurId,
      etagereId: '',
      rackId: '',
      boiteId: '',
      ziplocId: ''
    });
    
    setEtageres([]);
    setRacks([]);
    setBoites([]);
    setZiplocs([]);

    if (refrigerateurId) {
      setLoading(prev => ({ ...prev, etageres: true }));
      try {
        const response = await storageAPI.getShelvesByStorageUnit(refrigerateurId);
        setEtageres(response.data.datas || []);
      } catch (error) {
        setMessage('Erreur lors du chargement des étagères');
      } finally {
        setLoading(prev => ({ ...prev, etageres: false }));
      }
    }
  };

  const handleEtagereChange = async (etagereId) => {
    setFormData({ 
      ...formData, 
      etagereId,
      rackId: '',
      boiteId: '',
      ziplocId: ''
    });
    
    setRacks([]);
    setBoites([]);
    setZiplocs([]);

    if (etagereId) {
      setLoading(prev => ({ ...prev, racks: true }));
      try {
        const response = await storageAPI.getBoxesByShelf(etagereId);
        setRacks(response.data.datas || []);
      } catch (error) {
        setMessage('Erreur lors du chargement des racks');
      } finally {
        setLoading(prev => ({ ...prev, racks: false }));
      }
    }
  };

  const handleRackChange = async (rackId) => {
    setFormData({ 
      ...formData, 
      rackId,
      boiteId: '',
      ziplocId: ''
    });
    
    setBoites([]);
    setZiplocs([]);

    if (rackId) {
      setLoading(prev => ({ ...prev, boites: true }));
      try {
        const response = await storageAPI.getZiplocsByBox(rackId);
        setBoites(response.data.datas || []);
      } catch (error) {
        setMessage('Erreur lors du chargement des boîtes');
      } finally {
        setLoading(prev => ({ ...prev, boites: false }));
      }
    }
  };

  const handleBoiteChange = async (boiteId) => {
    setFormData({ ...formData, boiteId, ziplocId: '' });
    setZiplocs([]);

    if (boiteId) {
      setLoading(prev => ({ ...prev, ziplocs: true }));
      try {
        const response = await storageAPI.getZiplocsByBox(boiteId);
        setZiplocs(response.data.datas || []);
      } catch (error) {
        setMessage('Erreur lors du chargement des ziplocs');
      } finally {
        setLoading(prev => ({ ...prev, ziplocs: false }));
      }
    }
  };

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');

    // Validation
    const newErrors = {};
    if (!formData.labNo) newErrors.labNo = 'Le numéro de laboratoire est requis';
    if (!formData.spotNumber) newErrors.spotNumber = 'Le nombre de spots est requis';
    if (!formData.sampleTypeId) newErrors.sampleTypeId = 'Le type d\'échantillon est requis';
    if (!formData.ziplocId) newErrors.ziplocId = 'Le ziploc est requis';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(prev => ({ ...prev, submit: true }));

    try {
      const sampleData = {
        labNo: formData.labNo,
        spotNumber: parseInt(formData.spotNumber),
        sampleTypeId: parseInt(formData.sampleTypeId),
        ziplocId: parseInt(formData.ziplocId)
      };

      const response = await storageAPI.createSample(sampleData);
      
      if (response.data.success) {
        setMessage('✅ Échantillon enregistré avec succès !');
        // Réinitialiser le formulaire
        setFormData({
          labNo: '',
          spotNumber: '',
          sampleTypeId: '',
          refrigerateurId: '',
          etagereId: '',
          rackId: '',
          boiteId: '',
          ziplocId: ''
        });
        setEtageres([]);
        setRacks([]);
        setBoites([]);
        setZiplocs([]);
      } else {
        setMessage(`❌ ${response.data.message}`);
      }
    } catch (error) {
      setMessage(`❌ Erreur: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(prev => ({ ...prev, submit: false }));
    }
  };

  return (
    <div className="sample-form-container">
      <h1>Enregistrement d'Échantillon DBS</h1>
      
      {message && (
        <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="sample-form">
        
        {/* Numéro de laboratoire */}
        <div className="form-group">
          <label className="form-label">Numéro de Laboratoire *</label>
          <input
            type="text"
            className={`form-input ${errors.labNo ? 'error' : ''}`}
            value={formData.labNo}
            onChange={(e) => setFormData({ ...formData, labNo: e.target.value })}
            placeholder="Ex: LDBS00001"
          />
          {errors.labNo && <div className="error-message">{errors.labNo}</div>}
        </div>

        {/* Nombre de spots */}
        <div className="form-group">
          <label className="form-label">Nombre de Spots *</label>
          <input
            type="number"
            className={`form-input ${errors.spotNumber ? 'error' : ''}`}
            value={formData.spotNumber}
            onChange={(e) => setFormData({ ...formData, spotNumber: e.target.value })}
            placeholder="Ex: 3"
            min="1"
          />
          {errors.spotNumber && <div className="error-message">{errors.spotNumber}</div>}
        </div>

        {/* Type d'échantillon */}
        <div className="form-group">
          <label className="form-label">Type d'Échantillon *</label>
          <select 
            className={`form-select ${errors.sampleTypeId ? 'error' : ''}`}
            value={formData.sampleTypeId}
            onChange={(e) => setFormData({ ...formData, sampleTypeId: e.target.value })}
          >
            <option value="">Sélectionner...</option>
            {sampleTypes.map(type => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.sampleTypeId && <div className="error-message">{errors.sampleTypeId}</div>}
        </div>

        {/* Cascade de sélection d'emplacement */}
        <div className="cascade-section">
          <h3>Emplacement de Stockage</h3>
          
          {/* Réfrigérateur */}
          <div className="form-group">
            <label className="form-label">Réfrigérateur</label>
            <select 
              className="form-select"
              value={formData.refrigerateurId}
              onChange={(e) => handleRefrigerateurChange(e.target.value)}
              disabled={loading.refrigerateurs}
            >
              <option value="">Sélectionner...</option>
              {loading.refrigerateurs && <option>Chargement des réfrigérateurs...</option>}
              {!loading.refrigerateurs && refrigerateurs.map(refrig => (
                <option key={refrig.id} value={refrig.id}>
                  {refrig.identificationCode}
                </option>
              ))}
            </select>
          </div>

          {/* Étageres */}
          <div className="form-group">
            <label className="form-label">Étagère</label>
            <select 
              className="form-select"
              value={formData.etagereId}
              onChange={(e) => handleEtagereChange(e.target.value)}
              disabled={!formData.refrigerateurId || loading.etageres}
            >
              <option value="">Sélectionner...</option>
              {loading.etageres && <option>Chargement des étagères...</option>}
              {!loading.etageres && etageres.map(etagere => (
                <option key={etagere.id} value={etagere.id}>
                  {etagere.label}
                </option>
              ))}
            </select>
          </div>

          {/* Racks */}
          <div className="form-group">
            <label className="form-label">Rack</label>
            <select 
              className="form-select"
              value={formData.rackId}
              onChange={(e) => handleRackChange(e.target.value)}
              disabled={!formData.etagereId || loading.racks}
            >
              <option value="">Sélectionner...</option>
              {loading.racks && <option>Chargement des racks...</option>}
              {!loading.racks && racks.map(rack => (
                <option key={rack.id} value={rack.id}>
                  {rack.label}
                </option>
              ))}
            </select>
          </div>

          {/* Boîtes */}
          <div className="form-group">
            <label className="form-label">Boîte</label>
            <select 
              className="form-select"
              value={formData.boiteId}
              onChange={(e) => handleBoiteChange(e.target.value)}
              disabled={!formData.rackId || loading.boites}
            >
              <option value="">Sélectionner...</option>
              {loading.boites && <option>Chargement des boîtes...</option>}
              {!loading.boites && boites.map(boite => (
                <option key={boite.id} value={boite.id}>
                  {boite.label}
                </option>
              ))}
            </select>
          </div>

          {/* Ziplocs */}
          <div className="form-group">
            <label className="form-label">Ziploc *</label>
            <select 
              className={`form-select ${errors.ziplocId ? 'error' : ''}`}
              value={formData.ziplocId}
              onChange={(e) => setFormData({ ...formData, ziplocId: e.target.value })}
              disabled={!formData.boiteId || loading.ziplocs}
            >
              <option value="">Sélectionner...</option>
              {loading.ziplocs && <option>Chargement des ziplocs...</option>}
              {!loading.ziplocs && ziplocs.map(ziploc => (
                <option key={ziploc.id} value={ziploc.id}>
                  {ziploc.label}
                </option>
              ))}
            </select>
            {errors.ziplocId && <div className="error-message">{errors.ziplocId}</div>}
          </div>
        </div>

        {/* Bouton de soumission */}
        <button 
          type="submit" 
          className="submit-btn"
          disabled={loading.submit}
        >
          {loading.submit ? 'Enregistrement...' : 'Enregistrer l\'Échantillon'}
        </button>
      </form>
    </div>
  );
};

export default SampleForm;