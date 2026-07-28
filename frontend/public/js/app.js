/**
 * Core Application Manager - SPA Navigation, Modal & Toast Handler
 */
const app = {
  activeView: 'dashboard',
  modalSubmitCallback: null,

  init() {
    this.setupNavigation();
    this.navigateTo('dashboard');
  },

  setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const viewName = item.getAttribute('data-view');
        this.navigateTo(viewName);
      });
    });
  },

  navigateTo(viewName) {
    this.activeView = viewName;

    // Actualizar items de menú
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Actualizar secciones de vista
    document.querySelectorAll('.view-section').forEach(section => {
      if (section.id === `view-${viewName}`) {
        section.classList.add('active');
      } else {
        section.classList.remove('active');
      }
    });

    // Actualizar título y subtítulo en Header
    const titles = {
      dashboard: { title: 'Panel Principal', subtitle: 'Resumen ejecutivo e indicadores clave de mantenimiento' },
      equipos: { title: 'Gestión de Equipos', subtitle: 'Registro, edición y control de activos por área' },
      solicitudes: { title: 'Solicitudes de Mantenimiento', subtitle: 'Reporte y seguimiento de averías en planta' },
      ordenes: { title: 'Órdenes de Trabajo (OT)', subtitle: 'Planificación y control de intervenciones técnicas' },
      preventivo: { title: 'Mantenimiento Preventivo', subtitle: 'Programación periódica de inspecciones y rutinas' },
      repuestos: { title: 'Inventario de Repuestos', subtitle: 'Control de stock y valoración de insumos' },
      reportes: { title: 'Reportes y Exportación', subtitle: 'Consultas avanzadas, filtros y descargas' }
    };

    if (titles[viewName]) {
      document.getElementById('page-title').textContent = titles[viewName].title;
      document.getElementById('page-subtitle').textContent = titles[viewName].subtitle;
    }

    // Ejecutar renderizador según la vista seleccionada
    if (viewName === 'dashboard') dashboardModule.loadSummary();
    if (viewName === 'equipos') equiposModule.render();
    if (viewName === 'solicitudes') solicitudesModule.render();
    if (viewName === 'ordenes') ordenesModule.render();
    if (viewName === 'preventivo') preventivoModule.render();
    if (viewName === 'repuestos') repuestosModule.render();
    if (viewName === 'reportes') reportesModule.render();
  },

  openModal(title, contentHtml, onSubmitCallback) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = contentHtml;
    this.modalSubmitCallback = onSubmitCallback;
    document.getElementById('generic-modal').classList.add('active');
  },

  closeModal() {
    document.getElementById('generic-modal').classList.remove('active');
    this.modalSubmitCallback = null;
  },

  handleFormSubmit(event) {
    event.preventDefault();
    if (typeof this.modalSubmitCallback === 'function') {
      const formDataObj = {};
      const formData = new FormData(event.target);
      formData.forEach((value, key) => {
        formDataObj[key] = value;
      });
      this.modalSubmitCallback(formDataObj);
    }
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ri-information-line';
    if (type === 'success') icon = 'ri-checkbox-circle-line';
    if (type === 'error') icon = 'ri-error-warning-line';

    toast.innerHTML = `<i class="${icon}"></i> <span>${this.escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};

// Arrancar la aplicación al cargar el DOM
document.addEventListener('DOMContentLoaded', () => app.init());
