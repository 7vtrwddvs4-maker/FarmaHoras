/**
 * ARCHIVO: js/firebase-config.js
 * Adaptador de Base de Datos conectado a Firebase Firestore (SDK v10.5.0).
 * CUMPLIMIENTO LEY DE PROTECCIÓN DE DATOS: El RUT jamás se transmite ni almacena en Firestore.
 */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAu-UgVo86pK2p7_gXm_sMpRMLHPu4Ffhg",
  authDomain: "farmahoras-hep.firebaseapp.com",
  projectId: "farmahoras-hep",
  storageBucket: "farmahoras-hep.firebasestorage.app",
  messagingSenderId: "744888631425",
  appId: "1:744888631425:web:d27f832bfc3f709b870d80"
};

const DatabaseAdapter = (() => {
  const USERS_COLLECTION_KEY = 'farmacia_he_users_v4';
  const RECORDS_COLLECTION_KEY = 'farmacia_he_records_v4';

  const FIRESTORE_USERS_COL = 'he_funcionarios';
  const FIRESTORE_RECORDS_COL = 'he_planillas';

  let sdkInstance = null;
  let initPromise = null;
  let syncTimers = {};

  // Sanitizador estricto: elimina cualquier campo RUT antes de guardar
  const stripRutFromUser = (userObj) => {
    const copy = JSON.parse(JSON.stringify(userObj));
    delete copy.rut;
    if (copy.perfil) {
      delete copy.perfil.rut;
    }
    return copy;
  };

  const updateCloudBadge = (text, isOnline) => {
    const el = document.getElementById('sessionSaveInfo');
    if (el) {
      el.textContent = text;
      el.style.color = isOnline ? 'var(--accent-green)' : '#ff5252';
    }
  };

  const ensureFirebaseReady = async () => {
    if (sdkInstance) return sdkInstance;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const [{ initializeApp }, { getFirestore, collection, doc, getDocs, setDoc }] = await Promise.all([
          import("https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js"),
          import("https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js")
        ]);

        const app = initializeApp(FIREBASE_CONFIG);
        const db = getFirestore(app);
        sdkInstance = { db, collection, doc, getDocs, setDoc };
        return sdkInstance;
      } catch (err) {
        console.error("Error cargando SDK de Firebase:", err);
        updateCloudBadge("Modo Local Activo", false);
        return null;
      }
    })();

    return initPromise;
  };

  const syncFromCloud = async () => {
    const sdk = await ensureFirebaseReady();
    if (!sdk) return false;

    try {
      const usersSnap = await sdk.getDocs(sdk.collection(sdk.db, FIRESTORE_USERS_COL));
      if (!usersSnap.empty) {
        const cloudUsers = [];
        usersSnap.forEach(docSnap => cloudUsers.push(stripRutFromUser(docSnap.data())));
        localStorage.setItem(USERS_COLLECTION_KEY, JSON.stringify(cloudUsers));
      }

      const recordsSnap = await sdk.getDocs(sdk.collection(sdk.db, FIRESTORE_RECORDS_COL));
      if (!recordsSnap.empty) {
        const cloudRecords = {};
        recordsSnap.forEach(docSnap => {
          const data = docSnap.data();
          delete data.rut;
          cloudRecords[docSnap.id] = data;
        });
        localStorage.setItem(RECORDS_COLLECTION_KEY, JSON.stringify(cloudRecords));
      }

      updateCloudBadge('Nube Firestore Conectada', true);
      return true;
    } catch (error) {
      console.warn('Usando respaldo local:', error);
      updateCloudBadge('Respaldo Local Activo', false);
      return false;
    }
  };

  const fetchUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_COLLECTION_KEY)) || [];
    } catch (_) {
      return [];
    }
  };

  const persistUsers = async (usersArray, targetUser = null) => {
    const sanitizedArray = usersArray.map(stripRutFromUser);
    localStorage.setItem(USERS_COLLECTION_KEY, JSON.stringify(sanitizedArray));

    const sdk = await ensureFirebaseReady();
    if (!sdk) return;

    try {
      const listToSync = targetUser ? [stripRutFromUser(targetUser)] : sanitizedArray;
      for (const u of listToSync) {
        await sdk.setDoc(sdk.doc(sdk.db, FIRESTORE_USERS_COL, u.id), u, { merge: true });
      }
      updateCloudBadge('Cuenta Sincronizada (Sin RUT)', true);
    } catch (error) {
      console.error('Error guardando usuario en Firestore:', error);
      updateCloudBadge('Guardado en Memoria Local', false);
    }
  };

  const fetchAllMonthlyRecords = () => {
    try {
      return JSON.parse(localStorage.getItem(RECORDS_COLLECTION_KEY)) || {};
    } catch (_) {
      return {};
    }
  };

  const persistMonthlyRecord = (recordKey, recordPayload) => {
    const cleanPayload = { ...recordPayload };
    delete cleanPayload.rut;

    const allRecords = fetchAllMonthlyRecords();
    allRecords[recordKey] = cleanPayload;
    localStorage.setItem(RECORDS_COLLECTION_KEY, JSON.stringify(allRecords));

    updateCloudBadge('Sincronizando con nube...', true);

    clearTimeout(syncTimers[recordKey]);
    syncTimers[recordKey] = setTimeout(async () => {
      const sdk = await ensureFirebaseReady();
      if (!sdk) return;
      try {
        await sdk.setDoc(sdk.doc(sdk.db, FIRESTORE_RECORDS_COL, recordKey), cleanPayload, { merge: true });
        updateCloudBadge('Planilla Guardada en Firestore', true);
      } catch (error) {
        console.error('Error guardando planilla en Firestore:', error);
        updateCloudBadge('Guardado en Memoria Local', false);
      }
    }, 600);
  };

  return {
    syncFromCloud,
    fetchUsers,
    persistUsers,
    fetchAllMonthlyRecords,
    persistMonthlyRecord
  };
})();