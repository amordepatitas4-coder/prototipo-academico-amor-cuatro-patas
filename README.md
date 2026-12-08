
# Sistema Web de Gestión de Rescate y Adopción Animal

## Fundación Amor de Cuatro Patas

### Prototipo académico – Taller de Diseño de Sistemas

| Información académica | Detalle |
|---|---|
| Institución | AIEP |
| Carrera | Ingeniería en Informática |
| Módulo | ISI601 – Taller de Diseño de Sistemas |
| Docente | Marcelo Aedo S. |
| Integrantes | Karla Pesce R., Jaime Codoceo C. y Sergio Molina V. |
| Periodo | 2026 |

## 1. Descripción del proyecto

El presente repositorio contiene el prototipo académico del Sistema Web de Gestión de Rescate y Adopción Animal, desarrollado a partir de los requerimientos identificados en la Fundación Amor de Cuatro Patas.

El proyecto busca facilitar la gestión de información relacionada con animales rescatados, atenciones sanitarias, adoptantes, adopciones y gastos, además de proporcionar un espacio público destinado a la realización de aportes solidarios.

Para efectos académicos, se implementó un ambiente independiente del sistema original de la Fundación, reutilizando los modelos de datos, diseños y reglas de negocio desarrollados previamente.

> Este prototipo utiliza exclusivamente datos ficticios. Las transacciones de Webpay Plus se realizan en ambiente de integración, sin efectuar cobros reales.

## 2. Objetivos

### Objetivo general

Diseñar e implementar un prototipo web funcional que permita aplicar los conocimientos adquiridos durante el módulo Taller de Diseño de Sistemas, integrando el diseño de entradas, procesamiento y salidas de información.

### Objetivos específicos

- Aplicar métodos de captura y entrada de datos.
- Implementar formularios electrónicos y controles GUI.
- Incorporar controles internos que favorezcan la integridad y seguridad de la información.
- Integrar una base de datos relacional y servicios externos.
- Generar indicadores y reportes a partir de la información almacenada.
- Aplicar criterios de calidad basados en la norma ISO/IEC 25010:2023.
- Utilizar herramientas de control de versiones para facilitar el desarrollo colaborativo.
- Aplicar reglas de diseño de interfaz, factores humanos, ergonomía, inclusión y accesibilidad.

## 3. Acceso a los prototipos

