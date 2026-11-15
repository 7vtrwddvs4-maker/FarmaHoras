/**
 * ARCHIVO: js/services.js
 * Contiene los motores de reglas de negocio:
 * 1. HolidayService (Feriados oficiales de Chile con motivo exacto)
 * 2. RutValidator (Formateo y algoritmo Módulo 11)
 * 3. TimeEngine (Segmentación minuto a minuto con cruce de medianoche)
 * 4. AuthAndAnnualService (Cuentas con PIN de 4 dígitos, Modo Invitado y Acumulado Anual)
 */

const HolidayService = (() => {
  const FIXED_NAMED_HOLIDAYS = {
    '01-01': 'Año Nuevo',
    '05-01': 'Día Nacional del Trabajo',
    '05-21': 'Día de las Glorias Navales',
    '07-16': 'Día de la Virgen del Carmen',
    '08-15': 'Asunción de la Virgen',
    '09-18': 'Independencia Nacional',
    '09-19': 'Día de las Glorias del Ejército',
    '10-31': 'Día de las Iglesias Evangélicas',
    '11-01': 'Día de Todos los Santos',
    '12-08': 'Inmaculada Concepción',
    '12-25': 'Navidad'
  };

  const MOVABLE_NAMED_HOLIDAYS = {
    2025: {
      '2025-04-18': 'Viernes Santo',
      '2025-04-19': 'Sábado Santo',
      '2025-06-20': 'Día Nacional de los Pueblos Indígenas',
      '2025-06-29': 'San Pedro y San Pablo',
      '2025-10-12': 'Encuentro de Dos Mundos'
    },
    2026: {
      '2026-04-03': 'Viernes Santo',
      '2026-04-04': 'Sábado Santo',
      '2026-06-21': 'Día Nacional de los Pueblos Indígenas',
      '2026-06-29': 'San Pedro y San Pablo',
      '2026-09-17': 'Feriado Adicional Fiestas Patrias',
      '2026-10-12': 'Encuentro de Dos Mundos'
    },
    2027: {
      '2027-03-26': 'Viernes Santo',
      '2027-03-27': 'Sábado Santo',
      '2027-06-21': 'Día Nacional de los Pueblos Indígenas',
      '2027-06-28': 'San Pedro y San Pablo',
      '2027-10-11': 'Encuentro de Dos Mundos'
    }
  };

  const activeHolidays = new Map();

  const formatISO = (year, monthIndex, day) => {
    const m = String(monthIndex + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const loadYear = async (year) => {
    Object.entries(FIXED_NAMED_HOLIDAYS).forEach(([mmdd, name]) => {
      activeHolidays.set(`${year}-${mmdd}`, name);
    });

    if (MOVABLE_NAMED_HOLIDAYS[year]) {
      Object.entries(MOVABLE_NAMED_HOLIDAYS[year]).forEach(([iso, name]) => {
        activeHolidays.set(iso, name);
      });
    }

    const nextYear = Number(year) + 1;
    activeHolidays.set(`${nextYear}-01-01`, 'Año Nuevo');

    try {
      const response = await fetch(`https://apis.digital.gob.cl/fl/feriados/${year}`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          data.forEach(item => {
            if (item.fecha && item.nombre) {
              activeHolidays.set(item.fecha, item.nombre);
            }
          });
        }
      }
    } catch (_) {
      // Mantiene diccionario local si no hay conexión a internet
    }
  };

  const getHolidayName = (dateObj) => {
    const iso = formatISO(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    return activeHolidays.get(iso) || null;
  };

  const isHoliday = (dateObj) => Boolean(getHolidayName(dateObj));

  const toggleCustomHoliday = (year, monthIndex, day) => {
    const iso = formatISO(year, monthIndex, day);
    if (activeHolidays.has(iso)) {
      activeHolidays.delete(iso);
    } else {
      activeHolidays.set(iso, 'Feriado Local / Institucional');
    }
  };

  return { loadYear, isHoliday, getHolidayName, toggleCustomHoliday, formatISO };
})();


const RutValidator = (() => {
  const clean = (raw) => raw.replace(/[^0-9kK]/g, '').toUpperCase();

  const format = (raw) => {
    const cleaned = clean(raw);
    if (cleaned.length <= 1) return cleaned;
    const body = cleaned.slice(0, -1);
    const dv = cleaned.slice(-1);
    const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${formattedBody}-${dv}`;
  };

  const validate = (raw) => {
    const cleaned = clean(raw);
    if (cleaned.length < 8) return false;

    const body = cleaned.slice(0, -1);
    const dv = cleaned.slice(-1);

    let sum = 0;
    let multiplier = 2;

    for (let i = body.length - 1; i >= 0; i--) {
      sum += parseInt(body.charAt(i), 10) * multiplier;
      multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }

    const mod = 11 - (sum % 11);
    const expectedDv = mod === 11 ? '0' : mod === 10 ? 'K' : String(mod);

    return dv === expectedDv;
  };

  return { clean, format, validate };
})();


const TimeEngine = (() => {
  const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

  const isValidTime = (str) => TIME_REGEX.test(str);

  const toMinutes = (str) => {
    const [hh, mm] = str.split(':').map(Number);
    return (hh * 60) + mm;
  };

  const minutesToHHMM = (totalMinutes) => {
    const hh = Math.floor(totalMinutes / 60);
    const mm = totalMinutes % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  const isRedDay = (dateObj) => {
    const dow = dateObj.getDay();
    return dow === 0 || dow === 6 || HolidayService.isHoliday(dateObj);
  };

  const calculateShift = (year, monthIndex, dayNumber, startStr, endStr) => {
    if (!isValidTime(startStr) || !isValidTime(endStr)) {
      return { blueMinutes: 0, redMinutes: 0, crossedMidnight: false, valid: false };
    }

    const startMin = toMinutes(startStr);
    const endMin = toMinutes(endStr);

    if (startMin === endMin) {
      return { blueMinutes: 0, redMinutes: 0, crossedMidnight: false, valid: true };
    }

    const crossedMidnight = endMin < startMin;
    const duration = crossedMidnight ? (1440 - startMin) + endMin : (endMin - startMin);

    let blueMinutes = 0;
    let redMinutes = 0;

    for (let m = 0; m < duration; m++) {
      const absoluteMin = startMin + m;
      const dayOffset = Math.floor(absoluteMin / 1440);
      const minuteOfDay = absoluteMin % 1440;

      const currentDate = new Date(year, monthIndex, dayNumber + dayOffset);

      if (isRedDay(currentDate)) {
        redMinutes++;
      } else {
        if (minuteOfDay >= 420 && minuteOfDay < 1260) {
          blueMinutes++;
        } else {
          redMinutes++;
        }
      }
    }

    return { blueMinutes, redMinutes, crossedMidnight, valid: true };
  };

  return { isValidTime, minutesToHHMM, isRedDay, calculateShift };
})();


const AuthAndAnnualService = (() => {
  let currentSession = {
    isGuest: true,
    user: null
  };

  const getUsers = () => DatabaseAdapter.fetchUsers();

  const registerUser = (nombre, pin1, pin2) => {
    const cleanName = nombre.trim();
    if (cleanName.length < 3) {
      throw new Error('Debes escribir el nombre del funcionario (mínimo 3 caracteres).');
    }
    if (!/^\d{4}$/.test(pin1)) {
      throw new Error('El PIN debe contener exactamente 4 números.');
    }
    if (pin1 !== pin2) {
      throw new Error('Los dos PIN ingresados no coinciden. Verifícalos.');
    }

    const users = getUsers();
    const exists = users.some(u => u.nombre.toLowerCase() === cleanName.toLowerCase());
    if (exists) {
      throw new Error('Ya existe una cuenta registrada con ese nombre.');
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      nombre: cleanName,
      pin: pin1,
      perfil: {
        rut: '',
        estamento: 'TÉCNICO',
        grado: 15,
        unidad: 'FARMACIA',
        cargo: 'TENS DE FARMACIA'
      },
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    DatabaseAdapter.persistUsers(users);

    currentSession = { isGuest: false, user: newUser };
    return newUser;
  };

  const loginUser = (userId, pin) => {
    const users = getUsers();
    const found = users.find(u => u.id === userId);
    if (!found) {
      throw new Error('Selecciona una cuenta válida.');
    }
    if (found.pin !== pin) {
      throw new Error('PIN incorrecto. Inténtalo nuevamente.');
    }
    currentSession = { isGuest: false, user: found };
    return found;
  };

  const enterGuestMode = () => {
    currentSession = { isGuest: true, user: null };
    return currentSession;
  };

  const getSession = () => currentSession;

  const saveUserMonthRecord = (year, monthIndex, funcionarioData, turnos, totalBlueMin, totalRedMin) => {
    if (currentSession.isGuest || !currentSession.user) return;

    const users = getUsers();
    const idx = users.findIndex(u => u.id === currentSession.user.id);
    if (idx !== -1) {
      users[idx].perfil = {
        rut: funcionarioData.rut,
        estamento: funcionarioData.estamento,
        grado: funcionarioData.grado,
        unidad: funcionarioData.unidad,
        cargo: funcionarioData.cargo
      };
      users[idx].nombre = funcionarioData.nombre || users[idx].nombre;
      currentSession.user = users[idx];
      DatabaseAdapter.persistUsers(users);
    }

    const recordKey = `${currentSession.user.id}_${year}_${monthIndex}`;
    const recordPayload = {
      userId: currentSession.user.id,
      year: Number(year),
      monthIndex: Number(monthIndex),
      turnos,
      totalBlueMin,
      totalRedMin,
      updatedAt: new Date().toISOString()
    };

    DatabaseAdapter.persistMonthlyRecord(recordKey, recordPayload);
  };

  const getUserMonthRecord = (year, monthIndex) => {
    if (currentSession.isGuest || !currentSession.user) return null;
    const records = DatabaseAdapter.fetchAllMonthlyRecords();
    const recordKey = `${currentSession.user.id}_${year}_${monthIndex}`;
    return records[recordKey] || null;
  };

  const getAnnualSummary = (year) => {
    let annualBlueMin = 0;
    let annualRedMin = 0;
    let annualShifts = 0;
    const monthsWithData = new Set();

    if (!currentSession.isGuest && currentSession.user) {
      const records = DatabaseAdapter.fetchAllMonthlyRecords();
      for (let m = 0; m < 12; m++) {
        const key = `${currentSession.user.id}_${year}_${m}`;
        const rec = records[key];
        if (rec) {
          const b = rec.totalBlueMin || 0;
          const r = rec.totalRedMin || 0;
          annualBlueMin += b;
          annualRedMin += r;
          const validShifts = (rec.turnos || []).filter(t => (t.minutosAzules > 0 || t.minutosRojas > 0)).length;
          annualShifts += validShifts;
          if (b > 0 || r > 0 || (rec.turnos && rec.turnos.length > 0)) {
            monthsWithData.add(m);
          }
        }
      }
    }

    return {
      annualBlueMin,
      annualRedMin,
      annualTotalMin: annualBlueMin + annualRedMin,
      annualShifts,
      monthsWithData
    };
  };

  return {
    getUsers,
    registerUser,
    loginUser,
    enterGuestMode,
    getSession,
    saveUserMonthRecord,
    getUserMonthRecord,
    getAnnualSummary
  };
})();