'use strict';

const mainNav     = document.getElementById('mainNav');
const navLinks    = document.querySelectorAll('.nav-custom[href^="#"]');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn   = document.getElementById('submitBtn');

const handleScroll = () => {
  if (!mainNav) return;
  if (window.scrollY > 60) {
    mainNav.classList.add('scrolled');
  } else {
    mainNav.classList.remove('scrolled');
  }
};

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();

    const navbarToggle = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('#navbarNav');
    if (navbarCollapse && navbarCollapse.classList.contains('show') && navbarToggle) {
      navbarToggle.click();
    }

    const header = document.getElementById('mainHeader');
    const headerHeight = header ? header.offsetHeight : 80;
    const targetTop = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth'
    });
  });
});

const sections = document.querySelectorAll('section[id]');

const updateActiveLink = () => {
  const scrollPos = window.scrollY + 150;

  sections.forEach(section => {
    const sectionTop    = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionId     = section.getAttribute('id');
    const matchingLink  = document.querySelector(`.nav-custom[href="#${sectionId}"]`);

    if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
      navLinks.forEach(l => l.classList.remove('active'));
      if (matchingLink) matchingLink.classList.add('active');
    }
  });
};

window.addEventListener('scroll', updateActiveLink, { passive: true });
updateActiveLink();

navLinks.forEach(link => {
  link.addEventListener('click', function() {
    navLinks.forEach(l => l.classList.remove('active'));
    this.classList.add('active');
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

const animatableElements = [
  { selector: '.service-card',      cls: 'reveal',       delay: true },
  { selector: '.proceso-step',      cls: 'reveal-left',  delay: true },
  { selector: '.why-item',          cls: 'reveal-left',  delay: true },
  { selector: '.stat-block',        cls: 'reveal',       delay: true },
  { selector: '.section-header',    cls: 'reveal',       delay: false },
  { selector: '.contact-form-card', cls: 'reveal-right', delay: false },
  { selector: '.contact-info-panel',cls: 'reveal-left',  delay: false },
];

animatableElements.forEach(({ selector, cls, delay }) => {
  document.querySelectorAll(selector).forEach((el, index) => {
    el.classList.add(cls);
    if (delay) {
      el.style.transitionDelay = `${index * 0.1}s`;
    }
    revealObserver.observe(el);
  });
});

const fields = {
  nombre:   { el: document.getElementById('nombre'),   errorEl: document.getElementById('nombreError'),   validate: v => v.trim().length >= 2 },
  telefono: { el: document.getElementById('telefono'), errorEl: document.getElementById('telefonoError'), validate: v => /^[\d\s\-\+\(\)]{7,15}$/.test(v.trim()) },
  correo:   { el: document.getElementById('correo'),   errorEl: document.getElementById('correoError'),   validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
  servicio: { el: document.getElementById('servicio'), errorEl: document.getElementById('servicioError'), validate: v => v !== '' },
};

const validateField = (key) => {
  const field  = fields[key];
  if (!field || !field.el) return true;
  const valid  = field.validate(field.el.value);

  if (!valid) {
    field.el.classList.add('is-invalid');
    if (field.errorEl) field.errorEl.classList.add('show');
  } else {
    field.el.classList.remove('is-invalid');
    if (field.errorEl) field.errorEl.classList.remove('show');
  }

  return valid;
};

Object.keys(fields).forEach(key => {
  const { el } = fields[key];
  if (!el) return;
  el.addEventListener('blur', () => validateField(key));
  el.addEventListener('input', () => {
    if (el.classList.contains('is-invalid')) {
      validateField(key);
    }
  });
});

const validateAll = () => {
  return Object.keys(fields).reduce((acc, key) => {
    return validateField(key) && acc;
  }, true);
};

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault(); 
    
    if (!validateAll()) {
      const firstInvalid = contactForm.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.focus();
      }
      return;
    }

    const btnText    = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    btnText.classList.add('d-none');
    btnLoading.classList.remove('d-none');
    submitBtn.disabled = true; 

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        const nombre = document.getElementById('nombre')?.value || 'Cliente';
        const servicio = document.getElementById('servicio')?.value || 'Cotización';
        const mensajeUser = document.getElementById('mensaje')?.value || 'Deseo solicitar información.';

        const textoWA = `Hola Coteraf, acabo de enviar una solicitud desde la web.\n\n` +
                        `*Nombre:* ${nombre}\n` +
                        `*Servicio:* ${servicio}\n` +
                        `*Detalles:* ${mensajeUser}`;

        const urlWhatsApp = `https://wa.me/18098572878?text=${encodeURIComponent(textoWA)}`;

        if (formSuccess) {
          const btnSuccessWA = formSuccess.querySelector('a');
          if (btnSuccessWA) {
            btnSuccessWA.href = urlWhatsApp;
            btnSuccessWA.target = '_blank';
            btnSuccessWA.rel = 'noopener noreferrer';
          }
        }

        contactForm.classList.add('d-none');
        formSuccess.classList.remove('d-none');
      } else {
        alert("Hubo un problema al enviar la solicitud. Por favor, intenta de nuevo.");
        btnText.classList.remove('d-none');
        btnLoading.classList.add('d-none');
        submitBtn.disabled = false;
      }
    } catch (error) {
      alert("Error de conexión. Revisa tu internet e intenta de nuevo.");
      btnText.classList.remove('d-none');
      btnLoading.classList.add('d-none');
      submitBtn.disabled = false;
    }
  });
}

