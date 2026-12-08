# Inclusión y accesibilidad: fundamento – Semana 7

## Marco normativo

La **Ley N.º 20.422** de Chile establece normas sobre igualdad de oportunidades e inclusión social de personas con discapacidad. Entre sus principios están la **accesibilidad universal** y el **diseño universal**:

- La **accesibilidad universal** es la condición que deben cumplir los entornos, productos y servicios para que todas las personas puedan comprenderlos, utilizarlos y practicarlos con seguridad, comodidad y de la forma más autónoma posible.
- El **diseño universal** es la actividad de concebir o proyectar, desde el origen, entornos, productos y servicios que puedan ser usados por todas las personas o en su mayor extensión posible, sin necesidad de adaptaciones especiales.

(Paráfrasis de las definiciones de la ley; para el texto oficial, consultar la Biblioteca del Congreso Nacional).

Las **Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2**, nivel A y AA, se usaron como referencia técnica para traducir esos principios a criterios verificables en una interfaz web.

> Este prototipo académico **no afirma cumplir** WCAG 2.2 ni la Ley 20.422, ni cuenta con una certificación. Los documentos de esta carpeta registran lo revisado, lo corregido y lo que queda pendiente.

## Cómo se aplicaron los principios

| Principio | Aplicación en el prototipo |
|---|---|
| Diseño universal desde el origen | Las correcciones de accesibilidad se hicieron **en el código base** (contraste, foco, nombres accesibles, títulos, reflujo, mensajes), de modo que la interfaz es accesible sin activar ninguna opción. El panel es un complemento, no un sustituto |
| Autonomía | Cada persona ajusta la presentación (tamaño, contraste, espaciado, enlaces, foco) sin pedir ayuda y sin instalar nada; la elección se recuerda en el navegador |
| Seguridad y comodidad | Aviso de cambios sin guardar, confirmación antes de una adopción, mensajes que no desaparecen antes de leerlos, foco que no se pierde |
| Comprensión | Lenguaje de la Fundación en vez de términos técnicos; el carácter de prueba se sigue indicando de forma clara |
| Igualdad de uso | Las mismas funciones están disponibles con mouse, teclado, pantalla táctil y lector de pantalla; el panel está en el área pública y en la administrativa |
| Respeto de la configuración personal | La tipografía en `rem` respeta el tamaño de letra elegido en el navegador; el zoom del navegador sigue funcionando |

## Por qué un panel propio y sin servicios de terceros

- **Sin dependencias externas:** no se cargan scripts de terceros (la CSP del sitio solo permite archivos propios), por lo que no se comparten datos de navegación con otros servicios.
- **Coherente con el diseño:** el panel reutiliza las variables de diseño (`tokens.css`); el alto contraste se aplica a los componentes propios (formularios, tablas, botones, insignias, indicadores, mensajes y diálogos).
- **No sustituye correcciones:** los superpuestos («overlays») de accesibilidad comerciales suelen presentarse como solución completa; aquí el panel solo ofrece preferencias visuales sobre una base ya corregida.
- **Privacidad:** guarda únicamente preferencias visuales en `localStorage`; nunca datos personales ni de la Fundación.

## Alcance

El panel no modifica Webpay (sitio externo de Transbank), la base de datos, las reglas de negocio, la autenticación ni el Worker.
