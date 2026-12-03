# Pruebas Automatizadas con Selenium WebDriver - Coteraf S.R.L.

Suite de pruebas funcionales automatizadas desarrolladas en **Python + Selenium WebDriver + Pytest** sobre la aplicación web **Coteraf S.R.L.** (módulo de autenticación administrativa y gestión CRUD de evaluaciones de clientes).

## Enlace al Tablero de Historias de Usuario (Jira)
- **Tablero:** https://josuecordero2006.atlassian.net/jira/software/projects/SCRUM/boards/1?filter=&groupBy=none
- **Invitación directa:** https://id.atlassian.com/invite/p/jira-software?id=Hr0EtMTmQsqXVUCJYQ57sQ

## Estructura del Proyecto
- `index.html`, `styles.css`, `script.js`: Aplicación web de Coteraf S.R.L. con autenticación y CRUD.
- `tests/conftest.py`: Configuración de WebDriver y captura automática de evidencias.
- `tests/test_coteraf.py`: 15 casos de prueba automatizados (Camino Feliz, Negativos y Límites) para HU-01 a HU-05.
- `tests/capturas/`: Capturas de pantalla generadas por escenario.
- `reporte_pruebas.html`: Reporte HTML autocontenido con resultados y capturas incrustadas.

## Ejecución de las Pruebas
```bash
pip install selenium pytest pytest-html
python -m pytest -v --html=reporte_pruebas.html --self-contained-html