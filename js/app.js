/**
 * ARCHIVO: js/app.js
 * Controlador principal de Interfaz de Usuario, Autocompletado Inteligente 09:30 y Calculadora Flotante.
 */

const UIController = (() => {
  const DAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  let isRenderingTable = false;
  let adderBlocks = [];

  const dom = {
    authModal: document.getElementById('authModal'),
    tabLoginBtn: document.getElementById('tabLoginBtn'),
    tabRegisterBtn: document.getElementById('tabRegisterBtn'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    loginUserSelect: document.getElementById('loginUserSelect'),
    loginPin: document.getElementById('loginPin'),
    regName: document.getElementById('regName'),
    regPin1: document.getElementById('regPin1'),
    regPin2: document.getElementById('regPin2'),
    pinMatchFeedback: document.getElementById('pinMatchFeedback'),
    authAlert: document.getElementById('authAlert'),
    btnGuestMode: document.getElementById('btnGuestMode'),
    btnPrintBlankLogin: document.getElementById('btnPrintBlankLogin'),

    sessionUserName: document.getElementById('sessionUserName'),
    sessionSaveInfo: document.getElementById('sessionSaveInfo'),
    btnSwitchAccount: document.getElementById('btnSwitchAccount'),
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    themeIcon: document.getElementById('theme-icon'),
    btnPrintTop: document.getElementById('btnPrintTop'),

    annualBlueHHMM: document.getElementById('annualBlueHHMM'),
    annualBlueDec: document.getElementById('annualBlueDec'),
    annualRedHHMM: document.getElementById('annualRedHHMM'),
    annualRedDec: document.getElementById('annualRedDec'),
    annualTotalHHMM: document.getElementById('annualTotalHHMM'),
    annualTotalShifts: document.getElementById('annualTotalShifts'),
    annualMonthsBar: document.getElementById('annualMonthsBar'),

    empNombre: document.getElementById('empNombre'),
    empRut: document.getElementById('empRut'),
    empEstamento: document.getElementById('empEstamento'),
    empGrado: document.getElementById('empGrado'),
    empMes: document.getElementById('empMes'),
    empAnio: document.getElementById('empAnio'),
    empUnidad: document.getElementById('empUnidad'),
    empCargo: document.getElementById('empCargo'),
    scrollWrapper: document.getElementById('contenedor-scroll-grilla'),
    tbody: document.getElementById('overtimeTbody'),
    totalBlueHHMM: document.getElementById('totalBlueHHMM'),
    totalRedHHMM: document.getElementById('totalRedHHMM'),
    totalShiftsCount: document.getElementById('totalShiftsCount'),

    sigEmployeeSummary: document.getElementById('sigEmployeeSummary'),
    btnPrint: document.getElementById('btnPrint'),
    btnPrintBlankBottom: document.getElementById('btnPrintBlankBottom'),
    btnClearMonth: document.getElementById('btnClearMonth'),

    // Calculadora Flotante
    btnCalculadora: document.getElementById('btnCalculadora'),
    modalCalcOverlay: document.getElementById('modalCalcOverlay'),
    btnCloseCalcModal: document.getElementById('btnCloseCalcModal'),
    tabCalcMoneyBtn: document.getElementById('tabCalcMoneyBtn'),
    tabCalcSimBtn: document.getElementById('tabCalcSimBtn'),
    calcTabMoney: document.getElementById('calcTabMoney'),
    calcTabSim: document.getElementById('calcTabSim'),

    calcSueldoBase: document.getElementById('calcSueldoBase'),
    btnCalcFromBase: document.getElementById('btnCalcFromBase'),
    valHoraAzul: document.getElementById('valHoraAzul'),
    valHoraRoja: document.getElementById('valHoraRoja'),
    calcCustomBlueHHMM: document.getElementById('calcCustomBlueHHMM'),
    calcCustomRedHHMM: document.getElementById('calcCustomRedHHMM'),
    btnSyncPlanillaHours: document.getElementById('btnSyncPlanillaHours'),
    decBlue: document.getElementById('decBlue'),
    decRed: document.getElementById('decRed'),
    moneyBlue: document.getElementById('moneyBlue'),
    moneyRed: document.getElementById('moneyRed'),
    moneyTotal: document.getElementById('moneyTotal'),

    simDayType: document.getElementById('simDayType'),
    simStart: document.getElementById('simStart'),
    simEnd: document.getElementById('simEnd'),
    simResBlue: document.getElementById('simResBlue'),
    simResRed: document.getElementById('simResRed'),
    simResMoney: document.getElementById('simResMoney'),

    adderInputHHMM: document.getElementById('adderInputHHMM'),
    btnAddHourBlock: document.getElementById('btnAddHourBlock'),
    btnResetAdder: document.getElementById('btnResetAdder'),
    adderTotalHHMM: document.getElementById('adderTotalHHMM'),
    adderTotalDec: document.getElementById('adderTotalDec'),
    adderHistoryChips: document.getElementById('adderHistoryChips')
  };

  const initDefaultPeriod = () => {
    const now = new Date();
    dom.empMes.value = String(now.getMonth());
    dom.empAnio.value = String(now.getFullYear());
  };

  const setupTheme = () => {
    const savedTheme = localStorage.getItem('farmahoras_theme') || 'dark';
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
      dom.themeIcon.textContent = 'dark_mode';
    }
    dom.btnThemeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      dom.themeIcon.textContent = isLight ? 'dark_mode' : 'light_mode';
      localStorage.setItem('farmahoras_theme', isLight ? 'light' : 'dark');
    });
  };

  // Impresión de Plantilla en Blanco (Limpia horas y datos de cualquier otro usuario)
  const printBlankTemplate = () => {
    document.body.classList.add('modo-plantilla-blanca');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('modo-plantilla-blanca');
    }, 600);
  };

  // ==========================================================================
  // 7. MOTOR INTELIGENTE DE MÁSCARA DE TIEMPO (Ej: "9:30" o "930" -> "09:30")
  // ==========================================================================
  const handleTimeMask = (e) => {
    const input = e.target;
    const raw = input.value;

    // Permitir borrar con Backspace sin atrapar el cursor en los dos puntos
    if (e.inputType === 'deleteContentBackward') {
      input.classList.remove('is-invalid');
      return;
    }

    // Caso 1: El usuario escribió un dígito seguido de ":" (ej: "9:" o "8:30") -> autocompleta "09:"
    if (/^\d:/.test(raw)) {
      const restDigits = raw.slice(2).replace(/\D/g, '').slice(0, 2);
      input.value = `0${raw[0]}:${restDigits}`;
    } else {
      let digits = raw.replace(/\D/g, '').slice(0, 4);

      if (digits.length > 0) {
        const firstDigit = parseInt(digits[0], 10);

        // Si empieza con 3..9 (ej: 930), jamás puede ser hora 30..99 -> anteponer '0' automáticamente
        if (firstDigit >= 3 && digits.length >= 2) {
          digits = ('0' + digits).slice(0, 4);
        }
        // Si empieza con 2 y el segundo dígito es 4..9 (ej: 245 -> 02:45), tampoco existe hora 24..29
        else if (firstDigit === 2 && digits.length >= 2 && parseInt(digits[1], 10) >= 4) {
          digits = ('0' + digits).slice(0, 4);
        }
      }

      if (digits.length >= 3) {
        input.value = `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
      } else {
        input.value = digits;
      }
    }

    // Validar rango 00:00 a 23:59
    const cleanDigits = input.value.replace(/\D/g, '');
    const hh = cleanDigits.length >= 2 ? parseInt(cleanDigits.slice(0, 2), 10) : 0;
    const mm = cleanDigits.length >= 3 ? parseInt(cleanDigits.slice(2), 10) : 0;

    if (hh > 23 || mm > 59) {
      input.classList.add('is-invalid');
    } else {
      input.classList.remove('is-invalid');
    }
  };

  // Al salir del campo o presionar ENTER, normalizar formatos cortos (ej: "9" -> "09:00", "930" -> "09:30")
  const handleTimeBlur = (e) => {
    const input = e.target;
    const raw = input.value.trim();

    if (!raw) {
      input.value = '';
      input.classList.remove('is-invalid');
      return;
    }

    if (/^\d:\d{1,2}$/.test(raw)) {
      const [h, m] = raw.split(':');
      input.value = `0${h}:${m.padEnd(2, '0')}`;
    } else {
      const digits = raw.replace(/\D/g, '');
      if (digits.length === 1) {
        input.value = `0${digits}:00`;
      } else if (digits.length === 2) {
        const num = parseInt(digits, 10);
        input.value = num <= 23 ? `${digits}:00` : `0${digits[0]}:${digits[1]}0`;
      } else if (digits.length === 3) {
        input.value = `0${digits[0]}:${digits.slice(1)}`;
      } else if (digits.length === 4) {
        input.value = `${digits.slice(0, 2)}:${digits.slice(2)}`;
      }
    }

    if (input.value && !TimeEngine.isValidTime(input.value)) {
      input.classList.add('is-invalid');
    } else {
      input.classList.remove('is-invalid');
    }
  };

  // ==========================================================================
  // MODAL DE AUTENTICACIÓN
  // ==========================================================================
  const showAuthAlert = (msg) => {
    dom.authAlert.textContent = msg;
    dom.authAlert.classList.remove('d-none');
  };

  const hideAuthAlert = () => {
    dom.authAlert.classList.add('d-none');
  };

  const switchAuthTab = (mode) => {
    hideAuthAlert();
    if (mode === 'login') {
      dom.loginForm.classList.remove('d-none');
      dom.registerForm.classList.add('d-none');
      populateUserSelect();
    } else {
      dom.registerForm.classList.remove('d-none');
      dom.loginForm.classList.add('d-none');
      dom.regName.focus();
    }
  };

  const populateUserSelect = () => {
    const users = AuthAndAnnualService.getUsers();
    dom.loginUserSelect.innerHTML = '';

    if (users.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Sin cuentas aún (Cree una cuenta abajo)';
      dom.loginUserSelect.appendChild(opt);
      return;
    }

    users.forEach(u => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = u.nombre;
      dom.loginUserSelect.appendChild(opt);
    });
  };

  const validatePinMatchLive = () => {
    const p1 = dom.regPin1.value;
    const p2 = dom.regPin2.value;

    if (!p1 && !p2) {
      dom.pinMatchFeedback.style.color = 'var(--text-muted)';
      dom.pinMatchFeedback.textContent = 'Ingrese un PIN de 4 números en ambos campos.';
      return;
    }
    if (p1.length < 4 || p2.length < 4) {
      dom.pinMatchFeedback.style.color = '#ffc107';
      dom.pinMatchFeedback.textContent = 'El PIN debe tener exactamente 4 dígitos.';
      return;
    }
    if (p1 === p2) {
      dom.pinMatchFeedback.style.color = 'var(--accent-green)';
      dom.pinMatchFeedback.textContent = '✓ Los PIN de 4 dígitos coinciden.';
    } else {
      dom.pinMatchFeedback.style.color = 'var(--accent-red)';
      dom.pinMatchFeedback.textContent = '✗ Los PIN ingresados no coinciden.';
    }
  };

  const applySessionToUI = async () => {
    const session = AuthAndAnnualService.getSession();
    dom.authModal.classList.add('d-none');

    // Limpiar siempre el RUT al cambiar de sesión por privacidad
    dom.empRut.value = '';
    dom.empRut.classList.remove('is-valid', 'is-invalid');

    if (session.isGuest) {
      dom.sessionUserName.textContent = 'Modo Invitado';
      dom.sessionSaveInfo.textContent = 'Sesión Temporal';
      dom.empNombre.value = '';
    } else {
      const u = session.user;
      dom.sessionUserName.textContent = u.nombre;
      dom.sessionSaveInfo.textContent = 'Cuenta Anual Sincronizada';

      dom.empNombre.value = u.nombre;
      dom.empEstamento.value = u.perfil?.estamento || 'TÉCNICO';
      dom.empGrado.value = u.perfil?.grado || 15;
      dom.empUnidad.value = u.perfil?.unidad || 'FARMACIA';
      dom.empCargo.value = u.perfil?.cargo || 'TENS DE FARMACIA';
    }

    updateSignatureFooter();
    await renderMonthTable();
  };

  const setupAuthEvents = () => {
    dom.tabLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchAuthTab('login');
    });
    dom.tabRegisterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchAuthTab('register');
    });

    [dom.loginPin, dom.regPin1, dom.regPin2].forEach(pinInput => {
      pinInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
      });
    });

    dom.regPin1.addEventListener('input', validatePinMatchLive);
    dom.regPin2.addEventListener('input', validatePinMatchLive);

    dom.registerForm.addEventListener('submit', async () => {
      hideAuthAlert();
      try {
        await AuthAndAnnualService.registerUser(dom.regName.value, dom.regPin1.value, dom.regPin2.value);
        dom.regName.value = '';
        dom.regPin1.value = '';
        dom.regPin2.value = '';
        await applySessionToUI();
      } catch (err) {
        showAuthAlert(err.message);
      }
    });

    dom.loginForm.addEventListener('submit', async () => {
      hideAuthAlert();
      try {
        AuthAndAnnualService.loginUser(dom.loginUserSelect.value, dom.loginPin.value);
        dom.loginPin.value = '';
        await applySessionToUI();
      } catch (err) {
        showAuthAlert(err.message);
      }
    });

    dom.btnGuestMode.addEventListener('click', async (e) => {
      e.preventDefault();
      AuthAndAnnualService.enterGuestMode();
      await applySessionToUI();
    });

    dom.btnSwitchAccount.addEventListener('click', () => {
      populateUserSelect();
      const users = AuthAndAnnualService.getUsers();
      switchAuthTab(users.length > 0 ? 'login' : 'register');
      dom.authModal.classList.remove('d-none');
    });

    dom.btnPrintBlankLogin.addEventListener('click', printBlankTemplate);
    dom.btnPrintBlankBottom.addEventListener('click', printBlankTemplate);
  };

  // ==========================================================================
  // TABLA MENSUAL Y SCROLL INTERNO
  // ==========================================================================
  const createRowElement = (year, monthIndex, dayNumber, isClone = false, savedData = null) => {
    const dateObj = new Date(year, monthIndex, dayNumber);
    const dayName = DAYS_ES[dateObj.getDay()];
    const isRed = TimeEngine.isRedDay(dateObj);
    const holidayName = HolidayService.getHolidayName(dateObj);

    const tr = document.createElement('tr');
    tr.dataset.day = dayNumber;
    tr.dataset.isClone = isClone ? 'true' : 'false';
    if (isRed) tr.classList.add('table-danger');
    if (isClone) tr.classList.add('cloned-row');

    const startVal = savedData?.horaInicio || '';
    const endVal = savedData?.horaTermino || '';
    const obsVal = savedData?.observacion || '';

    tr.innerHTML = `
      <td>
        <span class="day-badge" title="Clic para activar/desactivar feriado local en este día">
          ${dayNumber}${isClone ? ' <small style="color:var(--accent-blue);">(2)</small>' : ''}
        </span>
      </td>
      <td>
        <div class="day-cell-content">
          <span>${dayName}</span>
          ${holidayName ? `<span class="holiday-tag" title="Feriado: ${holidayName}">Feriado: ${holidayName}</span>` : ''}
        </div>
      </td>
      <td>
        <input type="text" maxlength="5" inputmode="numeric" placeholder="HH:MM" value="${startVal}"
          class="time-input start-time nav-table-input" autocomplete="off">
      </td>
      <td>
        <input type="text" maxlength="5" inputmode="numeric" placeholder="HH:MM" value="${endVal}"
          class="time-input end-time nav-table-input" autocomplete="off">
      </td>
      <td class="calc-cell-blue row-blue" data-minutes="0">00:00</td>
      <td class="calc-cell-red row-red" data-minutes="0">00:00</td>
      <td>
        <div style="display:flex; align-items:center; gap:4px;">
          <input type="text" class="obs-input nav-table-input" value="${obsVal}"
            placeholder="${holidayName ? 'Feriado (' + holidayName + ')' : 'Motivo / contingencia...'}">
          <span class="badge-cross-midnight d-none" title="Cruza medianoche al día siguiente">+1d</span>
        </div>
      </td>
      <td class="no-print">
        ${!isClone
          ? `<button type="button" class="btn-row-action btn-clone" title="Agregar doblete en día ${dayNumber}">+</button>`
          : `<button type="button" class="btn-row-action btn-remove" title="Eliminar fila clonada">&minus;</button>`
        }
      </td>
    `;

    attachRowEvents(tr);
    return tr;
  };

  const renderMonthTable = async () => {
    isRenderingTable = true;
    const year = parseInt(dom.empAnio.value, 10) || new Date().getFullYear();
    const monthIndex = parseInt(dom.empMes.value, 10) || 0;

    await HolidayService.loadYear(year);

    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    dom.tbody.innerHTML = '';

    const savedMonth = AuthAndAnnualService.getUserMonthRecord(year, monthIndex);
    const savedTurnos = savedMonth?.turnos || [];

    const fragment = document.createDocumentFragment();
    for (let d = 1; d <= daysInMonth; d++) {
      const dayTurnos = savedTurnos.filter(t => Number(t.dia) === d);
      const primaryTurno = dayTurnos.find(t => !t.esDoblete) || null;
      fragment.appendChild(createRowElement(year, monthIndex, d, false, primaryTurno));

      const cloneTurnos = dayTurnos.filter(t => t.esDoblete);
      cloneTurnos.forEach(cloneData => {
        fragment.appendChild(createRowElement(year, monthIndex, d, true, cloneData));
      });
    }

    dom.tbody.appendChild(fragment);
    if (dom.scrollWrapper) dom.scrollWrapper.scrollTop = 0;

    isRenderingTable = false;
    recalculateAll(false);
    updateAnnualDashboardUI();
  };

  const refreshRowStyles = () => {
    const year = parseInt(dom.empAnio.value, 10);
    const monthIndex = parseInt(dom.empMes.value, 10);

    dom.tbody.querySelectorAll('tr').forEach(tr => {
      const day = parseInt(tr.dataset.day, 10);
      const dateObj = new Date(year, monthIndex, day);
      const isRed = TimeEngine.isRedDay(dateObj);
      const holidayName = HolidayService.getHolidayName(dateObj);
      const dayName = DAYS_ES[dateObj.getDay()];

      tr.classList.toggle('table-danger', isRed);
      const dayNameCell = tr.children[1];
      dayNameCell.innerHTML = `
        <div class="day-cell-content">
          <span>${dayName}</span>
          ${holidayName ? `<span class="holiday-tag" title="Feriado: ${holidayName}">Feriado: ${holidayName}</span>` : ''}
        </div>
      `;
      const obsInput = tr.querySelector('.obs-input');
      if (obsInput) {
        obsInput.placeholder = holidayName ? `Feriado (${holidayName})` : 'Motivo / contingencia...';
      }
    });
  };

  const evaluateRow = (tr) => {
    const year = parseInt(dom.empAnio.value, 10);
    const monthIndex = parseInt(dom.empMes.value, 10);
    const day = parseInt(tr.dataset.day, 10);

    const startInput = tr.querySelector('.start-time');
    const endInput = tr.querySelector('.end-time');
    const blueCell = tr.querySelector('.row-blue');
    const redCell = tr.querySelector('.row-red');
    const badgeMidnight = tr.querySelector('.badge-cross-midnight');

    const startVal = startInput.value.trim();
    const endVal = endInput.value.trim();

    const result = TimeEngine.calculateShift(year, monthIndex, day, startVal, endVal);

    blueCell.dataset.minutes = result.blueMinutes;
    redCell.dataset.minutes = result.redMinutes;

    blueCell.textContent = TimeEngine.minutesToHHMM(result.blueMinutes);
    redCell.textContent = TimeEngine.minutesToHHMM(result.redMinutes);

    badgeMidnight.classList.toggle('d-none', !result.crossedMidnight);
  };

  const recalculateAll = (persistToAccount = true) => {
    if (isRenderingTable) return;

    let totalBlueMin = 0;
    let totalRedMin = 0;
    let shiftsCount = 0;

    dom.tbody.querySelectorAll('tr').forEach(tr => {
      evaluateRow(tr);
      const b = parseInt(tr.querySelector('.row-blue').dataset.minutes, 10) || 0;
      const r = parseInt(tr.querySelector('.row-red').dataset.minutes, 10) || 0;
      totalBlueMin += b;
      totalRedMin += r;
      if (b > 0 || r > 0) shiftsCount++;
    });

    const blueHHMM = TimeEngine.minutesToHHMM(totalBlueMin);
    const redHHMM = TimeEngine.minutesToHHMM(totalRedMin);

    dom.totalBlueHHMM.textContent = blueHHMM;
    dom.totalRedHHMM.textContent = redHHMM;
    dom.totalShiftsCount.textContent = `${shiftsCount} ${shiftsCount === 1 ? 'turno registrado en el mes' : 'turnos registrados en el mes'}`;

    // Sincronizar con la calculadora flotante
    dom.calcCustomBlueHHMM.value = blueHHMM;
    dom.calcCustomRedHHMM.value = redHHMM;
    updateMonetaryCalculatorFromInputs();

    if (persistToAccount) {
      persistCurrentMonthState(totalBlueMin, totalRedMin);
      updateAnnualDashboardUI();
    }
  };

  // ==========================================================================
  // 6. LÓGICA DE LA CALCULADORA FLOTANTE (DINERO Y SIMULADOR DE TURNOS)
  // ==========================================================================
  const updateMonetaryCalculatorFromInputs = () => {
    const rateBlue = parseFloat(dom.valHoraAzul.value) || 0;
    const rateRed = parseFloat(dom.valHoraRoja.value) || 0;

    const blueMin = TimeEngine.hhmmToMinutes(dom.calcCustomBlueHHMM.value);
    const redMin = TimeEngine.hhmmToMinutes(dom.calcCustomRedHHMM.value);

    const decimalBlue = blueMin / 60;
    const decimalRed = redMin / 60;

    const subtotalBlue = Math.round(decimalBlue * rateBlue);
    const subtotalRed = Math.round(decimalRed * rateRed);
    const grandTotal = subtotalBlue + subtotalRed;

    dom.decBlue.textContent = decimalBlue.toFixed(2);
    dom.decRed.textContent = decimalRed.toFixed(2);

    dom.moneyBlue.textContent = `$${subtotalBlue.toLocaleString('es-CL')}`;
    dom.moneyRed.textContent = `$${subtotalRed.toLocaleString('es-CL')}`;
    dom.moneyTotal.textContent = `$${grandTotal.toLocaleString('es-CL')}`;
  };

  const evaluateShiftSimulator = () => {
    const type = dom.simDayType.value;
    const startVal = dom.simStart.value.trim();
    const endVal = dom.simEnd.value.trim();

    // Fechas de referencia en Noviembre 2026:
    // Lunes 2 (hábil->hábil), Viernes 6 (hábil->sábado), Sábado 7 (festivo->festivo), Domingo 8 (festivo->hábil)
    const dayMap = { weekday: 2, friday: 6, weekend: 7, sunday: 8 };
    const refDay = dayMap[type] || 2;

    const res = TimeEngine.calculateShift(2026, 10, refDay, startVal, endVal);
    dom.simResBlue.textContent = TimeEngine.minutesToHHMM(res.blueMinutes);
    dom.simResRed.textContent = TimeEngine.minutesToHHMM(res.redMinutes);

    const rateBlue = parseFloat(dom.valHoraAzul.value) || 0;
    const rateRed = parseFloat(dom.valHoraRoja.value) || 0;
    const money = Math.round((res.blueMinutes / 60) * rateBlue + (res.redMinutes / 60) * rateRed);
    dom.simResMoney.textContent = `$${money.toLocaleString('es-CL')}`;
  };

  const renderAdderBlocks = () => {
    const totalMin = adderBlocks.reduce((acc, item) => acc + item.min, 0);
    dom.adderTotalHHMM.textContent = TimeEngine.minutesToHHMM(totalMin);
    dom.adderTotalDec.textContent = (totalMin / 60).toFixed(2);

    if (adderBlocks.length === 0) {
      dom.adderHistoryChips.textContent = 'Sin bloques sumados aún.';
      return;
    }

    dom.adderHistoryChips.innerHTML = adderBlocks
      .map((b, i) => `<span style="background:rgba(64,196,255,0.15); color:var(--accent-blue); padding:2px 8px; border-radius:6px; font-weight:800;">${i + 1}) ${b.hhmm}</span>`)
      .join(' + ');
  };

  const setupCalculatorEvents = () => {
    dom.btnCalculadora.addEventListener('click', () => {
      dom.modalCalcOverlay.classList.add('show');
      evaluateShiftSimulator();
    });

    dom.btnCloseCalcModal.addEventListener('click', () => {
      dom.modalCalcOverlay.classList.remove('show');
    });

    dom.modalCalcOverlay.addEventListener('click', (e) => {
      if (e.target === dom.modalCalcOverlay) {
        dom.modalCalcOverlay.classList.remove('show');
      }
    });

    dom.tabCalcMoneyBtn.addEventListener('click', () => {
      dom.tabCalcMoneyBtn.classList.add('active');
      dom.tabCalcSimBtn.classList.remove('active');
      dom.calcTabMoney.classList.remove('d-none');
      dom.calcTabSim.classList.add('d-none');
    });

    dom.tabCalcSimBtn.addEventListener('click', () => {
      dom.tabCalcSimBtn.classList.add('active');
      dom.tabCalcMoneyBtn.classList.remove('active');
      dom.calcTabSim.classList.remove('d-none');
      dom.calcTabMoney.classList.add('d-none');
      evaluateShiftSimulator();
    });

    // Calcular tarifas 125% y 150% desde Sueldo Base (Base / 190 hrs legales)
    dom.btnCalcFromBase.addEventListener('click', () => {
      const base = parseFloat(dom.calcSueldoBase.value) || 0;
      if (base > 0) {
        const valorHoraBase = base / 190;
        dom.valHoraAzul.value = Math.round(valorHoraBase * 1.25);
        dom.valHoraRoja.value = Math.round(valorHoraBase * 1.50);
        updateMonetaryCalculatorFromInputs();
        evaluateShiftSimulator();
      }
    });

    [dom.valHoraAzul, dom.valHoraRoja, dom.calcCustomBlueHHMM, dom.calcCustomRedHHMM].forEach(el => {
      el.addEventListener('input', () => {
        updateMonetaryCalculatorFromInputs();
        evaluateShiftSimulator();
      });
    });

    dom.btnSyncPlanillaHours.addEventListener('click', () => {
      dom.calcCustomBlueHHMM.value = dom.totalBlueHHMM.textContent;
      dom.calcCustomRedHHMM.value = dom.totalRedHHMM.textContent;
      updateMonetaryCalculatorFromInputs();
    });

    // Eventos del Simulador de Turnos
    [dom.simStart, dom.simEnd, dom.adderInputHHMM].forEach(inp => {
      inp.addEventListener('input', (e) => {
        handleTimeMask(e);
        evaluateShiftSimulator();
      });
      inp.addEventListener('blur', (e) => {
        handleTimeBlur(e);
        evaluateShiftSimulator();
      });
    });

    dom.simDayType.addEventListener('change', evaluateShiftSimulator);

    // Sumadora rápida de bloques HH:MM
    dom.btnAddHourBlock.addEventListener('click', () => {
      handleTimeBlur({ target: dom.adderInputHHMM });
      const val = dom.adderInputHHMM.value.trim();
      const min = TimeEngine.hhmmToMinutes(val);
      if (min > 0) {
        adderBlocks.push({ hhmm: val, min });
        dom.adderInputHHMM.value = '';
        renderAdderBlocks();
      }
    });

    dom.btnResetAdder.addEventListener('click', () => {
      adderBlocks = [];
      renderAdderBlocks();
    });
  };

  // ==========================================================================
  // PERSISTENCIA (SIN RUT) Y RESUMEN ANUAL
  // ==========================================================================
  const persistCurrentMonthState = (totalBlueMin, totalRedMin) => {
    const year = parseInt(dom.empAnio.value, 10);
    const monthIndex = parseInt(dom.empMes.value, 10);

    const turnos = [];
    dom.tbody.querySelectorAll('tr').forEach(tr => {
      const inicio = tr.querySelector('.start-time').value.trim();
      const termino = tr.querySelector('.end-time').value.trim();
      const obs = tr.querySelector('.obs-input').value.trim();
      const bMin = parseInt(tr.querySelector('.row-blue').dataset.minutes, 10) || 0;
      const rMin = parseInt(tr.querySelector('.row-red').dataset.minutes, 10) || 0;

      if (inicio || termino || obs || tr.dataset.isClone === 'true') {
        turnos.push({
          dia: parseInt(tr.dataset.day, 10),
          esDoblete: tr.dataset.isClone === 'true',
          horaInicio: inicio,
          horaTermino: termino,
          minutosAzules: bMin,
          minutosRojas: rMin,
          observacion: obs
        });
      }
    });

    // No se envía el RUT a la nube
    const funcionarioData = {
      nombre: dom.empNombre.value.trim(),
      estamento: dom.empEstamento.value,
      grado: parseInt(dom.empGrado.value, 10) || 15,
      unidad: dom.empUnidad.value.trim(),
      cargo: dom.empCargo.value
    };

    AuthAndAnnualService.saveUserMonthRecord(year, monthIndex, funcionarioData, turnos, totalBlueMin, totalRedMin);
  };

  const updateAnnualDashboardUI = () => {
    const year = parseInt(dom.empAnio.value, 10);
    const activeMonth = parseInt(dom.empMes.value, 10);
    const session = AuthAndAnnualService.getSession();

    document.querySelectorAll('.lblAnioActual').forEach(el => {
      el.textContent = year;
    });

    let annualSummary;
    if (session.isGuest) {
      let bMin = 0, rMin = 0, sCount = 0;
      dom.tbody.querySelectorAll('tr').forEach(tr => {
        const b = parseInt(tr.querySelector('.row-blue').dataset.minutes, 10) || 0;
        const r = parseInt(tr.querySelector('.row-red').dataset.minutes, 10) || 0;
        bMin += b;
        rMin += r;
        if (b > 0 || r > 0) sCount++;
      });
      annualSummary = {
        annualBlueMin: bMin,
        annualRedMin: rMin,
        annualTotalMin: bMin + rMin,
        annualShifts: sCount,
        monthsWithData: (bMin > 0 || rMin > 0) ? new Set([activeMonth]) : new Set()
      };
    } else {
      annualSummary = AuthAndAnnualService.getAnnualSummary(year);
    }

    dom.annualBlueHHMM.textContent = TimeEngine.minutesToHHMM(annualSummary.annualBlueMin);
    dom.annualBlueDec.textContent = (annualSummary.annualBlueMin / 60).toFixed(1);

    dom.annualRedHHMM.textContent = TimeEngine.minutesToHHMM(annualSummary.annualRedMin);
    dom.annualRedDec.textContent = (annualSummary.annualRedMin / 60).toFixed(1);

    dom.annualTotalHHMM.textContent = TimeEngine.minutesToHHMM(annualSummary.annualTotalMin);
    dom.annualTotalShifts.textContent = `${annualSummary.annualShifts} ${annualSummary.annualShifts === 1 ? 'turno' : 'turnos'}`;

    dom.annualMonthsBar.innerHTML = '';
    MONTHS_SHORT.forEach((mName, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'month-pill';
      if (idx === activeMonth) btn.classList.add('active');
      if (annualSummary.monthsWithData.has(idx)) btn.classList.add('has-data');
      btn.textContent = mName;
      btn.addEventListener('click', () => {
        dom.empMes.value = String(idx);
        renderMonthTable();
      });
      dom.annualMonthsBar.appendChild(btn);
    });
  };

  const attachRowEvents = (tr) => {
    const timeInputs = tr.querySelectorAll('.time-input');
    timeInputs.forEach(input => {
      input.addEventListener('input', (e) => {
        handleTimeMask(e);
        recalculateAll(true);
      });
      input.addEventListener('blur', (e) => {
        handleTimeBlur(e);
        recalculateAll(true);
      });
    });

    const obsInput = tr.querySelector('.obs-input');
    if (obsInput) {
      obsInput.addEventListener('input', () => recalculateAll(true));
    }

    tr.querySelectorAll('.nav-table-input').forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (input.classList.contains('time-input')) {
            handleTimeBlur({ target: input });
          }
          recalculateAll(true);
          const allTableInputs = Array.from(dom.tbody.querySelectorAll('.nav-table-input'));
          const idx = allTableInputs.indexOf(input);
          if (idx !== -1 && idx + 1 < allTableInputs.length) {
            allTableInputs[idx + 1].focus();
            allTableInputs[idx + 1].select?.();
          }
        }
      });
    });

    const dayBadge = tr.querySelector('.day-badge');
    dayBadge.addEventListener('click', () => {
      const year = parseInt(dom.empAnio.value, 10);
      const monthIndex = parseInt(dom.empMes.value, 10);
      const day = parseInt(tr.dataset.day, 10);
      HolidayService.toggleCustomHoliday(year, monthIndex, day);
      refreshRowStyles();
      recalculateAll(true);
    });

    const btnClone = tr.querySelector('.btn-clone');
    if (btnClone) {
      btnClone.addEventListener('click', () => {
        const year = parseInt(dom.empAnio.value, 10);
        const monthIndex = parseInt(dom.empMes.value, 10);
        const day = parseInt(tr.dataset.day, 10);
        const cloneRow = createRowElement(year, monthIndex, day, true);
        tr.insertAdjacentElement('afterend', cloneRow);
        recalculateAll(true);
        cloneRow.querySelector('.start-time').focus();
      });
    }

    const btnRemove = tr.querySelector('.btn-remove');
    if (btnRemove) {
      btnRemove.addEventListener('click', () => {
        tr.remove();
        recalculateAll(true);
      });
    }
  };

  const setupHeaderEvents = () => {
    const headerInputs = Array.from(document.querySelectorAll('.header-input'));

    headerInputs.forEach((input, index) => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (index + 1 < headerInputs.length) {
            headerInputs[index + 1].focus();
            headerInputs[index + 1].select?.();
          } else {
            const firstTableInput = dom.tbody.querySelector('.start-time');
            if (firstTableInput) firstTableInput.focus();
          }
        }
      });
    });

    // El RUT solo se formatea y valida en pantalla para el papel impreso (no dispara guardado en la nube)
    dom.empRut.addEventListener('input', (e) => {
      const formatted = RutValidator.format(e.target.value);
      e.target.value = formatted;

      if (formatted.length === 0) {
        e.target.classList.remove('is-invalid', 'is-valid');
      } else if (RutValidator.validate(formatted)) {
        e.target.classList.remove('is-invalid');
        e.target.classList.add('is-valid');
      } else {
        e.target.classList.remove('is-valid');
        e.target.classList.add('is-invalid');
      }
      updateSignatureFooter();
    });

    [dom.empNombre, dom.empEstamento, dom.empGrado, dom.empUnidad, dom.empCargo].forEach(el => {
      el.addEventListener('input', () => {
        updateSignatureFooter();
        if (!AuthAndAnnualService.getSession().isGuest && dom.empNombre.value.trim()) {
          dom.sessionUserName.textContent = dom.empNombre.value.trim();
        }
        recalculateAll(true);
      });
    });

    dom.empMes.addEventListener('change', renderMonthTable);
    dom.empAnio.addEventListener('change', renderMonthTable);

    dom.btnPrint.addEventListener('click', () => {
      document.body.classList.remove('modo-plantilla-blanca');
      window.print();
    });
    dom.btnPrintTop.addEventListener('click', () => {
      document.body.classList.remove('modo-plantilla-blanca');
      window.print();
    });

    dom.btnClearMonth.addEventListener('click', () => {
      if (confirm('¿Deseas borrar todas las horas ingresadas en este mes?')) {
        dom.tbody.querySelectorAll('tr').forEach(tr => {
          if (tr.dataset.isClone === 'true') {
            tr.remove();
          } else {
            tr.querySelector('.start-time').value = '';
            tr.querySelector('.end-time').value = '';
            tr.querySelector('.obs-input').value = '';
          }
        });
        recalculateAll(true);
      }
    });
  };

  const updateSignatureFooter = () => {
    const nombre = dom.empNombre.value.trim() || 'FUNCIONARIO';
    const rut = dom.empRut.value.trim() || '—';
    dom.sigEmployeeSummary.textContent = `${nombre.toUpperCase()} • RUT: ${rut}`;
  };

  const init = async () => {
    setupTheme();
    initDefaultPeriod();
    setupAuthEvents();
    setupHeaderEvents();
    setupCalculatorEvents();

    await DatabaseAdapter.syncFromCloud();

    populateUserSelect();
    const users = AuthAndAnnualService.getUsers();
    switchAuthTab(users.length > 0 ? 'login' : 'register');

    await renderMonthTable();
  };

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
  UIController.init();
});