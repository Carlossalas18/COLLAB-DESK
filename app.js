(() => {
  const STORAGE_KEY = 'collab_deck_items_v1';

  const GARMENT_TYPES = [
    'Hoodie',
    'Jacket / Puffer',
    'Camiseta / Knit',
    'Pants / Jeans',
    'Gorra / Beanie',
    'Gafas de sol',
    'Zapatos',
    'Reloj',
    'Otro'
  ];

  // --- Historial Inicial Precargado (si localStorage está vacío) ---
  const INITIAL_COLLABS = [
    {
      id: 'init-1',
      brand: 'HAWKERS',
      garments: [{ type: 'Gafas de sol', qty: 2 }],
      value: 110,
      formats: ['Vídeo TikTok'],
      contentQty: 6,
      notes: '',
      dateType: 'range',
      dateStart: '2026-09-17',
      dateEnd: '2026-11-17',
      datePub: '',
      status: 'Sin empezar'
    },
    {
      id: 'init-2',
      brand: 'STOONER',
      garments: [
        { type: 'Hoodie', qty: 2 },
        { type: 'Camiseta / Knit', qty: 1 }
      ],
      value: 165,
      formats: ['Post IG'],
      contentQty: 1,
      notes: '',
      dateType: 'none',
      dateStart: '',
      dateEnd: '',
      datePub: '',
      status: 'En progreso'
    },
    {
      id: 'init-3',
      brand: 'FADED STORE',
      garments: [
        { type: 'Jacket / Puffer', qty: 1 },
        { type: 'Pants / Jeans', qty: 1 }
      ],
      value: 140,
      formats: ['Post IG'],
      contentQty: 1,
      notes: '',
      dateType: 'none',
      dateStart: '',
      dateEnd: '',
      datePub: '',
      status: 'Sin empezar'
    },
    {
      id: 'init-4',
      brand: 'VIBECLUB',
      garments: [
        { type: 'Hoodie', qty: 1 },
        { type: 'Camiseta / Knit', qty: 1 }
      ],
      value: 120,
      formats: ['Reel IG', 'Post IG'],
      contentQty: 2,
      notes: '1 Reel IG + Post IG',
      dateType: 'range',
      dateStart: '2026-11-15',
      dateEnd: '2026-11-22',
      datePub: '',
      status: 'Listo'
    },
    {
      id: 'init-5',
      brand: 'VIBECLUB',
      garments: [
        { type: 'Hoodie', qty: 1 },
        { type: 'Camiseta / Knit', qty: 1 }
      ],
      value: 120,
      formats: ['Reel IG', 'Post IG'],
      contentQty: 2,
      notes: '1 Reel IG + Post IG',
      dateType: 'range',
      dateStart: '2026-11-23',
      dateEnd: '2026-11-28',
      datePub: '',
      status: 'Sin empezar'
    },
    {
      id: 'init-6',
      brand: 'YUXUS',
      garments: [
        { type: 'Jacket / Puffer', qty: 1 },
        { type: 'Pants / Jeans', qty: 1 }
      ],
      value: 155,
      formats: ['Vídeo TikTok'],
      contentQty: 1,
      notes: '',
      dateType: 'single',
      dateStart: '',
      dateEnd: '',
      datePub: '2026-11-17T20:00',
      status: 'Listo'
    },
    {
      id: 'init-7',
      brand: 'EQUALITÉ',
      garments: [
        { type: 'Jacket / Puffer', qty: 1 },
        { type: 'Gorra / Beanie', qty: 1 }
      ],
      value: 160,
      formats: ['Vídeo TikTok'],
      contentQty: 1,
      notes: '1 Puffer, 1 Beanie',
      dateType: 'range',
      dateStart: '2026-11-16',
      dateEnd: '2026-11-20',
      datePub: '',
      status: 'Listo'
    },
    {
      id: 'init-8',
      brand: 'NUMERIS',
      garments: [{ type: 'Otro', qty: 1 }],
      value: 90,
      formats: ['Contenido general'],
      contentQty: 1,
      notes: 'Prendas varias',
      dateType: 'none',
      dateStart: '',
      dateEnd: '',
      datePub: '',
      status: 'Listo'
    },
    {
      id: 'init-9',
      brand: 'MÓ',
      garments: [{ type: 'Gafas de sol', qty: 1 }],
      value: 85,
      formats: ['Vídeo TikTok'],
      contentQty: 2,
      notes: '',
      dateType: 'range',
      dateStart: '2026-11-12',
      dateEnd: '2026-11-30',
      datePub: '',
      status: 'En progreso'
    },
    {
      id: 'init-10',
      brand: 'HANG ELEVEN',
      garments: [{ type: 'Jacket / Puffer', qty: 2 }],
      value: 180,
      formats: ['Vídeo TikTok', 'Story IG'],
      contentQty: 3,
      notes: '2 Vídeo TikTok + Story IG',
      dateType: 'none',
      dateStart: '',
      dateEnd: '',
      datePub: '',
      status: 'Sin empezar'
    }
  ];

  // --- Estado Global ---
  let collabs = loadCollabs();
  let currentFilter = 'Todas';
  let wizardStep = 1;
  let editingId = null;

  let draft = createEmptyDraft();

  function createEmptyDraft() {
    return {
      brand: '',
      garments: {}, // mapa { 'Hoodie': 1, ... }
      value: '',
      formats: [],
      contentQty: 1,
      notes: '',
      dateType: 'range',
      dateStart: '',
      dateEnd: '',
      datePub: '',
      status: 'Sin empezar'
    };
  }

  function loadCollabs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_COLLABS));
        return [...INITIAL_COLLABS];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...INITIAL_COLLABS];
    } catch (_) {
      return [...INITIAL_COLLABS];
    }
  }

  function saveCollabs() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collabs));
    updateHomeCounters();
  }

  // --- Navegación entre Vistas ---
  const views = {
    home: document.getElementById('view-home'),
    wizard: document.getElementById('view-wizard'),
    list: document.getElementById('view-list')
  };

  function showView(name) {
    Object.values(views).forEach((v) => v.classList.remove('active'));
    views[name].classList.add('active');
    window.scrollTo(0, 0);
  }

  // --- Pantalla Principal ---
  function updateHomeCounters() {
    const activeCount = collabs.filter((c) => c.status !== 'Listo').length;
    const totalValue = collabs.reduce((acc, c) => acc + (Number(c.value) || 0), 0);

    document.getElementById('active-counter').textContent = `${activeCount} ACTIVAS`;
    document.getElementById('total-value-sub').textContent = `${totalValue} € EN PRENDAS`;
  }

  document.getElementById('btn-go-list').addEventListener('click', () => {
    renderCards();
    showView('list');
  });

  document.getElementById('btn-go-wizard').addEventListener('click', () => {
    openWizard();
  });

  // --- Lógica del Wizard Paso a Paso ---
  const stepElements = document.querySelectorAll('.wizard-step');
  const stepLabel = document.getElementById('wizard-step-label');
  const nextBtn = document.getElementById('btn-wizard-next');

  function openWizard(itemToEdit = null) {
    if (itemToEdit) {
      editingId = itemToEdit.id;
      const gMap = {};
      (itemToEdit.garments || []).forEach((g) => {
        gMap[g.type] = g.qty;
      });
      draft = {
        brand: itemToEdit.brand,
        garments: gMap,
        value: itemToEdit.value,
        formats: [...(itemToEdit.formats || [])],
        contentQty: itemToEdit.contentQty || 1,
        notes: itemToEdit.notes || '',
        dateType: itemToEdit.dateType || 'none',
        dateStart: itemToEdit.dateStart || '',
        dateEnd: itemToEdit.dateEnd || '',
        datePub: itemToEdit.datePub || '',
        status: itemToEdit.status || 'Sin empezar'
      };
    } else {
      editingId = null;
      draft = createEmptyDraft();
    }

    // Volcar draft en controles
    document.getElementById('inp-brand').value = draft.brand;
    document.getElementById('inp-value').value = draft.value;
    document.getElementById('qty-display').textContent = draft.contentQty;
    document.getElementById('inp-notes').value = draft.notes;
    document.getElementById('inp-date-start').value = draft.dateStart;
    document.getElementById('inp-date-end').value = draft.dateEnd;
    document.getElementById('inp-date-pub').value = draft.datePub;

    renderGarmentSelector();
    renderFormatSelector();
    setWizardDateType(draft.dateType);
    setWizardStatus(draft.status);
    hideAllWizardErrors();

    wizardStep = 1;
    updateWizardStepUI();
    showView('wizard');
    setTimeout(() => document.getElementById('inp-brand').focus(), 80);
  }

  function hideAllWizardErrors() {
    document.querySelectorAll('.step-error').forEach((el) => el.classList.add('hidden'));
  }

  function updateWizardStepUI() {
    stepElements.forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.step) === wizardStep);
    });
    stepLabel.textContent = `PASO ${wizardStep} DE 4`;
    nextBtn.textContent = wizardStep === 4 ? 'GUARDAR COLLAB ✓' : 'ACEPTAR / SIGUIENTE →';
  }

  // Paso 2: Render cuadrícula de prendas
  function renderGarmentSelector() {
    const grid = document.getElementById('garment-grid');
    const bar = document.getElementById('selected-garments-bar');
    grid.innerHTML = '';
    bar.innerHTML = '';

    GARMENT_TYPES.forEach((type) => {
      const qty = draft.garments[type] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `garment-btn ${qty > 0 ? 'has-qty' : ''}`;
      btn.innerHTML = `<span>${type}</span>${qty > 0 ? `<span class="garment-badge">×${qty}</span>` : ''}`;
      btn.addEventListener('click', () => {
        draft.garments[type] = (draft.garments[type] || 0) + 1;
        renderGarmentSelector();
      });
      grid.appendChild(btn);
    });

    Object.entries(draft.garments).forEach(([type, qty]) => {
      if (qty <= 0) return;
      const chip = document.createElement('div');
      chip.className = 'garment-chip';
      chip.innerHTML = `
        <span>${qty}× ${type}</span>
        <button type="button" class="chip-ctrl" data-act="dec">−</button>
        <button type="button" class="chip-ctrl" data-act="inc">+</button>
      `;
      chip.querySelector('[data-act="dec"]').addEventListener('click', () => {
        draft.garments[type] -= 1;
        if (draft.garments[type] <= 0) delete draft.garments[type];
        renderGarmentSelector();
      });
      chip.querySelector('[data-act="inc"]').addEventListener('click', () => {
        draft.garments[type] += 1;
        renderGarmentSelector();
      });
      bar.appendChild(chip);
    });
  }

  // Paso 3: Formatos y cantidad
  function renderFormatSelector() {
    document.querySelectorAll('#format-grid .rect-toggle').forEach((btn) => {
      btn.classList.toggle('active', draft.formats.includes(btn.dataset.format));
    });
  }

  document.querySelectorAll('#format-grid .rect-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fmt = btn.dataset.format;
      if (draft.formats.includes(fmt)) {
        draft.formats = draft.formats.filter((f) => f !== fmt);
      } else {
        draft.formats.push(fmt);
      }
      renderFormatSelector();
    });
  });

  document.getElementById('btn-qty-minus').addEventListener('click', () => {
    draft.contentQty = Math.max(1, draft.contentQty - 1);
    document.getElementById('qty-display').textContent = draft.contentQty;
  });

  document.getElementById('btn-qty-plus').addEventListener('click', () => {
    draft.contentQty += 1;
    document.getElementById('qty-display').textContent = draft.contentQty;
  });

  // Paso 4: Fechas y Estado
  function setWizardDateType(type) {
    draft.dateType = type;
    document.querySelectorAll('.mini-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.datetype === type);
    });
    document.getElementById('date-inputs-range').classList.toggle('hidden', type !== 'range');
    document.getElementById('date-inputs-single').classList.toggle('hidden', type !== 'single');
  }

  document.querySelectorAll('.mini-tab').forEach((tab) => {
    tab.addEventListener('click', () => setWizardDateType(tab.dataset.datetype));
  });

  function setWizardStatus(status) {
    draft.status = status;
    document.querySelectorAll('#wizard-status-grid .status-rect').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.status === status);
    });
  }

  document.querySelectorAll('#wizard-status-grid .status-rect').forEach((btn) => {
    btn.addEventListener('click', () => setWizardStatus(btn.dataset.status));
  });

  // Validación y Avance del Wizard
  nextBtn.addEventListener('click', () => {
    hideAllWizardErrors();

    if (wizardStep === 1) {
      const brandVal = document.getElementById('inp-brand').value.trim().toUpperCase();
      if (!brandVal) {
        document.getElementById('err-step-1').classList.remove('hidden');
        return;
      }
      draft.brand = brandVal;
      wizardStep = 2;
      updateWizardStepUI();
      return;
    }

    if (wizardStep === 2) {
      const garmentsArr = Object.entries(draft.garments)
        .filter(([, q]) => q > 0)
        .map(([type, qty]) => ({ type, qty }));
      if (garmentsArr.length === 0) {
        document.getElementById('err-step-2').classList.remove('hidden');
        return;
      }
      draft.value = Math.max(0, Number(document.getElementById('inp-value').value) || 0);
      wizardStep = 3;
      updateWizardStepUI();
      return;
    }

    if (wizardStep === 3) {
      if (draft.formats.length === 0) {
        document.getElementById('err-step-3').classList.remove('hidden');
        return;
      }
      draft.notes = document.getElementById('inp-notes').value.trim();
      wizardStep = 4;
      updateWizardStepUI();
      return;
    }

    if (wizardStep === 4) {
      draft.dateStart = document.getElementById('inp-date-start').value;
      draft.dateEnd = document.getElementById('inp-date-end').value;
      draft.datePub = document.getElementById('inp-date-pub').value;

      const garmentsList = Object.entries(draft.garments)
        .filter(([, q]) => q > 0)
        .map(([type, qty]) => ({ type, qty }));

      const record = {
        id: editingId || `collab-${Date.now()}`,
        brand: draft.brand,
        garments: garmentsList,
        value: Number(draft.value) || 0,
        formats: [...draft.formats],
        contentQty: draft.contentQty,
        notes: draft.notes,
        dateType: draft.dateType,
        dateStart: draft.dateStart,
        dateEnd: draft.dateEnd,
        datePub: draft.datePub,
        status: draft.status
      };

      if (editingId) {
        collabs = collabs.map((c) => (c.id === editingId ? record : c));
      } else {
        collabs.unshift(record);
      }

      saveCollabs();
      showView('home');
    }
  });

  document.getElementById('btn-wizard-back').addEventListener('click', () => {
    hideAllWizardErrors();
    if (wizardStep > 1) {
      wizardStep -= 1;
      updateWizardStepUI();
    } else {
      showView('home');
    }
  });

  document.getElementById('btn-wizard-cancel').addEventListener('click', () => {
    showView('home');
  });

  // --- Vista "VER COLLABS" (Cartas de Propiedad Monopoly) ---
  function getPriceTierClass(price) {
    if (price < 60) return 'tier-brown';
    if (price < 100) return 'tier-blue';
    if (price < 150) return 'tier-orange';
    return 'tier-gold';
  }

  function getFormatTagClass(fmt) {
    const f = fmt.toLowerCase();
    if (f.includes('tiktok')) return 'tag-tiktok';
    if (f.includes('reel')) return 'tag-reel';
    if (f.includes('post')) return 'tag-post';
    if (f.includes('story')) return 'tag-story';
    return 'tag-other';
  }

  function formatDateDisplay(item) {
    const toES = (isoDate) => {
      if (!isoDate) return '';
      const [y, m, d] = isoDate.split('-');
      return `${d}/${m}/${y}`;
    };

    if (item.dateType === 'range' && (item.dateStart || item.dateEnd)) {
      return `Campaña: ${toES(item.dateStart) || '...'} → ${toES(item.dateEnd) || '...'}`;
    }
    if (item.dateType === 'single' && item.datePub) {
      const [datePart, timePart] = item.datePub.split('T');
      return `Publicación: ${toES(datePart)}${timePart ? ' ' + timePart : ''}`;
    }
    return 'Sin fecha límite definida';
  }

  function renderCards() {
    const container = document.getElementById('cards-container');
    container.innerHTML = '';

    const filtered = currentFilter === 'Todas'
      ? collabs
      : collabs.filter((c) => c.status === currentFilter);

    document.getElementById('list-summary-badge').textContent = `${filtered.length} ${filtered.length === 1 ? 'CARTA' : 'CARTAS'}`;

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">NO HAY COLABORACIONES EN "${currentFilter.toUpperCase()}"</div>`;
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'monopoly-card';

      const tierClass = getPriceTierClass(Number(item.value) || 0);
      const garmentsText = (item.garments || [])
        .map((g) => `${g.qty} ${g.type}`)
        .join(', ');

      const formatsHTML = (item.formats || [])
        .map((f) => `<span class="format-tag ${getFormatTagClass(f)}">${f}</span>`)
        .join('');

      const notesHTML = item.notes
        ? `<div class="deed-row">
             <span class="deed-label">REQUISITOS / NOTAS</span>
             <span class="deed-val">${escapeHTML(item.notes)}</span>
           </div>`
        : '';

      card.innerHTML = `
        <div>
          <div class="card-deed-header ${tierClass}">
            <div class="deed-title-wrap">
              <span class="deed-kicker">TÍTULO DE CAMPAÑA</span>
              <h2 class="deed-brand">${escapeHTML(item.brand)}</h2>
            </div>
            <div class="deed-price">${item.value} €</div>
          </div>

          <div class="card-deed-body">
            <div class="deed-row">
              <span class="deed-label">PRENDAS RECIBIDAS</span>
              <span class="deed-val">${escapeHTML(garmentsText || 'Sin especificar')}</span>
            </div>

            <div class="deed-row">
              <span class="deed-label">CONTENIDO A ENTREGAR</span>
              <div class="content-tags">
                <span class="qty-pill">${item.contentQty} PIEZA${item.contentQty > 1 ? 'S' : ''}</span>
                ${formatsHTML}
              </div>
            </div>

            <div class="deed-row">
              <span class="deed-label">FECHAS</span>
              <span class="deed-val">${formatDateDisplay(item)}</span>
            </div>

            ${notesHTML}
          </div>
        </div>

        <div class="card-footer-controls">
          <div class="quick-status-row">
            <button type="button" class="qs-btn ${item.status === 'Sin empezar' ? 'active' : ''}" data-st="Sin empezar">SIN EMPEZAR</button>
            <button type="button" class="qs-btn ${item.status === 'En progreso' ? 'active' : ''}" data-st="En progreso">EN PROGRESO</button>
            <button type="button" class="qs-btn ${item.status === 'Listo' ? 'active' : ''}" data-st="Listo">LISTO</button>
          </div>
          <div class="card-meta-actions">
            <button type="button" class="meta-mini-btn" data-act="edit">EDITAR</button>
            <button type="button" class="meta-mini-btn danger" data-act="delete">ELIMINAR</button>
          </div>
        </div>
      `;

      // Cambio rápido de estado con un toque
      card.querySelectorAll('.qs-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          item.status = btn.dataset.st;
          saveCollabs();
          renderCards();
        });
      });

      // Editar carta
      card.querySelector('[data-act="edit"]').addEventListener('click', () => {
        openWizard(item);
      });

      // Eliminar carta
      card.querySelector('[data-act="delete"]').addEventListener('click', () => {
        if (confirm(`¿Eliminar la colaboración con ${item.brand}?`)) {
          collabs = collabs.filter((c) => c.id !== item.id);
          saveCollabs();
          renderCards();
        }
      });

      container.appendChild(card);
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderCards();
    });
  });

  document.getElementById('btn-list-home').addEventListener('click', () => showView('home'));
  document.getElementById('btn-list-add').addEventListener('click', () => openWizard());

  // --- Copia de Seguridad (Exportar / Importar JSON) ---
  const backupDialog = document.getElementById('backup-dialog');
  const backupStatus = document.getElementById('backup-status');

  document.getElementById('btn-open-backup').addEventListener('click', () => {
    backupStatus.classList.add('hidden');
    backupDialog.showModal();
  });

  document.getElementById('btn-close-backup').addEventListener('click', () => {
    backupDialog.close();
  });

  document.getElementById('btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(collabs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `collab-deck-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);

    backupStatus.textContent = 'Archivo JSON descargado correctamente.';
    backupStatus.classList.remove('hidden');
  });

  document.getElementById('inp-import-json').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!Array.isArray(imported)) throw new Error('Formato inválido');
        collabs = imported;
        saveCollabs();
        backupStatus.textContent = `Se han importado ${collabs.length} colaboraciones.`;
        backupStatus.classList.remove('hidden');
        if (views.list.classList.contains('active')) renderCards();
      } catch (_) {
        backupStatus.textContent = 'Error: El archivo JSON no es válido.';
        backupStatus.classList.remove('hidden');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // --- Registro Service Worker ---
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Inicialización
  updateHomeCounters();
})();