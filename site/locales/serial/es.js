// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Número de serie de linterna Lux-RC: léelo en los destellos',
  'serial.metaDescription': 'Lee el número de serie de una linterna Lux-RC a partir de sus destellos: toca al ritmo de la luz o escribe los dígitos que anotaste, y busca el número en Lux-RC.',
  'serial.ogDescription': 'Cuenta los destellos de tu linterna Lux-RC y obtén su número de serie, luego búscalo en Lux-RC. Gratis, en tu navegador, sin guardar ni enviar nada.',

  'serial.h1': 'Lee el número de serie de una linterna Lux-RC',
  'serial.lead': 'Una linterna Lux-RC puede decirte su número de serie con destellos. Esta página los cuenta por ti: toca al ritmo de la luz o escribe los dígitos que anotaste. No se guarda ni se envía nada.',
  'serial.how.title': 'Cómo muestra la linterna su número de serie',
  'serial.enter.title': 'Introduce los dígitos',
  'serial.how.1': 'Pon la linterna en modo de programación con el PIN y después no programes nada.',
  'serial.how.2': 'Parpadea el número de serie dígito a dígito: cada dígito son de 1 a 9 destellos rápidos, con una pausa entre dígitos. No hay 0.',
  'serial.how.3': 'El número se repite, así que puedes empezar a leer en cualquier momento. Los números de serie tienen distinta longitud (31125, 173124, 221136).',
  'serial.howtoName': 'Cómo leer el número de serie de una linterna Lux-RC',
  'serial.noscript': 'Esta página necesita JavaScript para contar los destellos.',
  'serial.footer.disclaimer': 'Proyecto de un fan, sin relación con Lux-RC. La búsqueda es un enlace al sitio de Lux-RC que abres tú. Úsalo bajo tu propia responsabilidad.',
  'serial.footer.back': 'Abrir el programador',

  'serial.tabs.label': '¿Cómo quieres introducir los dígitos?',
  'serial.tab.read': 'Leer de la linterna',
  'serial.tab.type': 'Escribir lo anotado',

  'serial.read.intro': 'La página te guía con el PIN y luego tocas cada vez que la linterna destella. Te avisa cuando ha visto el número de serie dos veces.',
  'serial.read.start': 'Empezar',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': 'Leer',
  'serial.ready.title': 'Prepárate para leer el número de serie',
  'serial.ready.away': 'Aleja la linterna de la pantalla: esta vez no necesita el cuadrado parpadeante.',
  'serial.ready.dark': 'Una habitación algo oscura basta: solo necesitas ver parpadear la luz.',
  'serial.ready.wait': 'Tras el PIN, la linterna parpadea sus dígitos. Espera y toca al ritmo de los destellos.',

  'serial.tap.title': 'Toca al ritmo de los destellos',
  'serial.tap.hint': 'Toca cada vez que la linterna destelle, desde donde esté ahora. La mayoría de los números de serie tienen 5 o 6 dígitos: tras una vuelta puedes pulsar Parar y ver el resultado.',
  'serial.tap.area': 'Toca cada vez que la linterna destelle',
  'serial.tap.areaKeys': 'Toca aquí o pulsa Espacio',
  'serial.tap.undo': 'Deshacer último toque',
  'serial.tap.deleteDigit': 'Borrar último dígito',
  'serial.tap.startOver': 'Empezar de nuevo',
  'serial.tap.stop': 'Parar y ver resultado',
  'serial.tap.resume': 'Seguir tocando',
  'serial.tap.back': 'Atrás',
  'serial.digits.label': 'Dígitos leídos hasta ahora',
  'serial.digits.none': 'Aún no hay dígitos',
  'serial.digits.pending': 'Dígito en curso: {n} toques',
  'serial.digits.round': 'Ronda {n}',

  'serial.status.collecting.tap': 'Dígitos leídos: {n}, aún sin repetición. Los números de serie suelen tener 5–6 dígitos; verlo dos veces lleva unos 12 dígitos.',
  'serial.status.start': 'Toca cada vez que la linterna destelle.',
  'serial.status.collecting.text': 'Sigue escribiendo: el número de serie tiene que aparecer al menos dos veces.',
  'serial.status.likely': 'Parece un número de serie de {n} dígitos. Faltan unos {k} más para estar seguros.',
  'serial.status.confirmed.tap': 'Listo, puedes parar',
  'serial.status.confirmed.text': 'Encontrado',
  'serial.status.mismatch.tap': 'Dos vueltas no coinciden, toca una vuelta más',
  'serial.status.mismatch.text': 'Las vueltas no coinciden. Comprueba si falta o sobra algún dígito.',
  'serial.status.tooMany': 'Más de 9 destellos en un dígito: deshaz o empieza de nuevo',

  'serial.text.label': 'Dígitos',
  'serial.text.hint': 'Escribe o pega los dígitos tal como los anotaste, al menos dos vueltas. Los espacios y guiones no molestan; si escribiste una vuelta como grupo (31125 31125), la página sabe dónde empieza el número de serie.',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': 'Ignorado: {chars}. Un número de serie solo tiene los dígitos del 1 al 9, sin 0 ni letras.',
  'serial.text.count': '{n} dígitos leídos',

  'serial.result.title': 'Tu número de serie',
  'serial.result.copy': 'Copiar',
  'serial.result.copied': 'Número de serie copiado',
  'serial.result.lookup': 'Buscar en Lux-RC',
  'serial.result.candidates': 'No se sabe dónde empieza el número de serie: {n} posibilidades',
  'serial.result.candidatesHint': 'La linterna repite el número de serie sin marcar dónde empieza. Prueba cada uno en Lux-RC: solo el correcto muestra tu linterna.',
  'serial.result.candidate': 'Buscar {serial} en Lux-RC',

  'serial.stop.title': 'Resultado',
  'serial.stop.notCertain': 'Aún no es seguro',
  'serial.stop.likelyHint': 'Los dígitos se repiten cada {n}, pero el número de serie no se ha visto dos veces. No se sabe dónde empieza: prueba cada uno en Lux-RC.',
  'serial.stop.raw': 'Los dígitos que tocaste',
  'serial.stop.rawNote': 'Es correcto si empezaste a tocar al principio del número de serie. Si Lux-RC no muestra la linterna, toca una vuelta más.',
  'serial.stop.inconsistent': 'Los toques parecen incoherentes: ningún número de serie se repite. Pulsa Empezar de nuevo y toca otra vez, despacio y con ritmo regular.',
  'serial.stop.notEnough': 'Aún no hay suficientes dígitos.',
};
