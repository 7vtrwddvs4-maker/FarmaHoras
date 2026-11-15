/**
 * ARCHIVO: js/app.js
 * Controlador principal de Interfaz de Usuario (Estilo FarmaPerfil v4.0).
 */

const UIController = (() => {
  const DAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  let isRenderingTable = false;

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
    tbody: document.getElementById('overtimeTbody'),
    totalBlueHHMM: document.getElementById('totalBlueHHMM'),
    totalRedHHMM: document.getElementById('totalRedHHMM'),
    totalShiftsCount: document.getElementById('totalShiftsCount'),

    valHoraAzul: document.getElementById('valHoraAzul'),
    valHoraRoja: document.getElementById('valHoraRoja'),
    decBlue: document.getElementById('decBlue'),
    decRed: document.getElementById('decRed'),
    moneyBlue: document.getElementById('moneyBlue'),
    moneyRed: document.getElementById('moneyRed'),
    moneyTotal: document.getElementById('moneyTotal'),
    sigEmployeeSummary: document.getElementById('sigEmployeeSummary'),
    btnPrint: document.getElementById('btnPrint'),
    btnPrintBlankBottom: document.getElementById('btnPrintBlankBottom'),
    btnClearMonth: document.getElementById('btnClearMonth')
  };

  const initDefaultPeriod = () => {
    const now = new Date();
    dom.empMes.value = String(now.getMonth());
    dom.empAnio.value = String(now.getFullYear());
  };

  // Cambio de Tema Oscuro / Claro estilo FarmaPerfil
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

  // Impresión de Plantilla en Blanco
  const printBlankTemplate = () => {
    document.body.classList.add('modo-plantilla-blanca');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('modo-plantilla-blanca');
    }, 600);
  };

  // Gestión del Modal de Autenticación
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

    if (session.isGuest) {
      dom.sessionUserName.textContent = 'Modo Invitado';
      dom.sessionSaveInfo.textContent = 'Sesión Temporal';
    } else {
      const u = session.user;
      dom.sessionUserName.textContent = u.nombre;
      dom.sessionSaveInfo.textContent = 'Cuenta Anual Sincronizada';

      dom.empNombre.value = u.nombre;
      dom.empRut.value = u.perfil?.rut || '';
      dom.empEstamento.value = u.perfil?.estamento || 'TÉCNICO';
      dom.empGrado.value = u.perfil?.grado || 15;
      dom.empUnidad.value = u.perfil?.unidad || 'FARMACIA';
      dom.empCargo.value = u.perfil?.cargo || 'TENS DE FARMACIA';

      if (dom.empRut.value) {
        const isValid = RutValidator.validate(dom.empRut.value);
        dom.empRut.classList.toggle('is-valid', isValid);
        dom.empRut.classList.toggle('is-invalid', !isValid);
      }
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
        AuthAndAnnualService.registerUser(dom.regName.value, dom.regPin1.value, dom.regPin2.value);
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

  // Generación de Tabla Mensual y Feriados con Nombre Oficial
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

  const handleTimeMask = (e) => {
    const input = e.target;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);

    if (digits.length >= 3) {
      input.value = `${digits.slice(0, 2)}:${digits.slice(2)}`;
    } else {
      input.value = digits;
    }

    const hh = digits.length >= 2 ? parseInt(digits.slice(0, 2), 10) : 0;
    const mm = digits.length >= 3 ? parseInt(digits.slice(2), 10) : 0;

    if (hh > 23 || mm > 59) {
      input.classList.add('is-invalid');
    } else {
      input.classList.remove('is-invalid');
    }
  };

  const handleTimeBlur = (e) => {
    const input = e.target;
    const digits = input.value.replace(/\D/g, '');

    if (digits.length === 0) {
      input.value = '';
      input.classList.remove('is-invalid');
    } else if (digits.length === 3) {
      input.value = `0${digits[0]}:${digits.slice(1)}`;
    }

    if (input.value && !TimeEngine.isValidTime(input.value)) {
      input.classList.add('is-invalid');
    } else {
      input.classList.remove('is-invalid');
    }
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

    dom.totalBlueHHMM.textContent = TimeEngine.minutesToHHMM(totalBlueMin);
    dom.totalRedHHMM.textContent = TimeEngine.minutesToHHMM(totalRedMin);
    dom.totalShiftsCount.textContent = `${shiftsCount} ${shiftsCount === 1 ? 'turno registrado en el mes' : 'turnos registrados en el mes'}`;

    updateMonetaryCalculator(totalBlueMin, totalRedMin);

    if (persistToAccount) {
      persistCurrentMonthState(totalBlueMin, totalRedMin);
      updateAnnualDashboardUI();
    }
  };

  const updateMonetaryCalculator = (totalBlueMin, totalRedMin) => {
    const rateBlue = parseFloat(dom.valHoraAzul.value) || 0;
    const rateRed = parseFloat(dom.valHoraRoja.value) || 0;

    const decimalBlue = totalBlueMin / 60;
    const decimalRed = totalRedMin / 60;

    const subtotalBlue = Math.round(decimalBlue * rateBlue);
    const subtotalRed = Math.round(decimalRed * rateRed);
    const grandTotal = subtotalBlue + subtotalRed;

    dom.decBlue.textContent = decimalBlue.toFixed(2);
    dom.decRed.textContent = decimalRed.toFixed(2);

    dom.moneyBlue.textContent = `$${subtotalBlue.toLocaleString('es-CL')}`;
    dom.moneyRed.textContent = `$${subtotalRed.toLocaleString('es-CL')}`;
    dom.moneyTotal.textContent = `$${grandTotal.toLocaleString('es-CL')}`;
  };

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

    const funcionarioData = {
      nombre: dom.empNombre.value.trim(),
      rut: dom.empRut.value.trim(),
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
      recalculateAll(true);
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

    dom.valHoraAzul.addEventListener('input', () => recalculateAll(false));
    dom.valHoraRoja.addEventListener('input', () => recalculateAll(false));

    dom.btnPrint.addEventListener('click', () => window.print());
    dom.btnPrintTop.addEventListener('click', () => window.print());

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

    populateUserSelect();
    const users = AuthAndAnnualService.getUsers();
    switchAuthTab(users.length > 0 ? 'login' : 'register');

    await renderMonthTable();
  };

  return { init };
})();

document.addEventListener('DOMContentLoaded', UIController.init);