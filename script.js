document.addEventListener("DOMContentLoaded", () => {
  // 1. Año dinámico en el footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Menú móvil hamburguesa
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const links = document.querySelectorAll(".nav-link");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
      const icon = menuToggle.querySelector("i");
      if (navLinks.classList.contains("active")) {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-xmark");
      } else {
        icon.classList.remove("fa-xmark");
        icon.classList.add("fa-bars");
      }
    });

    links.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        const icon = menuToggle.querySelector("i");
        icon.classList.remove("fa-xmark");
        icon.classList.add("fa-bars");
      });
    });
  }

  // 3. Resaltar enlace activo al hacer scroll
  const sections = document.querySelectorAll("section[id]");
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    sections.forEach((section) => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120;
      const sectionId = section.getAttribute("id");
      const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLink.classList.add("active");
        } else {
          navLink.classList.remove("active");
        }
      }
    });
  });

  // 4. Envío real del formulario de cotización a través de Formspree
  const form = document.getElementById("cotizacion-form");
  const feedback = document.getElementById("form-feedback");

  if (form && feedback) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Enviando solicitud...';

      const formData = new FormData(form);

      try {
        const response = await fetch(form.action, {
          method: form.method,
          body: formData,
          headers: {
            Accept: "application/json",
          },
        });

        if (response.ok) {
          const nombre = document.getElementById("nombre").value.trim();
          const servicio = document.getElementById("servicio").value;

          feedback.className = "form-feedback success";
          feedback.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>
            <strong>¡Solicitud enviada con éxito, ${escaparHTML(nombre)}!</strong><br>
            Hemos recibido tu solicitud para <em>${escaparHTML(servicio)}</em> en nuestro correo. Nuestro equipo técnico se comunicará contigo a la brevedad.
          `;
          form.reset();
        } else {
          const data = await response.json();
          throw new Error(
            data.errors
              ? data.errors.map((err) => err.message).join(", ")
              : "Error al enviar el formulario"
          );
        }
      } catch (error) {
        feedback.className = "form-feedback error";
        feedback.innerHTML = `
          <i class="fa-solid fa-triangle-exclamation"></i>
          <strong>No se pudo enviar por el formulario.</strong><br>
          Por favor, contáctanos directamente por WhatsApp al <a href="https://wa.me/18099124200" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">(809) 912-4200</a>.
        `;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }

  // =========================================================
  // 5. SISTEMA DE RESEÑAS GLOBAL CON SUPABASE + MODERACIÓN
  // =========================================================
  const SUPABASE_URL = "https://fngfgmffizszzxxyuzpp.supabase.co";
  const SUPABASE_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZuZ2ZnbWZmaXpzenp4eHl1enBwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NzQ0OTcsImV4cCI6MjA5MTE1MDQ5N30.D27Z-f9aI5Z6B-B8W_uL16bK_9vI7N6Y3wO2c_tY3p8";

  const supabaseClient =
    window.supabase && SUPABASE_URL !== "TU_SUPABASE_URL_AQUI"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;

  // Sanitización contra XSS para textos ingresados por usuarios
  function escaparHTML(texto) {
    if (texto === null || texto === undefined) return "";
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Verificación de credenciales mediante hash SHA-256 (sin texto plano visible)
  const HASH_USUARIO_ADMIN =
    "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918";
  const HASH_CLAVE_ADMIN =
    "700b6959dc9812b17a9f23bb159f96e8405a6549a6ed1b9aa7569e5086a07625";

  async function sha256(mensaje) {
    const msgBuffer = new TextEncoder().encode(mensaje);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  let esAdmin = sessionStorage.getItem("coteraf_admin_logged") === "true";

  const btnAbrirLogin = document.getElementById("btn-abrir-login");
  const modalLogin = document.getElementById("modal-login");
  const btnCerrarLogin = document.getElementById("btn-cerrar-login");
  const formLoginAdmin = document.getElementById("form-login-admin");
  const loginError = document.getElementById("login-error");

  function actualizarEstadoAdminUI() {
    if (!btnAbrirLogin) return;
    if (esAdmin) {
      btnAbrirLogin.classList.add("logged-in");
      btnAbrirLogin.title = "Modo Admin Activo (Clic para cerrar sesión)";
      btnAbrirLogin.innerHTML =
        '<i class="fa-solid fa-user-check"></i> Admin';
    } else {
      btnAbrirLogin.classList.remove("logged-in");
      btnAbrirLogin.title = "Acceso Administrativo";
      btnAbrirLogin.innerHTML = '<i class="fa-solid fa-user-shield"></i>';
    }
  }

  actualizarEstadoAdminUI();

  if (btnAbrirLogin && modalLogin) {
    btnAbrirLogin.addEventListener("click", () => {
      if (esAdmin) {
        if (confirm("¿Deseas cerrar la sesión de administrador?")) {
          esAdmin = false;
          sessionStorage.removeItem("coteraf_admin_logged");
          actualizarEstadoAdminUI();
          cargarResenas();
        }
      } else {
        modalLogin.classList.remove("hidden");
        if (loginError) loginError.classList.add("hidden");
      }
    });
  }

  if (btnCerrarLogin && modalLogin) {
    btnCerrarLogin.addEventListener("click", () => {
      modalLogin.classList.add("hidden");
    });
  }

  if (formLoginAdmin) {
    formLoginAdmin.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = document.getElementById("usuario-admin").value.trim();
      const pass = document.getElementById("clave-admin").value.trim();

      const [hashUser, hashPass] = await Promise.all([
        sha256(user),
        sha256(pass),
      ]);

      if (hashUser === HASH_USUARIO_ADMIN && hashPass === HASH_CLAVE_ADMIN) {
        esAdmin = true;
        sessionStorage.setItem("coteraf_admin_logged", "true");
        modalLogin.classList.add("hidden");
        formLoginAdmin.reset();
        actualizarEstadoAdminUI();
        cargarResenas();
      } else {
        if (loginError) loginError.classList.remove("hidden");
      }
    });
  }

  const btnAbrirForm = document.getElementById("btn-abrir-form-resena");
  const btnCerrarForm = document.getElementById("btn-cerrar-form-resena");
  const contenedorForm = document.getElementById("contenedor-form-resena");
  const formResena = document.getElementById("form-nueva-resena");
  const estrellasSelector = document.querySelectorAll("#selector-estrellas i");
  const inputCalificacion = document.getElementById("resena-calificacion");
  const listaResenasEl = document.getElementById("lista-resenas");

  if (btnAbrirForm && contenedorForm) {
    btnAbrirForm.addEventListener("click", () => {
      contenedorForm.classList.remove("hidden");
      contenedorForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  if (btnCerrarForm && contenedorForm) {
    btnCerrarForm.addEventListener("click", () => {
      contenedorForm.classList.add("hidden");
    });
  }

  // Selector interactivo de estrellas
  if (estrellasSelector.length > 0 && inputCalificacion) {
    estrellasSelector.forEach((estrella) => {
      estrella.addEventListener("click", () => {
        const valor = parseInt(estrella.getAttribute("data-valor"), 10);
        inputCalificacion.value = valor;
        estrellasSelector.forEach((s, index) => {
          if (index < valor) {
            s.classList.add("active");
          } else {
            s.classList.remove("active");
          }
        });
      });
    });
  }

  async function cargarResenas() {
    if (!listaResenasEl) return;

    if (!supabaseClient) {
      listaResenasEl.innerHTML =
        '<p class="reviews-loading">Configura tu conexión a Supabase en script.js para ver las reseñas.</p>';
      return;
    }

    listaResenasEl.innerHTML =
      '<p class="reviews-loading"><i class="fa-solid fa-spinner fa-spin"></i> Cargando opiniones de clientes...</p>';

    const { data, error } = await supabaseClient
      .from("resenas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error cargando reseñas:", error);
      listaResenasEl.innerHTML =
        '<p class="reviews-loading">No se pudieron cargar las reseñas en este momento.</p>';
      return;
    }

    renderizarResenas(data || []);
  }

  function formatearFecha(isoString) {
    if (!isoString) return "Reciente";
    const fecha = new Date(isoString);
    return fecha.toLocaleDateString("es-DO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function renderizarResenas(resenas) {
    if (!listaResenasEl) return;
    listaResenasEl.innerHTML = "";

    const total = resenas.length;
    const conteo = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sumaPuntos = 0;

    resenas.forEach((r) => {
      const cal = Math.min(5, Math.max(1, parseInt(r.calificacion, 10) || 5));
      conteo[cal]++;
      sumaPuntos += cal;
    });

    const promedio = total > 0 ? (sumaPuntos / total).toFixed(1) : "5.0";
    const promedioTexto = document.getElementById("promedio-texto");
    const totalResenasTexto = document.getElementById("total-resenas-texto");

    if (promedioTexto) promedioTexto.textContent = `${promedio} de 5`;
    if (totalResenasTexto) {
      totalResenasTexto.textContent =
        total === 1
          ? "Basado en 1 calificación global"
          : `Basado en ${total} calificaciones globales`;
    }

    for (let i = 5; i >= 1; i--) {
      const porcentaje = total > 0 ? Math.round((conteo[i] / total) * 100) : 0;
      const barraEl = document.getElementById(`barra-${i}`);
      const porcentajeEl = document.getElementById(`porcentaje-${i}`);
      if (barraEl) barraEl.style.width = `${porcentaje}%`;
      if (porcentajeEl) porcentajeEl.textContent = `${porcentaje}%`;
    }

    if (total === 0) {
      listaResenasEl.innerHTML =
        '<p class="reviews-loading">Aún no hay reseñas publicadas. ¡Sé el primero en compartir tu experiencia!</p>';
      return;
    }

    resenas.forEach((r) => {
      const cal = Math.min(5, Math.max(1, parseInt(r.calificacion, 10) || 5));
      let estrellasHTML = "";
      for (let i = 1; i <= 5; i++) {
        estrellasHTML +=
          i <= cal
            ? '<i class="fa-solid fa-star"></i>'
            : '<i class="fa-regular fa-star"></i>';
      }

      const botonEliminarHTML = esAdmin
        ? `<button type="button" class="btn-delete-review" data-id="${escaparHTML(r.id)}"><i class="fa-solid fa-trash-can"></i> Eliminar</button>`
        : "";

      const item = document.createElement("div");
      item.className = "review-item";
      item.innerHTML = `
        <div class="review-header-top">
          <div class="review-author">
            <div class="author-avatar"><i class="fa-solid fa-user"></i></div>
            <span class="author-name">${escaparHTML(r.nombre)}</span>
          </div>
          ${botonEliminarHTML}
        </div>
        <div class="review-rating-row">
          <div class="review-stars">${estrellasHTML}</div>
          <span class="verified-badge"><i class="fa-solid fa-circle-check"></i> Servicio Verificado: ${escaparHTML(r.servicio)}</span>
        </div>
        <div class="review-date">Publicado el ${escaparHTML(formatearFecha(r.created_at))}</div>
        <p class="review-body">${escaparHTML(r.comentario)}</p>
      `;
      listaResenasEl.appendChild(item);
    });

    if (esAdmin) {
      document.querySelectorAll(".btn-delete-review").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          if (
            confirm(
              "¿Estás seguro de que deseas eliminar esta reseña permanentemente?"
            )
          ) {
            await eliminarResena(id);
          }
        });
      });
    }
  }

  async function eliminarResena(id) {
    if (!supabaseClient || !esAdmin) return;
    const { error } = await supabaseClient.from("resenas").delete().eq("id", id);
    if (error) {
      alert("Error al eliminar la reseña: " + error.message);
    } else {
      cargarResenas();
    }
  }

  if (formResena) {
    formResena.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!supabaseClient) {
        alert("La base de datos aún no está conectada.");
        return;
      }

      const submitBtn = formResena.querySelector('button[type="submit"]');
      const originalHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Publicando...';

      const nombre = document.getElementById("resena-nombre").value.trim();
      const servicio = document.getElementById("resena-servicio").value;
      const calificacion = parseInt(
        document.getElementById("resena-calificacion").value,
        10
      );
      const comentario = document
        .getElementById("resena-comentario")
        .value.trim();

      if (
        !nombre ||
        !comentario ||
        isNaN(calificacion) ||
        calificacion < 1 ||
        calificacion > 5
      ) {
        alert("Por favor completa todos los campos correctamente.");
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHTML;
        return;
      }

      const { error } = await supabaseClient.from("resenas").insert([
        {
          nombre,
          servicio,
          calificacion,
          comentario,
        },
      ]);

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHTML;

      if (error) {
        alert("No se pudo guardar tu reseña: " + error.message);
        return;
      }

      formResena.reset();
      inputCalificacion.value = "5";
      estrellasSelector.forEach((s) => s.classList.add("active"));
      contenedorForm.classList.add("hidden");

      cargarResenas();
    });
  }

  cargarResenas();
});