const animateCount = (el, target, duration = 1500) => {
  const startTime = performance.now();

  const update = (currentTime) => {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 4);
    const current  = Math.floor(eased * target);
    el.textContent = current + '+';

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target + '+';
    }
  };

  requestAnimationFrame(update);
};

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const countEls = entry.target.querySelectorAll('[data-count]');
      countEls.forEach(el => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        animateCount(el, target);
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsStrip = document.querySelector('.stats-strip');
if (statsStrip) statsObserver.observe(statsStrip);

document.addEventListener('click', (e) => {
  const navbarCollapse = document.querySelector('#navbarNav');
  const navbarToggler  = document.querySelector('.navbar-toggler');

  if (
    navbarCollapse &&
    navbarCollapse.classList.contains('show') &&
    navbarToggler &&
    !navbarCollapse.contains(e.target) &&
    !navbarToggler.contains(e.target)
  ) {
    navbarToggler.click();
  }
});

const telefonoInput = document.getElementById('telefono');
if (telefonoInput) {
  telefonoInput.addEventListener('input', (e) => {
    const cleaned = e.target.value.replace(/[^\d\s\-\+\(\)]/g, '');
    e.target.value = cleaned;
  });
}

/* Sistema de Login y Reseñas */
(function () {
  const STORAGE_KEY = 'coteraf_resenas_v2';
  const MY_REVIEWS_KEY = 'coteraf_mis_resenas_v1';

  function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = String(texto);
    return div.innerHTML;
  }

  const resenasBase = [
    { id: 1, name: 'Carlos Manuel', rating: 5, comment: 'Excelente trabajo. Tenía una filtración en el techo del baño y dieron con el punto exacto sin tener que romper todo.' },
    { id: 2, name: 'Sofía Méndez', rating: 5, comment: 'Contratamos la inspección antes de recibir nuestro apartamento y el reporte con fotos nos ayudó a que la constructora corrigiera varios detalles.' },
    { id: 3, name: 'Roberto Santana', rating: 5, comment: 'Muy puntuales y responsables. Revisaron la tubería del patio y en menos de una hora ya sabíamos dónde estaba la fuga.' },
    { id: 4, name: 'Patricia Gómez', rating: 4, comment: 'Buena atención y diagnóstico claro. Al día siguiente ya teníamos el informe completo para resolver el problema de humedad.' },
    { id: 5, name: 'Luis Fernando Díaz', rating: 5, comment: 'Revisaron el apartamento que iba a comprar en Piantini y detectaron fallas que a simple vista no se veían. Muy recomendados.' },
    { id: 6, name: 'Constructora del Caribe', rating: 5, comment: 'Trabajamos con ellos para los planos hidrosanitarios y supervisión en obra. Siempre cumplen con los tiempos y detalles técnicos.' },
    { id: 7, name: 'María Elena Torres', rating: 5, comment: 'Llevaba meses con una mancha de humedad en la habitación y nadie encontraba de dónde venía hasta que vinieron ellos.' },
    { id: 8, name: 'José Alejandro Pérez', rating: 4, comment: 'Te explican todo con calma y van directo al problema sin inventarte trabajos innecesarios. Quedé muy satisfecho.' }
  ];

  function obtenerResenas() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data === null) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resenasBase));
        return [...resenasBase];
      }
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [...resenasBase];
    }
  }

  function guardarResenas(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }

  function obtenerMisResenasIds() {
    try {
      const data = localStorage.getItem(MY_REVIEWS_KEY);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch (e) {
      return [];
    }
  }

  function agregarAMisResenas(id) {
    const ids = obtenerMisResenasIds();
    const strId = String(id);
    if (!ids.includes(strId)) {
      ids.push(strId);
      localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
    }
  }

  function quitarDeMisResenas(id) {
    const strId = String(id);
    const ids = obtenerMisResenasIds().filter(item => item !== strId);
    localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
  }

  let esAdmin = sessionStorage.getItem('coteraf_admin') === 'true';
  const btnAbrirLogin = document.getElementById('btn-abrir-login');
  const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
  const formLogin = document.getElementById('form-login');
  const alertaLogin = document.getElementById('alerta-login');

  function mostrarAlertaLogin(texto, tipo) {
    if (!alertaLogin) return;
    alertaLogin.textContent = texto;
    alertaLogin.className = 'alert alert-' + tipo;
    alertaLogin.classList.remove('d-none');
  }

  function actualizarBotonAdmin() {
    if (esAdmin) {
      if (btnAbrirLogin) btnAbrirLogin.classList.add('d-none');
      if (btnCerrarSesion) btnCerrarSesion.classList.remove('d-none');
    } else {
      if (btnAbrirLogin) btnAbrirLogin.classList.remove('d-none');
      if (btnCerrarSesion) btnCerrarSesion.classList.add('d-none');
    }
  }

  if (btnAbrirLogin) {
    btnAbrirLogin.addEventListener('click', function (e) {
      e.preventDefault();
      const modalEl = document.getElementById('modalLogin');
      if (window.bootstrap && modalEl) {
        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });
  }

  if (formLogin) {
    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      const usuario = document.getElementById('usuario-admin').value.trim();
      const clave = document.getElementById('clave-admin').value.trim();

      if (!usuario || !clave) {
        return mostrarAlertaLogin('Todos los campos son obligatorios.', 'danger');
      }
      if (usuario.length < 3 || usuario.length > 20) {
        return mostrarAlertaLogin('El usuario debe tener entre 3 y 20 caracteres.', 'danger');
      }
      if (clave.length < 4 || clave.length > 16) {
        return mostrarAlertaLogin('La contraseña debe tener entre 4 y 16 caracteres.', 'danger');
      }

      if (usuario === 'admin' && clave === 'coteraf2026') {
        esAdmin = true;
        sessionStorage.setItem('coteraf_admin', 'true');
        mostrarAlertaLogin('Inicio de sesión exitoso.', 'success');
        actualizarBotonAdmin();
        renderReviews(obtenerResenas());

        setTimeout(function () {
          const modalEl = document.getElementById('modalLogin');
          if (window.bootstrap && modalEl) {
            const modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
            modalInstance.hide();
          }
          if (alertaLogin) alertaLogin.classList.add('d-none');
          formLogin.reset();
          const secTestimonios = document.getElementById('testimonios');
          if (secTestimonios) secTestimonios.scrollIntoView({ behavior: 'smooth' });
        }, 400);
      } else {
        mostrarAlertaLogin('Credenciales incorrectas.', 'danger');
      }
    });
  }

  if (btnCerrarSesion) {
    btnCerrarSesion.addEventListener('click', function (e) {
      e.preventDefault();
      esAdmin = false;
      sessionStorage.removeItem('coteraf_admin');
      actualizarBotonAdmin();
      renderReviews(obtenerResenas());
    });
  }

  let selectedRating = 5;
  let editingId = null;

  const toggleBtn     = document.getElementById('toggle-review-form');
  const reviewForm    = document.getElementById('review-form');
  const alertaResena  = document.getElementById('alerta-resena');
  const starBtns      = document.querySelectorAll('.star-btn');
  const reviewsGrid   = document.getElementById('reviews-grid');
  const submitBtnRev  = document.getElementById('review-submit-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');

  function mostrarErrorResena(msg) {
    if (!alertaResena) return;
    alertaResena.textContent = msg;
    alertaResena.classList.remove('d-none');
  }

  function ocultarErrorResena() {
    if (!alertaResena) return;
    alertaResena.classList.add('d-none');
  }

  function updateStarInputUI(rating) {
    starBtns.forEach(function (star) {
      const val = parseInt(star.getAttribute('data-value'), 10);
      star.style.color = val <= rating ? '#D4A800' : '#E5E8F0';
    });
  }

  if (toggleBtn && reviewForm) {
    toggleBtn.addEventListener('click', function (e) {
      e.preventDefault();
      editingId = null;
      ocultarErrorResena();
      reviewForm.reset();
      if (submitBtnRev) submitBtnRev.textContent = 'Publicar Opinión';
      if (cancelEditBtn) cancelEditBtn.classList.add('d-none');
      reviewForm.classList.toggle('hidden');
      if (!reviewForm.classList.contains('hidden')) {
        reviewForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', function () {
        editingId = null;
        ocultarErrorResena();
        reviewForm.reset();
        reviewForm.classList.add('hidden');
        cancelEditBtn.classList.add('d-none');
        if (submitBtnRev) submitBtnRev.textContent = 'Publicar Opinión';
      });
    }

    starBtns.forEach(function (star) {
      star.addEventListener('click', function (e) {
        selectedRating = parseInt(e.target.getAttribute('data-value'), 10);
        updateStarInputUI(selectedRating);
      });
    });

    updateStarInputUI(5);

    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      ocultarErrorResena();

      const name = document.getElementById('reviewer-name').value.trim();
      const comment = document.getElementById('reviewer-comment').value.trim();

      if (!name || !comment) {
        return mostrarErrorResena('El nombre y la opinión son obligatorios.');
      }
      if (name.length < 3 || name.length > 50) {
        return mostrarErrorResena('El nombre debe tener entre 3 y 50 caracteres.');
      }
      if (comment.length < 10 || comment.length > 300) {
        return mostrarErrorResena('La opinión debe tener entre 10 y 300 caracteres.');
      }

      const lista = obtenerResenas();
      const misIds = obtenerMisResenasIds();

      if (editingId !== null) {
        const puedeEditar = esAdmin || misIds.includes(String(editingId));
        if (!puedeEditar) {
          return mostrarErrorResena('Solo puedes editar tu propia reseña.');
        }
        const index = lista.findIndex(function (r) { return String(r.id) === String(editingId); });
        if (index !== -1) {
          lista[index] = { id: lista[index].id, name: name, rating: selectedRating, comment: comment };
        }
      } else {
        const nuevoId = Date.now();
        lista.unshift({ id: nuevoId, name: name, rating: selectedRating, comment: comment });
        agregarAMisResenas(nuevoId);
      }

      guardarResenas(lista);
      editingId = null;
      reviewForm.reset();
      selectedRating = 5;
      updateStarInputUI(5);
      reviewForm.classList.add('hidden');
      if (cancelEditBtn) cancelEditBtn.classList.add('d-none');
      if (submitBtnRev) submitBtnRev.textContent = 'Publicar Opinión';
      renderReviews(lista);
    });
  }

  function renderReviews(reviews) {
    if (!reviewsGrid) return;
    reviewsGrid.innerHTML = '';

    let totalScore = 0;
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const misIds = obtenerMisResenasIds();

    reviews.forEach(function (r) {
      totalScore += r.rating;
      counts[r.rating] = (counts[r.rating] || 0) + 1;

      const esMia = misIds.includes(String(r.id));
      const puedeGestionar = esAdmin || esMia;

      const col = document.createElement('div');
      col.className = 'col-md-6 col-lg-4';
      col.setAttribute('data-review-id', r.id);

      let starsHTML = '';
      for (let i = 0; i < 5; i++) {
        starsHTML += '<i class="bi bi-star-fill me-1" style="color: ' + (i < r.rating ? 'var(--yellow)' : 'var(--gray-200)') + '"></i>';
      }

      const initials = escaparHTML(r.name.split(' ').map(function (n) { return n[0]; }).join('').substring(0, 2).toUpperCase());

      let botonesHTML = '';
      if (puedeGestionar) {
        botonesHTML =
          '<div class="d-flex gap-1">' +
            '<button type="button" class="btn btn-sm btn-outline-warning btn-editar-resena">Editar</button>' +
            '<button type="button" class="btn btn-sm btn-outline-danger btn-eliminar-resena">Eliminar</button>' +
          '</div>';
      }

      col.innerHTML =
        '<div class="testimonial-card' + (esMia && !esAdmin ? ' is-my-review' : '') + '">' +
          '<div class="d-flex justify-content-between align-items-center mb-3">' +
            '<div class="stars mb-0">' + starsHTML + '</div>' +
            botonesHTML +
          '</div>' +
          '<p class="testimonial-text">' + escaparHTML(r.comment) + '</p>' +
          '<div class="testimonial-author">' +
            '<div class="author-avatar">' + initials + '</div>' +
            '<div>' +
              '<strong>' + escaparHTML(r.name) + (esMia && !esAdmin ? '<span class="user-tag-badge">Tu reseña</span>' : '') + '</strong>' +
              '<span>Cliente Verificado</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      reviewsGrid.appendChild(col);

      const editBtn = col.querySelector('.btn-editar-resena');
      if (editBtn && puedeGestionar) {
        editBtn.addEventListener('click', function () {
          editingId = r.id;
          ocultarErrorResena();
          document.getElementById('reviewer-name').value = r.name;
          document.getElementById('reviewer-comment').value = r.comment;
          selectedRating = r.rating;
          updateStarInputUI(r.rating);
          if (submitBtnRev) submitBtnRev.textContent = 'Actualizar Opinión';
          if (cancelEditBtn) cancelEditBtn.classList.remove('d-none');
          reviewForm.classList.remove('hidden');
          reviewForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }

      const delBtn = col.querySelector('.btn-eliminar-resena');
      if (delBtn && puedeGestionar) {
        delBtn.addEventListener('click', function () {
          if (String(editingId) === String(r.id)) {
            editingId = null;
            reviewForm.reset();
            reviewForm.classList.add('hidden');
            if (cancelEditBtn) cancelEditBtn.classList.add('d-none');
            if (submitBtnRev) submitBtnRev.textContent = 'Publicar Opinión';
          }
          const filtrada = obtenerResenas().filter(function (item) {
            return String(item.id) !== String(r.id);
          });
          quitarDeMisResenas(r.id);
          guardarResenas(filtrada);
          renderReviews(filtrada);
        });
      }
    });

    const total = reviews.length;
    const avg = total > 0 ? (totalScore / total).toFixed(1) : '0.0';

    const avgEl = document.getElementById('average-score');
    const countEl = document.getElementById('total-reviews-count');
    const starsInner = document.getElementById('stars-inner');

    if (avgEl) avgEl.textContent = avg;
    if (countEl) countEl.textContent = 'Basado en ' + total + ' evaluación' + (total !== 1 ? 'es' : '');
    if (starsInner) starsInner.style.width = ((avg / 5) * 100) + '%';

    for (let i = 1; i <= 5; i++) {
      const pct = total > 0 ? ((counts[i] / total) * 100).toFixed(0) : 0;
      const bar = document.getElementById('bar-' + i);
      const count = document.getElementById('count-' + i);
      if (bar) bar.style.width = pct + '%';
      if (count) count.textContent = counts[i];
    }
  }

  actualizarBotonAdmin();
  renderReviews(obtenerResenas());
})();

