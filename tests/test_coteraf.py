import os
import time
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

APP_URL = "file:///" + os.path.abspath("index.html").replace("\\", "/")


def iniciar_sesion_admin(driver):
    driver.get(APP_URL)
    btn_admin = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.ID, "btn-abrir-login"))
    )
    btn_admin.click()
    WebDriverWait(driver, 10).until(
        EC.visibility_of_element_located((By.ID, "usuario-admin"))
    )
    driver.find_element(By.ID, "usuario-admin").send_keys("admin")
    driver.find_element(By.ID, "clave-admin").send_keys("coteraf2026")
    driver.find_element(By.ID, "btn-ingresar").click()
    WebDriverWait(driver, 10).until(
        EC.visibility_of_element_located((By.ID, "btn-cerrar-sesion"))
    )
    time.sleep(0.5)


# ==========================================
# HU-01: Inicio de sesión administrativo
# ==========================================

def test_hu01_login_camino_feliz(driver):
    iniciar_sesion_admin(driver)
    btn_salir = driver.find_element(By.ID, "btn-cerrar-sesion")
    assert btn_salir.is_displayed()
    botones_editar = driver.find_elements(By.CLASS_NAME, "btn-editar-resena")
    assert len(botones_editar) > 0


def test_hu01_login_negativo_credenciales_invalidas(driver):
    driver.get(APP_URL)
    driver.find_element(By.ID, "btn-abrir-login").click()
    WebDriverWait(driver, 10).until(
        EC.visibility_of_element_located((By.ID, "usuario-admin"))
    )
    driver.find_element(By.ID, "usuario-admin").send_keys("usuario_malo")
    driver.find_element(By.ID, "clave-admin").send_keys("clave_mala")
    driver.find_element(By.ID, "btn-ingresar").click()

    alerta = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.ID, "alerta-login"))
    )
    assert "Credenciales incorrectas" in alerta.text


def test_hu01_login_limites_campos_cortos_y_vacios(driver):
    driver.get(APP_URL)
    driver.find_element(By.ID, "btn-abrir-login").click()
    WebDriverWait(driver, 10).until(
        EC.visibility_of_element_located((By.ID, "usuario-admin"))
    )
    driver.find_element(By.ID, "usuario-admin").send_keys("ab")
    driver.find_element(By.ID, "clave-admin").send_keys("1234")
    driver.find_element(By.ID, "btn-ingresar").click()

    alerta = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.ID, "alerta-login"))
    )
    assert "entre 3 y 20 caracteres" in alerta.text


# ==========================================
# HU-02: Registro de nueva evaluación (Crear)
# ==========================================

def test_hu02_crear_resena_camino_feliz(driver):
    driver.get(APP_URL)
    seccion = driver.find_element(By.ID, "testimonios")
    driver.execute_script("arguments[0].scrollIntoView();", seccion)
    time.sleep(0.3)

    total_inicial = len(driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card"))

    driver.find_element(By.ID, "toggle-review-form").click()
    driver.find_element(By.ID, "reviewer-name").send_keys("Ing. Pedro Ramírez")
    driver.find_element(By.ID, "reviewer-comment").send_keys(
        "Excelente inspección térmica en nuestro edificio residencial."
    )
    driver.find_element(By.ID, "review-submit-btn").click()
    time.sleep(0.4)

    tarjetas = driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card")
    assert len(tarjetas) == total_inicial + 1
    assert "Ing. Pedro Ramírez" in tarjetas[0].text


def test_hu02_crear_resena_negativo_campos_vacios(driver):
    driver.get(APP_URL)
    seccion = driver.find_element(By.ID, "testimonios")
    driver.execute_script("arguments[0].scrollIntoView();", seccion)
    driver.find_element(By.ID, "toggle-review-form").click()
    driver.find_element(By.ID, "review-submit-btn").click()

    alerta = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.ID, "alerta-resena"))
    )
    assert "obligatorios" in alerta.text


def test_hu02_crear_resena_limites_longitud(driver):
    driver.get(APP_URL)
    seccion = driver.find_element(By.ID, "testimonios")
    driver.execute_script("arguments[0].scrollIntoView();", seccion)
    driver.find_element(By.ID, "toggle-review-form").click()

    driver.find_element(By.ID, "reviewer-name").send_keys("Ana")
    driver.find_element(By.ID, "reviewer-comment").send_keys("Corto")
    driver.find_element(By.ID, "review-submit-btn").click()

    alerta = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.ID, "alerta-resena"))
    )
    assert "entre 10 y 300 caracteres" in alerta.text


