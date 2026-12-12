# Dispatch - Planificador de despacho de promociones

Proyecto didactico SAPUI5 freestyle con TypeScript para las actividades 1-5 del
trabajo final. Incluye modo de demostracion sin SAP y un adaptador OData V4
provisional. **No se ha realizado conexion real a S4HANA2025.**

## Inicio

1. Instalar Node.js LTS y ejecutar `npm install`.
2. Ejecutar `npm start` y abrir el navegador.
3. `REMOTE_ENABLED = false` en `webapp/service/ODataConfig.ts`.
4. Seleccionar `1000000112` y `1000000290`: total simulado 436 ST.
5. Retirar el segundo: total simulado 201 ST.
6. Probar cupos 0, 400, 436 y 450.

## Para conectar SAP

- Examinar el $metadata real de ZPTC_UI_TICKET_V4.
- Sustituir MAPPING, entity sets, condiciones de elegibilidad y servicio raíz.
- Configurar el proxy UI5 hacia el sistema y autenticación.
- Activar `REMOTE_ENABLED = true`; nunca incluir contraseñas en el repositorio.
- Si las posiciones solo se exponen por navegación, adaptar getPositions().
- Ajustar filtro por fecha al tipo Edm.Date/Edm.DateTimeOffset.
- Revalidar totales, pagina de resultados y búsquedas contra el sistema.

## Limitaciones

Los datos demo son didacticos; sus valores coinciden deliberadamente con
los totales de referencia proporcionados en las capturas, pero **no son
capturas ni resultados del sistema real**. Los nombres técnicos del adaptador
OData son marcadores que deben verificarse con el servicio. Este material
no constituye prueba de ejecución en el entorno SAP.