/* Sistema de Agendamiento de Inspección */
(function () {
  const agendarForm      = document.getElementById('agendarForm');
  const agendarSuccess   = document.getElementById('agendarSuccess');
  const alertaAgendar    = document.getElementById('alerta-agendar');
  const agendarSubmitBtn = document.getElementById('agendarSubmitBtn');
  const fechaInput       = document.getElementById('agendar-fecha');
  const telAgendarInput  = document.getElementById('agendar-telefono');
  const btnNuevaCita     = document.getElementById('btn-nueva-cita');

  document.querySelectorAll('.btn-abrir-agendar').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const modalEl = document.getElementById('modalAgendar');
      if (window.bootstrap && modalEl) {
        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });
  });

  if (!agendarForm) return;

  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  if (fechaInput) {
    fechaInput.min = `${yyyy}-${mm}-${dd}`;

    fechaInput.addEventListener('change', function () {
      if (!this.value) return;
      const partes = this.value.split('-');
      const fechaSeleccionada = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
      if (fechaSeleccionada.getDay() === 0) {
        mostrarErrorAgendar('Nuestro horario de inspecciones es de lunes a sábado. Por favor selecciona otro día.');
        this.value = '';
      } else {
        ocultarErrorAgendar();
      }
    });
  }

  if (telAgendarInput) {
    telAgendarInput.addEventListener('input', function (e) {
      e.target.value = e.target.value.replace(/[^\d\s\-\+\(\)]/g, '');
    });
  }

  function mostrarErrorAgendar(msg) {
    if (!alertaAgendar) return;
    alertaAgendar.textContent = msg;
    alertaAgendar.classList.remove('d-none');
  }

  function ocultarErrorAgendar() {
    if (!alertaAgendar) return;
    alertaAgendar.classList.add('d-none');
  }

  agendarForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    ocultarErrorAgendar();

    const nombre    = document.getElementById('agendar-nombre').value.trim();
    const telefono  = document.getElementById('agendar-telefono').value.trim();
    const correo    = document.getElementById('agendar-correo').value.trim();
    const servicio  = document.getElementById('agendar-servicio').value;
    const fecha     = document.getElementById('agendar-fecha').value;
    const horario   = document.getElementById('agendar-horario').value;
    const direccion = document.getElementById('agendar-direccion').value.trim();
    const notas     = document.getElementById('agendar-notas').value.trim();

    if (nombre.length < 2) {
      return mostrarErrorAgendar('Por favor ingresa tu nombre completo.');
    }
    if (!/^[\d\s\-\+\(\)]{7,15}$/.test(telefono)) {
      return mostrarErrorAgendar('Por favor ingresa un número de teléfono válido.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      return mostrarErrorAgendar('Por favor ingresa un correo electrónico válido.');
    }
    if (!servicio) {
      return mostrarErrorAgendar('Por favor selecciona el tipo de inspección.');
    }
    if (!fecha) {
      return mostrarErrorAgendar('Por favor selecciona una fecha en el calendario.');
    }
    if (!horario) {
      return mostrarErrorAgendar('Por favor selecciona un bloque de horario.');
    }
    if (direccion.length < 4) {
      return mostrarErrorAgendar('Por favor indica el sector o dirección de la propiedad.');
    }

    const btnText    = agendarSubmitBtn.querySelector('.btn-text');
    const btnLoading = agendarSubmitBtn.querySelector('.btn-loading');
    btnText.classList.add('d-none');
    btnLoading.classList.remove('d-none');
    agendarSubmitBtn.disabled = true;

    try {
      const response = await fetch(agendarForm.action, {
        method: 'POST',
        body: new FormData(agendarForm),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const resumenEl = document.getElementById('agendar-resumen-texto');
        if (resumenEl) {
          resumenEl.textContent = `Cita solicitada para el ${fecha} en horario de ${horario}. Nos comunicaremos contigo pronto para confirmar.`;
        }

        const textoWA = `Hola Coteraf, acabo de agendar una inspección desde la web.\n\n` +
                        `*Nombre:* ${nombre}\n` +
                        `*Servicio:* ${servicio}\n` +
                        `*Fecha solicitada:* ${fecha}\n` +
                        `*Horario:* ${horario}\n` +
                        `*Ubicación:* ${direccion}` +
                        (notas ? `\n*Notas:* ${notas}` : '');

        const btnWaAgendar = document.getElementById('btn-wa-agendar');
        if (btnWaAgendar) {
          btnWaAgendar.href = `https://wa.me/18098572878?text=${encodeURIComponent(textoWA)}`;
        }

        agendarForm.classList.add('d-none');
        agendarSuccess.classList.remove('d-none');
      } else {
        mostrarErrorAgendar('Hubo un problema al enviar la solicitud de cita. Por favor, intenta de nuevo.');
      }
    } catch (error) {
      mostrarErrorAgendar('Error de conexión. Revisa tu internet e intenta de nuevo.');
    } finally {
      btnText.classList.remove('d-none');
      btnLoading.classList.add('d-none');
      agendarSubmitBtn.disabled = false;
    }
  });

  if (btnNuevaCita) {
    btnNuevaCita.addEventListener('click', function () {
      agendarForm.reset();
      ocultarErrorAgendar();
      agendarSuccess.classList.add('d-none');
      agendarForm.classList.remove('d-none');
    });
  }
})();