| Versión | Acceso |
|---|---|
| Semana 5 – Diseño de salidas | [Acceder al prototipo](https://webpay-test.amordepatitas4.workers.dev/) |
| Semanas 6 y 7 – Diseño de entradas, controles, interfaz y accesibilidad | [Acceder al prototipo](https://prototipo-academico-amor-cuatro-patas.amordepatitas4.workers.dev/#/) |

El enlace de las semanas 6 y 7 muestra la versión más reciente del prototipo (semana 7). La versión de la semana 6 se conserva en el repositorio con la etiqueta `v0.6.0`.

El área pública se encuentra disponible sin necesidad de autenticación.

Para acceder a las funcionalidades administrativas, se requiere una cuenta de prueba autorizada, cuyas credenciales serán proporcionadas al docente de manera independiente.

## 4. Evolución del proyecto

El prototipo se desarrolló progresivamente, considerando los contenidos y objetivos de aprendizaje de cada semana del módulo.

| Semana | Etapa | Actividades desarrolladas |
|---|---|---|
| 1 | Análisis del sistema | Identificación de necesidades y requerimientos. |
| 2 | Modelamiento de procesos | Elaboración de diagramas de flujo de datos. |
| 3 | Arquitectura y base de datos | Diseño de arquitectura informática y modelo de datos. |
| 4 | Diseño físico | Optimización del modelo relacional, diccionario de datos y scripts SQL. |
| 5 | Diseño de salidas | Desarrollo del portal público, reportes e integración con Webpay Plus. |
| 6 | Diseño de entradas | Implementación de formularios, autenticación, controles internos, controles GUI y criterios de calidad. |
| 7 | Diseño de interfaz y accesibilidad | Aplicación de las reglas de Nielsen, factores humanos, ergonomía, inclusión y accesibilidad; panel de accesibilidad. |

## 5. Funcionalidades del prototipo

### Área pública

- Página de inicio.
- Catálogo de aportes solidarios.
- Carrito de aportes.
- Integración con Webpay Plus en ambiente de pruebas.
- Comprobantes de transacciones.

### Área administrativa

| Módulo | Funcionalidad |
|---|---|
| Autenticación | Inicio y cierre de sesión de usuarios autorizados. |
| Panel administrativo | Visualización de indicadores de gestión. |
| Animales | Registro, consulta, edición, fotografías e historial de estados. |
| Atenciones sanitarias | Registro y edición de atenciones y próximos controles. |
| Adoptantes | Registro y edición de antecedentes, validación de RUT y control de duplicidad. |
| Adopciones | Registro de adopciones y aplicación de reglas de negocio. |
| Gastos | Registro, edición y asignación de gastos a animales. |
| Reportes | Consulta de informes de resumen, detalle y excepciones. |

### Accesibilidad y usabilidad (semana 7)

Disponibles en el área pública y en la administrativa:

- **Panel de accesibilidad:** botón azul en la esquina inferior izquierda que permite ajustar el tamaño del texto (100 % a 200 %), activar alto contraste, mayor espaciado del texto, resaltado de enlaces y foco reforzado, y restablecer los valores. Las preferencias se recuerdan en el navegador.
- **Navegación con teclado:** indicador de foco visible y uniforme, foco que no se pierde al cerrar confirmaciones ni al quitar aportes del carrito.
- **Mensajes y textos:** mensajes que se pueden cerrar, títulos de pestaña por sección y lenguaje sin términos técnicos.
- **Prevención de errores:** aviso de cambios sin guardar en los formularios, botón «Ver reporte» y filtros que se conservan al volver de una ficha.
- **Diseño adaptable:** contenido legible desde 320 px de ancho y con texto ampliado al 200 %.

## 6. Arquitectura y tecnologías

El prototipo utiliza una arquitectura cliente-servidor con separación lógica de responsabilidades y una organización modular de sus funcionalidades.

| Tecnología | Aplicación |
|---|---|
| HTML, CSS y JavaScript | Interfaces, formularios e interactividad. |
| PostgreSQL | Almacenamiento, integridad y procesamiento de datos. |
| Supabase | Servicios de base de datos, autenticación y almacenamiento de fotografías. |
| Cloudflare Workers | Publicación de la aplicación e integración con servicios externos. |
| Webpay Plus | Procesamiento de pagos en ambiente de pruebas. |
| Git y GitHub | Control de versiones y desarrollo colaborativo. |

La documentación detallada de la arquitectura se encuentra disponible en [docs/arquitectura.md](docs/arquitectura.md).

## 7. Métodos de entrada y controles

El diseño de entradas considera formularios electrónicos, campos de texto, campos numéricos, selectores de fechas, listas desplegables y recuperación de información previamente almacenada.

Para favorecer la calidad de los datos se incorporaron los siguientes controles:

- Validación de campos obligatorios y formatos.
- Validación de RUT y prevención de registros duplicados.
- Control de rangos y valores permitidos.
- Restricciones de integridad referencial.
- Aplicación de reglas de negocio.
- Autenticación y autorización de usuarios.
- Políticas de seguridad a nivel de registros (RLS).
- Prevención del envío duplicado de formularios.
- Mensajes de error y confirmación.
- Componentes gráficos y navegación consistente.

Estos mecanismos permiten complementar los controles de la interfaz con las restricciones y reglas implementadas en la base de datos.

## 8. Calidad del software

Para orientar el diseño y desarrollo del prototipo se utilizó como referencia la norma ISO/IEC 25010:2023, correspondiente al modelo de calidad del producto de software.

Se priorizaron las siguientes características:

| Característica | Aplicación |
|---|---|
| Adecuación funcional | Implementación de las funcionalidades definidas en el alcance. |
| Capacidad de interacción | Formularios comprensibles y controles GUI. |
| Fiabilidad | Validaciones, restricciones y manejo de errores. |
| Seguridad | Autenticación, autorización y protección de información. |
| Mantenibilidad | Organización modular, documentación y control de versiones. |

La utilización de esta norma corresponde a la aplicación de criterios de calidad dentro del proceso de desarrollo académico y no implica una certificación formal del producto.

## 9. Organización del repositorio

| Directorio | Contenido |
|---|---|
| `public/` | Interfaces, estilos, componentes y módulos funcionales. |
| `src/` | Servicios e integración con Webpay Plus. |
| `supabase/` | Scripts de la base de datos académica. |
| `docs/` | Documentación de arquitectura y desarrollo académico. |
| `tests/` | Pruebas automatizadas del prototipo. |

El repositorio mantiene un historial de modificaciones que permite identificar los avances realizados durante las semanas 5, 6 y 7.

## 10. Documentación académica

La documentación complementaria de la semana 6 se encuentra disponible en [docs/semana6/](docs/semana6/).

Esta incluye:

- Inventario de formularios.
- Métodos de entrada y controles implementados.
- Aplicación de la norma ISO/IEC 25010:2023.
- Casos de prueba y resultados.
- Componentes reutilizados.
- Cambios respecto de la versión anterior.
- Alcance y limitaciones del prototipo.

La documentación de la semana 7 se encuentra disponible en [docs/semana7/](docs/semana7/):

| Documento | Contenido |
|---|---|
| [matriz-nielsen.md](docs/semana7/matriz-nielsen.md) | Diez reglas de Nielsen, antes y después. |
| [usuarios-factores-humanos.md](docs/semana7/usuarios-factores-humanos.md) | Tipos de usuarios y factores humanos. |
| [ergonomia.md](docs/semana7/ergonomia.md) | Ergonomía aplicada. |
| [inclusion-accesibilidad.md](docs/semana7/inclusion-accesibilidad.md) | Fundamento de inclusión y accesibilidad (Ley N.º 20.422, accesibilidad y diseño universal). |
| [panel-accesibilidad.md](docs/semana7/panel-accesibilidad.md) | Uso, arquitectura y accesibilidad del panel. |
| [hallazgos.md](docs/semana7/hallazgos.md) | Problemas corregidos y pendientes. |
| [casos-de-prueba.md](docs/semana7/casos-de-prueba.md) | Casos de prueba y resultados. |

La aplicación de estos criterios no implica el cumplimiento completo de WCAG 2.2 ni de la Ley N.º 20.422.


## 11. Alcance académico

El prototipo constituye una implementación funcional destinada a demostrar la aplicación práctica de los contenidos del módulo Taller de Diseño de Sistemas.

Su desarrollo se realiza de manera independiente del sistema original de la Fundación, permitiendo evaluar las funcionalidades, controles y decisiones de diseño sin intervenir su información ni sus operaciones.

Las funcionalidades no contempladas en esta etapa podrán ser incorporadas posteriormente, de acuerdo con los requerimientos y necesidades de la organización.

---

**AIEP – Ingeniería en Informática**

Taller de Diseño de Sistemas · 2026
