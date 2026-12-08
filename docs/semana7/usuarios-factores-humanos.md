# Tipos de usuarios y factores humanos – Semana 7

Son **perfiles de interacción**, no roles de autorización. La base de datos solo distingue entre visitante anónimo y usuaria autenticada activa, y eso no se modificó.

## Perfiles

| Perfil | Dónde interactúa | Necesidades | Brechas detectadas en la auditoría | Respuesta de la semana 7 |
|---|---|---|---|---|
| Visitante anónimo | Portal público | Entender qué hace la Fundación y cómo ayudar, sin registrarse | Banda «Webpay TEST» con una palabra en inglés | «Webpay – Ambiente de prueba»; título de pestaña por vista |
| Colaborador o donante | Catálogo, carrito, Webpay, comprobantes | Elegir un aporte, revisar el total, pagar con confianza y obtener un comprobante | Carrito con desborde a 320 px; título «salidas con regreso»; foco perdido al quitar | Carrito sin desborde (la tabla se apila cuando no cabe); «Comprobantes de aportes»; foco y anuncio al quitar; `autocomplete="email"` |
| Usuaria administrativa | Área administrativa | Registrar y consultar rápido, con datos correctos | Filtros que se perdían; acciones sin contexto; mensajes que desaparecían | Filtros en la dirección y «Volver al listado»; nombres contextuales; mensajes que se pueden cerrar |
| Usuaria principiante o con poca experiencia digital | Ambas áreas | Lenguaje simple, pasos claros, poder recuperarse | «Cancelar» descartaba sin avisar; ayudas de 12,5 px; términos técnicos | Aviso de cambios sin guardar; textos de ayuda de 13 px escalables; lenguaje revisado |
| Usuaria habitual | Área administrativa | Eficiencia y pocos pasos | Filtros no persistentes | Direcciones con filtros que se pueden guardar como marcadores |
| Persona con baja visión | Ambas áreas | Texto más grande, contraste alto, foco muy visible | Sin opciones propias; bordes y pie con bajo contraste | Panel: texto hasta 200 %, alto contraste, foco reforzado; contrastes base corregidos |
| Persona con dislexia o dificultades de lectura | Ambas áreas | Más espacio entre letras, palabras y líneas; enlaces fáciles de identificar | Sin ajustes de espaciado | Panel: mayor espaciado del texto y resaltado de enlaces |
| Persona que usa solo teclado o lector de pantalla | Ambas áreas | Foco visible y predecible, nombres claros, anuncios | Foco perdido en dos casos; diálogo sin nombre; selector que cambiaba de vista | Foco restituido; diálogo con nombre y descripción; botón «Ver reporte»; regiones de anuncio |
| Equipo de desarrollo y pruebas | Todo el sistema | Reproducir casos | Sin pruebas automáticas de accesibilidad | 10 pruebas nuevas de preferencias y cambios sin guardar (23 en total) |
| Docente evaluador | Sitio y documentación | Verificar criterios con evidencia | Faltaban matrices de la semana 7 | Esta carpeta `docs/semana7/` |

## Factores humanos

| Factor | Situación inicial | Medida aplicada |
|---|---|---|
| Facilidad de aprendizaje | Estructura repetida listado → registrar → formulario → ficha | Se mantiene; se agrega «Volver al listado» para cerrar el ciclo |
| Claridad del lenguaje | Buena en formularios; tecnicismos en el portal | Revisión de textos visibles (ver [matriz-nielsen.md](matriz-nielsen.md), regla 2) |
| Carga cognitiva | Filtros que había que volver a escribir | Filtros conservados en la dirección |
| Memoria de trabajo | Acciones «Ver»/«Editar» que obligaban a mirar la fila | Nombres contextuales para lectores de pantalla |
| Prevención y recuperación de errores | El foco se perdía al cancelar; «Cancelar» descartaba datos | Foco restituido; aviso de cambios sin guardar |
| Tiempo de lectura | Mensajes de 4,5 y 8 s | Mensajes que se pueden cerrar; los importantes no desaparecen solos |
| Capacidades visuales | Contraste insuficiente en bordes y pie; textos de 10–13 px; sin ajustes | Contrastes ≥ 4,5:1 (texto) y ≥ 3:1 (controles); tipografía en `rem`; panel de accesibilidad |
| Capacidades motrices | Objetivos ≥ 34 px; todo con teclado | Se mantienen; botón del panel de 52 px y opciones del panel de 44 px de alto |

## Validación con usuarios

La prueba de tareas con 2 o 3 personas (P-18 del plan de pruebas), incluida una persona con poca experiencia digital, **está pendiente**. No se realizó en esta etapa y no se informan resultados.
