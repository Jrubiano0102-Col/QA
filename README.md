# Proyecto final de calidad de software - ESEIT

**Página elegida:** SauceDemo · **API:** local (`05_Postman/api.cjs`)

## Integrantes y aportes
| Nombre | Aporte |
|---|---|
| [Integrante 1] | [aporte real] |
| [Integrante 2] | [aporte real] |
| [Integrante 3] | [aporte real] |

**Repositorio:** [enlace a GitHub]  
**Video:** [enlace, si no va en MP4]

## Requisitos
Node.js 20 o superior, Postman de escritorio, k6, conexión a internet.

## Cómo reproducir
### Playwright
    cd 04_Playwright
    npm ci
    npx playwright install chromium
    npm test
    npm run reporte

MAN-10 falla a propósito si el sitio permite comprar con el carrito vacío (hallazgo H-01).

### API local (dejar la terminal abierta)
    cd 05_Postman
    node api.cjs

### Postman
Importar `coleccion.json` y `entorno_local.json`, elegir el entorno **Local**, ejecutar con Run collection y exportar el resumen en `05_Postman/`.

### k6 (en otra terminal; Windows: `winget install k6`)
    cd 06_k6
    k6 run --summary-export resultados/humo.json humo.js > resultados/salida_humo.txt
    k6 run --summary-export resultados/carga.json carga.js > resultados/salida_carga.txt

Las carpetas `referencia` y `resultados_referencia` contienen una ejecución previa en Linux (con Newman y k6 1.3.0), solo para comparar.

## Uso de inteligencia artificial
Claude (Anthropic) ayudó a redactar el plan, los casos, las pruebas, los scripts y los borradores, y ejecutó la API y k6 como referencia. Las pruebas web se validaron contra una copia local del código público de SauceDemo, no contra el sitio publicado.
Verificación del equipo: [describir qué ejecutaron y revisaron].
