'use strict';

const mainNav     = document.getElementById('mainNav');
const navLinks    = document.querySelectorAll('.nav-custom[href^="#"]');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn   = document.getElementById('submitBtn');

const handleScroll = () => {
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
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();

    const navbarToggle = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('#navbarNav');
    if (navbarCollapse && navbarCollapse.classList.contains('show')) {
      navbarToggle.click();
    }

    const headerHeight = document.getElementById('mainHeader').offsetHeight;
    const targetTop = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

    window.scrollTo({
      top: targetTop,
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
  const valid  = field.validate(field.el.value);

  if (!valid) {
    field.el.classList.add('is-invalid');
    field.errorEl.classList.add('show');
  } else {
    field.el.classList.remove('is-invalid');
    field.errorEl.classList.remove('show');
  }

  return valid;
};

Object.keys(fields).forEach(key => {
  const { el } = fields[key];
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

        const urlWhatsApp = `https://wa.me/8098572878?text=${encodeURIComponent(textoWA)}`;

        if (formSuccess) {
          const btnSuccessWA = formSuccess.querySelector('a');
          if (btnSuccessWA) {
            btnSuccessWA.href = urlWhatsApp;
            btnSuccessWA.target = '_blank';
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

window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});

/* Sistema de Login y Reseñas */
(function () {
  const STORAGE_KEY = 'coteraf_resenas_v1';

  const resenasBase = [
    { id: 1, name: 'Ing. Carlos Manuel', rating: 5, comment: 'Excelente servicio técnico. Detectaron una filtración oculta en la losa sin tener que picar todo el baño.' },
    { id: 2, name: 'Arq. Sofía Méndez', rating: 5, comment: 'El informe con cámara termográfica fue clave para reclamar los vicios constructivos antes de recibir el apartamento.' },
    { id: 3, name: 'Roberto Santana', rating: 5, comment: 'Muy puntuales y profesionales. Usaron el geófono y encontraron exactamente la tubería rota en el patio.' },
    { id: 4, name: 'Dra. Patricia Gómez', rating: 4, comment: 'Buena atención y diagnóstico rápido. Nos entregaron el reporte fotográfico completo en menos de 24 horas.' },
    { id: 5, name: 'Luis Fernando Díaz', rating: 5, comment: 'Contratamos la inspección pre-compra de nuestro apartamento en Piantini y nos ahorraron miles de pesos en reparaciones.' },
    { id: 6, name: 'Constructora del Caribe', rating: 5, comment: 'Aliados confiables para diseños hidrosanitarios preventivos y supervisión técnica en nuestras obras residenciales.' },
    { id: 7, name: 'María Elena Torres', rating: 5, comment: 'Tenía meses con humedad en la habitación principal y nadie daba con el origen hasta que vino el equipo de Coteraf.' },
    { id: 8, name: 'José Alejandro Pérez', rating: 4, comment: 'Explican todo con mucha claridad y ofrecen soluciones realistas sin obras innecesarias. Totalmente recomendados.' }
  ];

  function obtenerResenas() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resenasBase));
        return [...resenasBase];
      }
      return JSON.parse(data);
    } catch (e) {
      return [...resenasBase];
    }
  }

  function guardarResenas(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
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

      if (editingId !== null) {
        const index = lista.findIndex(function (r) { return String(r.id) === String(editingId); });
        if (index !== -1) {
          lista[index] = { id: lista[index].id, name: name, rating: selectedRating, comment: comment };
        }
      } else {
        const nuevoId = lista.length > 0 ? Math.max.apply(null, lista.map(function (r) { return Number(r.id) || 0; })) + 1 : 1;
        lista.unshift({ id: nuevoId, name: name, rating: selectedRating, comment: comment });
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

    reviews.forEach(function (r) {
      totalScore += r.rating;
      counts[r.rating] = (counts[r.rating] || 0) + 1;

      const col = document.createElement('div');
      col.className = 'col-md-6 col-lg-4';
      col.setAttribute('data-review-id', r.id);

      let starsHTML = '';
      for (let i = 0; i < 5; i++) {
        starsHTML += '<i class="bi bi-star-fill me-1" style="color: ' + (i < r.rating ? 'var(--yellow)' : 'var(--gray-200)') + '"></i>';
      }

      const initials = r.name.split(' ').map(function (n) { return n[0]; }).join('').substring(0, 2).toUpperCase();

      col.innerHTML =
        '<div class="testimonial-card">' +
          '<div class="d-flex justify-content-between align-items-center mb-3">' +
            '<div class="stars mb-0">' + starsHTML + '</div>' +
            (esAdmin
              ? '<div class="d-flex gap-1">' +
                  '<button type="button" class="btn btn-sm btn-outline-warning btn-editar-resena">Editar</button>' +
                  '<button type="button" class="btn btn-sm btn-outline-danger btn-eliminar-resena">Eliminar</button>' +
                '</div>'
              : '') +
          '</div>' +
          '<p class="testimonial-text">"' + r.comment + '"</p>' +
          '<div class="testimonial-author">' +
            '<div class="author-avatar">' + initials + '</div>' +
            '<div>' +
              '<strong>' + r.name + '</strong>' +
              '<span>Cliente Verificado</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      reviewsGrid.appendChild(col);

      if (esAdmin) {
        const editBtn = col.querySelector('.btn-editar-resena');
        const delBtn = col.querySelector('.btn-eliminar-resena');

        if (editBtn) {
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

        if (delBtn) {
          delBtn.addEventListener('click', function () {
            const filtrada = obtenerResenas().filter(function (item) {
              return String(item.id) !== String(r.id);
            });
            guardarResenas(filtrada);
            renderReviews(filtrada);
          });
        }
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
