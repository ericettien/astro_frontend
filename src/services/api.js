import axios from 'axios';

const API_BASE_URL = 'http://localhost:8090/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const storageAPI = {
  // Récupérer les types d'échantillons
  getSampleTypes: () => api.get('/storage/sample-types'),

  // Récupérer TOUS les réfrigérateurs (storage units)
  getStorageUnits: () => api.get('/storage-unit/all'),

  // Récupérer les étagères par unité de stockage
  getShelvesByStorageUnit: (unitId) => api.get(`/storage/shelves/storage-unit?id=${unitId}`),
  
  // Récupérer les boîtes par étagère
  getBoxesByShelf: (shelfId) => api.get(`/storage/boxes/shelf?id=${shelfId}`),

  // Récupérer les ziplocs par boîte
  getZiplocsByBox: (boxId) => api.get(`/storage/ziplocs/box?id=${boxId}`),


  // Enregistrer un échantillon
  createSample: (sampleData) => api.post('/sample/save', sampleData),

  // Récupérer les zones de stockage
  getStorageAreas: () => api.get('/storage/storage-areas'),
  
  // Récupérer les unités de stockage par zone
  getStorageUnitsByArea: (areaId) => api.get(`/storage/storage-units/area?id=${areaId}`),
 
};