# ==========================================
# HU-03: Visualización de evaluaciones (Leer)
# ==========================================

def test_hu03_leer_resenas_camino_feliz(driver):
    driver.get(APP_URL)
    seccion = driver.find_element(By.ID, "testimonios")
    driver.execute_script("arguments[0].scrollIntoView();", seccion)
    time.sleep(0.3)

    tarjetas = driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card")
    promedio = driver.find_element(By.ID, "average-score").text
    assert len(tarjetas) >= 8
    assert float(promedio) > 0


def test_hu03_leer_negativo_sin_botones_admin_visitante(driver):
    driver.get(APP_URL)
    seccion = driver.find_element(By.ID, "testimonios")
    driver.execute_script("arguments[0].scrollIntoView();", seccion)

    botones_editar = driver.find_elements(By.CLASS_NAME, "btn-editar-resena")
    botones_eliminar = driver.find_elements(By.CLASS_NAME, "btn-eliminar-resena")
    assert len(botones_editar) == 0
    assert len(botones_eliminar) == 0


def test_hu03_leer_limites_desglose_estrellas_1_a_5(driver):
    driver.get(APP_URL)
    for estrella in range(1, 6):
        contador = driver.find_element(By.ID, f"count-{estrella}")
        assert int(contador.text) >= 0


# ==========================================
# HU-04: Actualización de evaluación (Actualizar)
# ==========================================

def test_hu04_editar_resena_camino_feliz(driver):
    iniciar_sesion_admin(driver)
    btn_editar = driver.find_elements(By.CLASS_NAME, "btn-editar-resena")[0]
    btn_editar.click()
    time.sleep(0.3)

    campo_nombre = driver.find_element(By.ID, "reviewer-name")
    campo_nombre.clear()
    campo_nombre.send_keys("Ing. Carlos Manuel (Actualizado)")
    driver.find_element(By.ID, "review-submit-btn").click()
    time.sleep(0.4)

    primera_tarjeta = driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card")[0]
    assert "Ing. Carlos Manuel (Actualizado)" in primera_tarjeta.text


def test_hu04_editar_resena_negativo_campo_vacio(driver):
    iniciar_sesion_admin(driver)
    driver.find_elements(By.CLASS_NAME, "btn-editar-resena")[0].click()
    time.sleep(0.3)

    campo_comentario = driver.find_element(By.ID, "reviewer-comment")
    campo_comentario.clear()
    driver.find_element(By.ID, "review-submit-btn").click()

    alerta = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.ID, "alerta-resena"))
    )
    assert "obligatorios" in alerta.text


def test_hu04_editar_resena_limites_nombre_largo(driver):
    iniciar_sesion_admin(driver)
    driver.find_elements(By.CLASS_NAME, "btn-editar-resena")[0].click()
    time.sleep(0.3)

    campo_nombre = driver.find_element(By.ID, "reviewer-name")
    campo_nombre.clear()
    campo_nombre.send_keys("X" * 55)
    driver.find_element(By.ID, "review-submit-btn").click()

    alerta = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.ID, "alerta-resena"))
    )
    assert "entre 3 y 50 caracteres" in alerta.text


# ==========================================
# HU-05: Eliminación de evaluación (Eliminar)
# ==========================================

def test_hu05_eliminar_resena_camino_feliz(driver):
    iniciar_sesion_admin(driver)
    total_antes = len(driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card"))

    btn_eliminar = driver.find_elements(By.CLASS_NAME, "btn-eliminar-resena")[0]
    btn_eliminar.click()
    time.sleep(0.4)

    total_despues = len(driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card"))
    assert total_despues == total_antes - 1


def test_hu05_eliminar_negativo_tras_cerrar_sesion(driver):
    iniciar_sesion_admin(driver)
    driver.find_element(By.ID, "btn-cerrar-sesion").click()
    time.sleep(0.3)

    botones_eliminar = driver.find_elements(By.CLASS_NAME, "btn-eliminar-resena")
    assert len(botones_eliminar) == 0


def test_hu05_eliminar_limites_multiples_registros(driver):
    iniciar_sesion_admin(driver)
    total_antes = len(driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card"))

    driver.find_elements(By.CLASS_NAME, "btn-eliminar-resena")[0].click()
    time.sleep(0.3)
    driver.find_elements(By.CLASS_NAME, "btn-eliminar-resena")[0].click()
    time.sleep(0.3)

    total_despues = len(driver.find_elements(By.CSS_SELECTOR, "#reviews-grid .testimonial-card"))
    assert total_despues == total_antes - 2