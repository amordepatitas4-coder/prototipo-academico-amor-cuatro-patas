// Semana 7: aplica las preferencias visuales guardadas antes de dibujar la página (sin parpadeo).
// Script clásico cargado en <head> después de core/preferences.js. No usa código en línea (CSP).
(function () {
    'use strict';
    var prefs = globalThis.A4PPreferences;
    if (prefs) prefs.apply(prefs.load());
}());
