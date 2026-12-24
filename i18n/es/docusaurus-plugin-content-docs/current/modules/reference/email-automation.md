---
id: email-automation
title: "Correo y automatizaciones"
description: "Personalice las plantillas de los correos transaccionales y ejecute flujos de trabajo que reaccionan a eventos de pedidos, clientes, carritos e inventario, con reglas, esperas y acciones."
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## Objetivo {#goal}

Ofrecer a quienes administran tiendas plantillas de correo personalizables y flujos de trabajo automatizados para mantener la relación con los clientes, de forma parecida a AutomateWoo.

## Clave de autorización {#entitlement-key}

`email_automation`

## Planes que lo incluyen {#available-plans}

- Business
- Enterprise

## Funciones {#features}

### Sistema de plantillas de correo {#email-template-system}

- Personalización del perfil de marca:
  - Logotipo, colores (principal, secundario, texto, fondo)
  - Tipografía (familia de fuente, texto del pie de página)
  - Enlaces a redes sociales (Facebook, Twitter, Instagram, LinkedIn, YouTube, Pinterest)
  - CSS personalizado
- Editor de plantillas:
  - Asunto, encabezado, cuerpo (HTML + texto sin formato)
  - Marcadores dinámicos con vista previa en vivo
  - Envío de correos de prueba
- Reemplazo de los correos de WooCommerce:
  - Interruptor para usar plantillas personalizadas en los correos transaccionales
  - Compatibilidad con los correos de pedidos, de clientes y del sistema

### Motor de flujos de trabajo {#workflow-engine}

- Editor visual de flujos de trabajo
- Disparadores:
  - Eventos de pedidos (creado, procesando, completado, cancelado, reembolsado, en espera)
  - Eventos de clientes (registrado, primer pedido)
  - Carrito abandonado
  - De nuevo disponible
- Condiciones/reglas:
  - Rol del cliente, total del pedido, subtotal del carrito
  - Producto/categoría/etiqueta en el pedido
  - Moneda, país de envío/facturación
  - Cliente que compra por primera vez, cantidad de pedidos, total gastado
  - Tipo de coincidencia: ALL o ANY
- Acciones:
  - Enviar un correo (al cliente, al administrador o a un destinatario personalizado)
  - Agregar/quitar una etiqueta de cliente
  - Agregar una nota al cliente/pedido
  - Crear un cupón (porcentaje, descuento fijo en el carrito, descuento fijo en el producto)
  - Esperar (minutos, horas, días)
  - Cambiar el estado del pedido

### Recuperación de carritos abandonados {#abandoned-cart-recovery}

- Los carritos vienen del módulo [Recuperación de carritos abandonados](/modules/reference/abandoned-cart), que solo los guarda si el comprador dio su consentimiento
- Disparadores del flujo de recuperación
- Seguimiento del estado de la recuperación

### Tareas en segundo plano {#background-jobs}

- `aiowc_ea_run_workflow_action` - Ejecución de acciones con espera
- `aiowc_ea_cleanup_logs` - Limpieza diaria de registros (se conservan 30 días)

## Tablas de la base de datos {#database-tables}

| Tabla | Propósito |
| --- | --- |
| `aiowc_email_brand_profile` | Configuración del estilo de la marca |
| `aiowc_email_templates` | Contenido de las plantillas de correo |
| `aiowc_workflows` | Definiciones de los flujos de trabajo |
| `aiowc_workflow_logs` | Historial de ejecuciones |
| `aiowc_ea_abandoned_carts` | Seguimiento de carritos |
| `aiowc_workflow_executions` | Control de idempotencia |
| `aiowc_ea_suppressions` | Direcciones que se dieron de baja |

## Interfaz de administración {#admin-ui}

### Pestañas {#tabs}

1. **Plantillas** - Editor del perfil de marca, lista y editor de plantillas, vista previa
2. **Flujos de trabajo** - Lista de flujos de trabajo, editor visual (disparador, reglas, acciones)
3. **Registros** - Historial de ejecuciones con filtros y vista de detalle
4. **Diagnóstico** - Comprobaciones del estado del sistema, herramientas de limpieza

## Endpoints de la API REST {#rest-api-endpoints}

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/email-automation/overview` | Estadísticas del panel |
| GET/PUT | `/email-automation/brand-profile` | Ajustes de la marca |
| GET | `/email-automation/templates` | Listar las plantillas |
| GET/PUT | `/email-automation/templates/:id` | Una plantilla |
| POST | `/email-automation/templates/:id/reset` | Restablecer los valores predeterminados |
| GET/POST | `/email-automation/workflows` | Listar/crear flujos de trabajo |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | Un flujo de trabajo |
| POST | `/email-automation/workflows/:id/toggle` | Activar/desactivar |
| POST | `/email-automation/workflows/:id/duplicate` | Duplicar un flujo de trabajo |
| GET | `/email-automation/logs` | Registros paginados |
| GET | `/email-automation/logs/:id` | Detalle de un registro |
| POST | `/email-automation/preview` | Vista previa del HTML del correo |
| POST | `/email-automation/send-test` | Enviar un correo de prueba |
| GET | `/email-automation/diagnostics` | Comprobaciones de estado |
| POST | `/email-automation/cleanup` | Limpieza manual |
| GET/PUT | `/email-automation/settings` | Leer y escribir los ajustes del módulo |
| GET | `/email-automation/triggers`, `/rules`, `/actions`, `/placeholders` | Lo que puede ofrecer el creador de flujos |

## Estructura de archivos {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/          tables and the default templates
├── DTO/             BrandProfile, EmailTemplate, Workflow, WorkflowLog
├── Repository/      brand profile, templates, workflows, logs
├── Service/         rendering, placeholders, triggers, rules, actions, engine
├── Rest/            routes and their endpoints
└── Jobs/            WorkflowRunnerJob, LogCleanupJob
```

## Eventos de observabilidad {#observability-events}

| Evento | Propiedades |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |
