/* Editor local del calendario. Guarda un borrador en este navegador y exporta config.js */
(function () {
  'use strict';
  var A = window.Adviento;
  var BORRADOR = 'adviento-editor-borrador', IDIOMA_ED = 'adviento-editor-idioma';
  var base = JSON.parse(JSON.stringify(window.CALENDARIO || {}));
  var cfg = cargar();
  var sel = (cfg.dias[0] || {}).n || 1;
  var modo = 'editar', seccion = 'contenido', diaSim = 8, conClave = false;
  var imagenes = {};
  var historial = [], ultimo = JSON.stringify(cfg), tTexto;
  var L = 'es';
  try { L = localStorage.getItem(IDIOMA_ED) || ((navigator.language || '').indexOf('es') === 0 ? 'es' : 'es'); } catch (e) {}

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var preview = $('#preview'), insp = $('#inspector'), status = $('#status');

  /* ================= TEXTOS DEL EDITOR ================= */
  var I18N = {
    es: {
      brand: 'Calendario', brand_sub: '· editor', mode_edit: 'Editar', mode_test: 'Probar',
      sim_day: 'Día simulado', sim_before: 'antes', sim_fmt: function (n) { return n + ' dic'; }, with_pw: 'Con contraseña',
      saved: 'Guardado en este navegador', save_fail: 'No se pudo guardar el borrador', downloaded: 'config.js descargado', imported: 'Importado: ',
      undo: 'Deshacer (Ctrl+Z)', import: 'Importar', download: 'Descargar config.js',
      grp_day: 'Esta casilla', grp_cal: 'Todo el calendario',
      day_title: function (n) { return n + ' de diciembre'; }, day_pos: function (p, t) { return 'Posición ' + p + ' de ' + t; },
      prev: 'Día anterior', next: 'Día siguiente', play: 'Probar', show_content: 'Ver contenido',
      cells_ok: function (c, f) { return c + ' celdas · ' + f + ' filas completas'; },
      cells_warn: function (c, m) { return c + ' celdas · faltan ' + m + ' para cerrar la última fila'; },
      drag_hint: 'Arrastra una casilla para moverla · clic para editarla',
      test_hint: function (d) { return 'Así lo verá ella el ' + (d === 0 ? '30 de noviembre' : d + ' de diciembre') + '. Pulsa las puertas.'; },
      sec: {
        contenido: ['Contenido', 'Contenido', 'Lo que verá ella al abrir este día: un mensaje, una foto, una invitación…'],
        aspecto: ['Aspecto', 'Aspecto', 'Cómo es la puerta por fuera: color, adorno y si se mueve mientras espera.'],
        animacion: ['Al abrir', 'Al abrirla', 'Qué pasa cuando ella pulsa esta puerta. Lo que no cambies aquí se toma de «Aperturas».'],
        posicion: ['Tamaño', 'Tamaño y sitio', 'Lo grande que es esta casilla y en qué lugar de la cuadrícula está.'],
        portada: ['Portada', 'Portada', 'El título y los datos que salen arriba del calendario.'],
        acceso: ['Acceso', 'Contraseña', 'Lo que tiene que escribir para entrar y las pistas que recibe si falla.'],
        ambiente: ['Ambiente', 'Ambiente', 'El fondo animado, el tipo de letra y la nieve que cae.'],
        aperturas: ['Aperturas', 'Aperturas', 'La animación, el efecto y la escena que usan todas las casillas, salvo las que tengan una propia.'],
        sorpresas: ['Sorpresas', 'Sorpresas', 'Personajes que aparecen solos de vez en cuando mientras ella mira el calendario.'],
        idioma: ['Idioma', 'Idioma del calendario', 'El idioma de los textos fijos que ve ella. El idioma de este editor se cambia con las banderas de arriba.'],
        archivo: ['Guardar', 'Guardar y publicar', 'Cómo pasar tus cambios a la web y hacer copias.']
      },
      tipo_q: '¿Qué hay dentro?', tipo_h: 'Elige el tipo; puedes rellenar los campos que quieras.',
      tipos: { mensaje: ['Mensaje', 'Un texto con tu firma'], foto: ['Foto', 'Imagen con pie de foto'], invitacion: ['Invitación', 'Un plan con botón'], regalo: ['Regalo', 'Pista de dónde está'], vale: ['Vale', 'Un vale canjeable'], cancion: ['Canción', 'Vinilo con portada y audio'], libre: ['Libre', 'Combina lo que quieras'] },
      f_textos: 'Textos', f_extras: 'Botón y enlace',
      f_etiqueta: 'Etiqueta', h_etiqueta: 'Texto pequeño en mayúsculas que sale arriba.', no_label: 'Sin etiqueta',
      ayuda: {
        mensaje: ['Título (opcional)', 'Mensaje'], foto: ['Título (opcional)', 'Pie de foto'], invitacion: ['El plan', 'Fecha, hora y lugar'],
        regalo: ['Pista de dónde está', 'Texto extra (opcional)'], vale: ['¿Vale por qué?', 'Detalles o condiciones'], cancion: ['Dedicatoria (opcional)', 'Por qué esta canción'], libre: ['Título', 'Texto']
      },
      f_imagen: 'Imagen', h_imagen: 'Copia la foto dentro de la carpeta <code>fotos</code> con este mismo nombre.', choose: 'Elegir…', add_img: '+ Añadir imagen',
      f_objeto: 'Ilustración animada', h_objeto: 'Aparece animada dentro de la tarjeta al abrirla (ideal para vales y planes).',
      f_cancion: 'Canción', h_cancion: 'Muestra un vinilo giratorio con portada, reproductor MP3 o enlace a Spotify/YouTube.',
      add_song: '+ Añadir canción', f_pdf: 'Archivo PDF (descargable)', h_pdf: 'Copia el PDF dentro de la carpeta <code>pdf</code> con este mismo nombre.', add_pdf: '+ Añadir PDF', song_t: 'Título de la canción', song_a: 'Artista', song_cov: 'Portada del álbum', song_aud: 'Archivo de audio (MP3)', song_aud_h: 'Copia el MP3 dentro de la carpeta <code>audio</code>.', song_lnk: 'Enlace (Spotify, YouTube…)',
      f_musica: 'Música navideña de fondo', mus_on: 'Música en bucle', mus_on_h: 'Suena en bucle con un botón arriba a la derecha para silenciarla.', mus_src: 'Tipo de música', mus_box: 'Cajita navideña (integrada)', mus_file: 'Archivo MP3 propio', mus_arch: 'Archivo de audio', mus_vol: 'Volumen',
      f_firma: 'Firma', h_firma: 'Si lo dejas vacío, se usa tu firma de «Portada».',
      f_boton: 'Texto del botón', h_boton: 'Vacío = sin botón.', no_button: 'Sin botón',
      f_enlace: 'Enlace', h_enlace: 'Para un vídeo, una canción o una reserva: el botón lo abrirá.',
      f_tono: 'Color y estilo', h_tono: 'Los que llevan un punto dorado tienen animación propia.', animated: 'animado',
      f_adorno: 'Adorno', h_adorno: 'Un dibujito en la esquina de la puerta.',
      f_mov: 'Movimiento', h_mov: 'Cómo se mueve la casilla mientras espera a que la abra.',
      f_apertura: 'Animación de la puerta', h_apertura: 'Cómo se abre la puerta al pulsarla.',
      f_efecto: 'Efecto', h_efecto: 'Lo que sale disparado de la casilla al abrirla.',
      f_escena: 'Escena', h_escena: 'Un momento animado antes de ver el contenido. Ella puede tocar para saltarlo.',
      inherit: function (x) { return 'Como todas (' + x + ')'; },
      f_tam: 'Tamaño', h_tam: 'Las casillas grandes llaman más la atención: perfectas para días especiales.',
      f_pos: 'Posición', h_pos: 'También puedes arrastrar la casilla en la vista previa. Las grandes se colocan en el primer hueco donde quepan.',
      before: '← Antes', after: 'Después →', goto: 'Ir a',
      f_nombre: 'Su nombre', h_nombre: 'Aparece en el título donde pongas {nombre}.',
      f_titulo_c: 'Título', h_titulo_c: 'Escribe {nombre} donde quieras que salga su nombre.',
      f_firma_c: 'Tu firma', h_firma_c: 'Se pone al final de los mensajes.',
      f_anio: 'Año', h_anio: 'Las puertas se van desbloqueando en diciembre de este año.',
      f_pw: 'Contraseña', h_pw: 'No distingue mayúsculas ni tildes. Déjala vacía para entrar sin contraseña.',
      f_pistas: 'Pistas', h_pistas: 'Se muestra una por cada intento fallido, en este orden.', add_hint: '+ Añadir pista', remove_hint: 'Quitar pista',
      f_gtexts: 'Pantalla de entrada', f_gt: 'Título', f_gx: 'Texto', f_gp: 'Texto gris dentro de la caja', h_gp: 'Se ve antes de que empiece a escribir.',
      test_gate: 'Probar la entrada',
      f_fondo: 'Fondo', h_fondo: 'Todos se mueven: aurora ondulante, brasas que suben, estrellas fugaces, luces que parpadean…',
      f_letra: 'Letra', h_letra: 'Para los números, el título y los mensajes.',
      f_nieve: 'Nieve y corazones', nieve_on: 'Nieve cayendo', nieve_on_h: 'Copos y corazones que caen sobre todo el calendario.', copos: 'Copos', corazones: 'Corazones',
      f_atajos: 'Atajos', mix: 'Mezclar colores', h_mix: 'Reparte al azar entre las casillas los colores que ya usas. Se puede deshacer.', nomov: 'Quitar movimientos',
      foto_dentro: 'Ver la foto detrás de la puerta', foto_dentro_h: 'Si un día tiene foto, se ve en la propia casilla al abrirla.',
      all_same: 'Todas como la general', h_all_same: 'Borra lo que hayas elegido en cada casilla para animación, efecto y escena.',
      sor_desc: { trineo: 'Cruza el cielo con sus renos.', bola: 'Choca contra la pantalla y se derrite.', galleta: 'Se asoma por un borde y la saluda.', pinguino: 'Cruza por abajo deslizándose.', estrella: 'Cruza el cielo dejando una estela brillante.', buho: 'Vuela de lado a lado llevando una carta.', muneco: 'Asoma por abajo y saluda con el sombrero.', regalo: 'Cae suavemente balanceándose desde arriba.', reno: 'Se asoma boca abajo desde el borde superior.', globo: 'Sube despacio flotando por la pantalla.', zorro: 'Cruza por abajo dando saltitos.', baston: 'Cruza rebotando y girando por la pantalla.', tren: 'Pasa por abajo soltando nubecitas de humo.', taza: 'Flota de lado a lado dejando estela de vapor.', copo_gigante: 'Cae despacio girando y brillando.' },
      show: 'Ver', f_frec: 'Frecuencia', h_frec: 'Cada cuánto aparece una (al azar entre las activadas).', frec: { pocas: 'De vez en cuando', normal: 'Normal', muchas: 'A menudo' },
      f_cal_lang: 'Idioma de lo que ve ella', h_cal_lang: 'Cambia la cuenta atrás, los avisos, los botones, la entrada y las escenas. Lo que escribes tú se queda tal cual.',
      steps: [
        'Tus cambios se guardan solos en este navegador mientras editas.',
        'Para pasarlos a la web, pulsa <b>Descargar config.js</b> y pon ese archivo en la carpeta del calendario, reemplazando el anterior.',
        'Las fotos van dentro de la carpeta <code>fotos</code>, con el mismo nombre que pone en cada casilla.'
      ],
      f_import: 'Abrir un config.js', h_import: 'Carga uno que descargaste antes, por ejemplo para seguir en otro ordenador.',
      f_reset: 'Descartar borrador', h_reset: 'Vuelve al contenido del config.js de la carpeta. Se pierde lo que no hayas descargado.', reset: 'Descartar borrador',
      confirm_reset: '¿Descartar todos los cambios del borrador y volver al contenido de config.js?',
      bad_file: 'No he podido leer ese archivo. ¿Es un config.js del calendario?',
      tam: { '1x1': 'Normal', '2x1': 'Ancha', '1x2': 'Alta', '2x2': 'Grande' }
    },
    en: {
      brand: 'Calendar', brand_sub: '· editor', mode_edit: 'Edit', mode_test: 'Preview',
      sim_day: 'Pretend date', sim_before: 'before', sim_fmt: function (n) { return n + ' Dec'; }, with_pw: 'With password',
      saved: 'Saved in this browser', save_fail: 'Couldn’t save the draft', downloaded: 'config.js downloaded', imported: 'Imported: ',
      undo: 'Undo (Ctrl+Z)', import: 'Import', download: 'Download config.js',
      grp_day: 'This door', grp_cal: 'Whole calendar',
      day_title: function (n) { return n + ' December'; }, day_pos: function (p, t) { return 'Position ' + p + ' of ' + t; },
      prev: 'Previous day', next: 'Next day', play: 'Play', show_content: 'Show content',
      cells_ok: function (c, f) { return c + ' cells · ' + f + ' full rows'; },
      cells_warn: function (c, m) { return c + ' cells · ' + m + ' more to fill the last row'; },
      drag_hint: 'Drag a door to move it · click to edit it',
      test_hint: function (d) { return 'This is what she’ll see on ' + (d === 0 ? '30 November' : d + ' December') + '. Tap the doors.'; },
      sec: {
        contenido: ['Content', 'Content', 'What she’ll see when she opens this day: a message, a photo, an invitation…'],
        aspecto: ['Look', 'Look', 'What the door looks like from outside: colour, decoration and whether it moves while it waits.'],
        animacion: ['Opening', 'When it opens', 'What happens when she taps this door. Anything you don’t change here comes from “Openings”.'],
        posicion: ['Size', 'Size and place', 'How big this door is and where it sits in the grid.'],
        portada: ['Header', 'Header', 'The title and details shown at the top of the calendar.'],
        acceso: ['Access', 'Password', 'What she has to type to get in, and the hints she gets when she’s wrong.'],
        ambiente: ['Scenery', 'Scenery', 'The animated background, the lettering and the falling snow.'],
        aperturas: ['Openings', 'Openings', 'The animation, effect and scene every door uses, unless a door has its own.'],
        sorpresas: ['Surprises', 'Surprises', 'Characters that pop up on their own every now and then while she looks.'],
        idioma: ['Language', 'Calendar language', 'The language of the fixed text she sees. Switch this editor’s language with the flags at the top.'],
        archivo: ['Save', 'Save and publish', 'How to move your changes to the website and keep backups.']
      },
      tipo_q: 'What’s inside?', tipo_h: 'Pick a type; fill in whichever fields you like.',
      tipos: { mensaje: ['Message', 'A note signed by you'], foto: ['Photo', 'Picture with a caption'], invitacion: ['Invitation', 'A plan with a button'], regalo: ['Present', 'A clue to where it is'], vale: ['Voucher', 'A redeemable treat'], cancion: ['Song', 'Spinning vinyl & cover'], libre: ['Free', 'Mix anything you like'] },
      f_textos: 'Text', f_extras: 'Button and link',
      f_etiqueta: 'Label', h_etiqueta: 'Small capital-letter text shown at the top.', no_label: 'No label',
      ayuda: {
        mensaje: ['Title (optional)', 'Message'], foto: ['Title (optional)', 'Caption'], invitacion: ['The plan', 'Date, time and place'],
        regalo: ['Where it’s hidden', 'Extra text (optional)'], vale: ['What’s it for?', 'Details or notes'], cancion: ['Heading (optional)', 'Why this song'], libre: ['Title', 'Text']
      },
      f_imagen: 'Picture', h_imagen: 'Copy the photo into the <code>fotos</code> folder with this exact name.', choose: 'Choose…', add_img: '+ Add picture',
      f_objeto: 'Animated illustration', h_objeto: 'Shows an animated drawing inside the opened card (great for vouchers & treats).',
      f_cancion: 'Song', h_cancion: 'Shows a spinning vinyl with album art, MP3 player or Spotify/YouTube link.',
      add_song: '+ Add song', f_pdf: 'PDF file (downloadable)', h_pdf: 'Copy the PDF into the <code>pdf</code> folder with this exact name.', add_pdf: '+ Add PDF', song_t: 'Song title', song_a: 'Artist', song_cov: 'Album cover', song_aud: 'Audio file (MP3)', song_aud_h: 'Copy the MP3 into the <code>audio</code> folder.', song_lnk: 'Link (Spotify, YouTube…)',
      f_musica: 'Background Christmas music', mus_on: 'Looping music', mus_on_h: 'Plays in a loop with a mute button in the top-right corner.', mus_src: 'Music source', mus_box: 'Christmas music box (built-in)', mus_file: 'Custom MP3 file', mus_arch: 'Audio file', mus_vol: 'Volume',
      f_firma: 'Signature', h_firma: 'Leave it empty to use your signature from “Header”.',
      f_boton: 'Button text', h_boton: 'Empty = no button.', no_button: 'No button',
      f_enlace: 'Link', h_enlace: 'For a video, a song or a booking: the button will open it.',
      f_tono: 'Colour and style', h_tono: 'The ones with a gold dot are animated.', animated: 'animated',
      f_adorno: 'Decoration', h_adorno: 'A little drawing in the corner of the door.',
      f_mov: 'Movement', h_mov: 'How the door moves while it waits to be opened.',
      f_apertura: 'Door animation', h_apertura: 'How the door opens when she taps it.',
      f_efecto: 'Effect', h_efecto: 'What bursts out of the door when it opens.',
      f_escena: 'Scene', h_escena: 'An animated moment before the content appears. She can tap to skip it.',
      inherit: function (x) { return 'Same as all (' + x + ')'; },
      f_tam: 'Size', h_tam: 'Big doors stand out more: perfect for special days.',
      f_pos: 'Position', h_pos: 'You can also drag the door in the preview. Big doors go into the first gap they fit.',
      before: '← Earlier', after: 'Later →', goto: 'Go to',
      f_nombre: 'Her name', h_nombre: 'Shown in the title wherever you write {nombre}.',
      f_titulo_c: 'Title', h_titulo_c: 'Write {nombre} where you want her name to appear.',
      f_firma_c: 'Your signature', h_firma_c: 'Added at the end of messages.',
      f_anio: 'Year', h_anio: 'Doors unlock day by day in December of this year.',
      f_pw: 'Password', h_pw: 'Not case or accent sensitive. Leave it empty for no password.',
      f_pistas: 'Hints', h_pistas: 'One is shown for each wrong guess, in this order.', add_hint: '+ Add hint', remove_hint: 'Remove hint',
      f_gtexts: 'Welcome screen', f_gt: 'Title', f_gx: 'Text', f_gp: 'Grey text inside the box', h_gp: 'Shown before she starts typing.',
      test_gate: 'Try the password screen',
      f_fondo: 'Background', h_fondo: 'They all move: rippling aurora, rising embers, shooting stars, twinkling lights…',
      f_letra: 'Lettering', h_letra: 'For the numbers, the title and the messages.',
      f_nieve: 'Snow and hearts', nieve_on: 'Falling snow', nieve_on_h: 'Snowflakes and hearts falling over the whole calendar.', copos: 'Snowflakes', corazones: 'Hearts',
      f_atajos: 'Shortcuts', mix: 'Shuffle colours', h_mix: 'Randomly shuffles the colours you already use between the doors. You can undo it.', nomov: 'Remove movements',
      foto_dentro: 'Show the photo behind the door', foto_dentro_h: 'If a day has a photo, it shows inside the door once opened.',
      all_same: 'Make all doors use these', h_all_same: 'Clears each door’s own animation, effect and scene choices.',
      sor_desc: { trineo: 'Flies across the sky with his reindeer.', bola: 'Smacks into the screen and melts away.', galleta: 'Peeks in from an edge and waves.', pinguino: 'Slides along the bottom on its belly.', estrella: 'Streaks across the sky with a sparkling tail.', buho: 'Glides across carrying a tiny letter.', muneco: 'Pops up from the bottom and tips its hat.', regalo: 'Floats gently down swaying on a parachute.', reno: 'Peeks upside down from the top edge.', globo: 'Floats slowly up across the screen.', zorro: 'Bounds playfully across the bottom.', baston: 'Bounces and spins across the screen.', tren: 'Chugs along the bottom puffing steam.', taza: 'Floats gently across trailing steam.', copo_gigante: 'Drifts slowly down spinning and glowing.' },
      show: 'Show', f_frec: 'How often', h_frec: 'How often one appears (picked at random from the ones switched on).', frec: { pocas: 'Now and then', normal: 'Normal', muchas: 'Often' },
      f_cal_lang: 'Language she sees', h_cal_lang: 'Changes the countdown, notices, buttons, welcome screen and scenes. What you write stays as it is.',
      steps: [
        'Your changes are saved automatically in this browser while you edit.',
        'To move them to the website, click <b>Download config.js</b> and put that file in the calendar folder, replacing the old one.',
        'Photos go inside the <code>fotos</code> folder, with the same name shown on each door.'
      ],
      f_import: 'Open a config.js', h_import: 'Load one you downloaded before, for example to carry on from another computer.',
      f_reset: 'Discard draft', h_reset: 'Goes back to the config.js in the folder. Anything you haven’t downloaded is lost.', reset: 'Discard draft',
      confirm_reset: 'Discard all draft changes and go back to the contents of config.js?',
      bad_file: 'I couldn’t read that file. Is it a calendar config.js?',
      tam: { '1x1': 'Normal', '2x1': 'Wide', '1x2': 'Tall', '2x2': 'Big' }
    }
  };
  /* Nombres en inglés de las opciones del calendario (en español vienen de calendario.js) */
  var EN = {
    tonos: { rojo: 'Red', verde: 'Fir green', crema: 'Cream', noche: 'Night blue', rosa: 'Rose', baston: 'Candy cane', regalo: 'Wrapped present', jersey: 'Christmas jumper', cuadros: 'Tartan', menta: 'Peppermint', galleta: 'Gingerbread', nevado: 'Snow-capped', oro: 'Shiny gold', escarcha: 'Frost', luces: 'Fairy lights', estrellada: 'Starry night', terciopelo: 'Burgundy velvet', madera: 'Warm wood', postal: 'Vintage postcard', lunares: 'Gold polka dots', aurora: 'Northern lights', fuego: 'Cozy fireplace', cristal: 'Ice crystal', purpurina: 'Festive glitter' },
    adornos: { '': 'None', corazon: 'Heart', estrella: 'Star', copo: 'Snowflake', campana: 'Bell', acebo: 'Holly' },
    movimientos: { '': 'Still', balanceo: 'Wobble', latido: 'Heartbeat', flotar: 'Float', centelleo: 'Glow', brillo: 'Shine' },
    aperturas: { bisagra: 'Hinge', voltear: 'Flip up', persiana: 'Roll up', deslizar: 'Slide', barrido: 'Wipe', desvanecer: 'Fade', caer: 'Fall off', explotar: 'Burst', remolino: 'Swirl', cortina: 'Curtain', despegar: 'Peel off', rebote: 'Bounce out', zoom: 'Zoom' },
    efectos: { ninguno: 'None', confeti: 'Confetti', corazones: 'Hearts', estrellas: 'Stars', copos: 'Snowflakes', mezcla: 'A bit of everything' },
    escenas: { ninguna: 'None', beso: 'Santa’s kiss', elfo: 'Elf with a present', calcetin: 'Stocking of presents', carta: 'Love letter', bola_nieve: 'Snow globe', fuegos: 'Fireworks', arbol: 'Christmas tree', gatito: 'Kitty in a box', muerdago: 'Mistletoe', campanas: 'Jingle bells', chocolate: 'Hot cocoa', corona: 'Holiday wreath', cascanueces: 'Nutcracker', oso: 'Polar bear', azar: 'Random' },
    objetos: { '': 'None', matcha: 'Matcha', dulce: 'Sweet treat', pan: 'Fresh bread', croquetas: 'Croquetas', cafe: 'Coffee', cena: 'Dinner date', cine: 'Movie night', helado: 'Ice cream', vino: 'Wine & toast', flores: 'Flowers', masaje: 'Massage & spa', viaje: 'Getaway', acai: 'Açaí bowl', steak: 'Steak', tarta: 'Cake' },
    fondos: { nevada: 'Snowy night', aurora: 'Northern lights', estrellas: 'Starry sky', bosque: 'Forest and moon', chimenea: 'By the fireplace', luces: 'String of lights', regalo: 'Wrapping paper' },
    tipografias: { clasica: 'Classic', manuscrita: 'Handwritten', moderna: 'Modern' },
    sorpresas: { trineo: 'Santa’s sleigh', bola: 'Giant snowball', galleta: 'Cheeky gingerbread man', pinguino: 'Sliding penguin', estrella: 'Shooting star', buho: 'Snowy owl', muneco: 'Snowman', regalo: 'Parachute gift', reno: 'Curious reindeer', globo: 'Heart balloon', zorro: 'Arctic fox', baston: 'Bouncing candy cane', tren: 'Christmas train', taza: 'Floating cocoa', copo_gigante: 'Giant snowflake' }
  };
  var ESCENAS_ES = Object.assign({ ninguna: 'Ninguna' }, A.ESCENAS, { azar: 'Al azar' });
  function t(k) { var v = I18N[L][k]; return v === undefined ? I18N.es[k] : v; }
  function opciones(grupo) {
    var es = { tonos: mapa(A.TONOS, 'nombre'), adornos: mapa(A.ADORNOS, 'nombre'), movimientos: A.MOVIMIENTOS, aperturas: A.APERTURAS, efectos: A.EFECTOS, escenas: ESCENAS_ES, fondos: mapa(A.FONDOS, 'nombre'), tipografias: A.TIPOGRAFIAS, sorpresas: A.SORPRESAS, objetos: mapa(A.OBJETOS, 'nombre') }[grupo];
    if (L !== 'en') return es;
    var o = {};
    Object.keys(es).forEach(function (k) { o[k] = EN[grupo][k] || es[k]; });
    return o;
  }
  function mapa(obj, campo) { var o = {}; Object.keys(obj).forEach(function (k) { o[k] = obj[k][campo]; }); return o; }

  /* ================= ICONOS ================= */
  var IC = {
    contenido: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/>',
    aspecto: '<path d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1.3 1.2-2.3-.8-1-.3-2.7 1.3-2.7H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11.5" r="1.1"/><circle cx="10.5" cy="7.5" r="1.1"/><circle cx="15" cy="7.8" r="1.1"/>',
    animacion: '<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    posicion: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
    portada: '<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
    acceso: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/>',
    ambiente: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="8.5" r="1.5"/>',
    aperturas: '<path d="M4 21h16"/><path d="M6 21V3h9v18"/><path d="M15 5.5l4 1.3V21"/><path d="M12 12h.01"/>',
    sorpresas: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13"/><path d="M12 8C10 4 6 4 7 7s5 1 5 1zM12 8c2-4 6-4 5-1s-5 1-5 1z"/>',
    idioma: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    archivo: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    mensaje: '<path d="M4 5h16v11H9l-5 4z"/>',
    foto: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="8.5" r="1.5"/>',
    invitacion: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    regalo: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13"/><path d="M12 8C10 4 6 4 7 7s5 1 5 1zM12 8c2-4 6-4 5-1s-5 1-5 1z"/>',
    vale: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z"/><path d="M10 8v8"/>',
    cancion: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    libre: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'
  };
  function icon(k) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>'; }
  var SECCIONES_DIA = ['contenido', 'aspecto', 'animacion', 'posicion'];
  var SECCIONES_CAL = ['portada', 'acceso', 'ambiente', 'aperturas', 'sorpresas', 'idioma', 'archivo'];

  /* ================= DATOS ================= */
  function cargar() {
    try {
      var b = localStorage.getItem(BORRADOR);
      if (b) return normalizar(JSON.parse(b));
    } catch (e) {}
    return normalizar(JSON.parse(JSON.stringify(base)));
  }
  function normalizar(c) {
    c.dias = c.dias || [];
    var hay = {};
    c.dias.forEach(function (d) { hay[d.n] = 1; });
    for (var n = 1; n <= 24; n++) if (!hay[n]) c.dias.push({ n: n, tam: '1x1', tono: 'noche', tipo: 'mensaje' });
    c.pistas = c.pistas || [];
    c.entrada = c.entrada || {};
    c.nieve = c.nieve || { activa: true, copos: 14, corazones: 7 };
    c.musica = c.musica || { activa: true, fuente: 'cajita', archivo: '', volumen: 0.35 };
    if (!c.fondo) c.fondo = 'nevada';
    if (!c.tipografia) c.tipografia = 'clasica';
    if (!c.apertura) c.apertura = 'bisagra';
    if (!c.efecto) c.efecto = 'corazones';
    if (!c.escena) c.escena = 'azar';
    if (!c.idioma) c.idioma = 'es';
    if (c.fotoDentro == null) c.fotoDentro = true;
    if (!c.sorpresas) c.sorpresas = { frecuencia: 'normal' };
    Object.keys(A.SORPRESAS).forEach(function (k) { if (c.sorpresas[k] == null) c.sorpresas[k] = true; });
    if (!c.sorpresas.frecuencia) c.sorpresas.frecuencia = 'normal';
    c.dias.forEach(function (d) {
      if (d.adorno == null) d.adorno = d.corazon ? 'corazon' : '';
      delete d.corazon;
    });
    return c;
  }
  function dia(n) { return cfg.dias.filter(function (d) { return d.n === n; })[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Guardar / deshacer ---------- */
  function guardar() {
    var now = JSON.stringify(cfg);
    if (now === ultimo) return;
    historial.push(ultimo);
    if (historial.length > 100) historial.shift();
    ultimo = now;
    $('#undo').disabled = false;
    try { localStorage.setItem(BORRADOR, now); status.textContent = t('saved'); }
    catch (e) { status.textContent = t('save_fail'); }
  }
  function cambio(estructural) {
    if (estructural) { guardar(); dibujar(); inspector(); return; }
    clearTimeout(tTexto);
    tTexto = setTimeout(function () { guardar(); dibujar(); }, 180);
  }
  function deshacer() {
    if (!historial.length) return;
    ultimo = historial.pop();
    cfg = normalizar(JSON.parse(ultimo));
    try { localStorage.setItem(BORRADOR, ultimo); } catch (e) {}
    $('#undo').disabled = !historial.length;
    if (!dia(sel)) sel = cfg.dias[0].n;
    dibujar(); inspector();
  }

  /* ---------- Vista previa ---------- */
  function resolver(ruta) { return imagenes[ruta] || ruta; }
  function dibujar() {
    var sc = preview.querySelector('.adv-scroll'), top = sc ? sc.scrollTop : 0;
    if (modo === 'editar') {
      A.calendario(preview, cfg, {
        modo: 'editar', dia: diaSim, enMarco: true, seleccionado: sel, resolverImagen: resolver,
        alElegir: function (n) { sel = n; if (SECCIONES_DIA.indexOf(seccion) < 0) seccion = 'contenido'; rail(); inspector(); marcarSel(); },
        alMover: function (desde, hasta) { mover(desde, hasta); }
      });
    } else if (conClave) {
      A.entrada(preview, cfg, function () { conClave = false; $('#conClave').checked = false; dibujar(); }, { enMarco: true });
    } else {
      A.calendario(preview, cfg, { dia: diaSim, enMarco: true, resolverImagen: resolver });
    }
    var sc2 = preview.querySelector('.adv-scroll');
    if (sc2) sc2.scrollTop = top;
    pie();
  }
  function probarApertura() {
    var d = dia(sel), btn = preview.querySelector('.adv-door[data-n="' + sel + '"]');
    if (!btn || preview.querySelector('.adv-overlay, .adv-scene')) return;
    var sc = preview.querySelector('.adv-scroll');
    if (sc) {
      var br = btn.getBoundingClientRect(), sr = sc.getBoundingClientRect();
      if (br.top < sr.top || br.bottom > sr.bottom) btn.scrollIntoView({ block: 'center' });
    }
    A.abrir(preview, btn, d, cfg, resolver, function () { dibujar(); });
  }
  function marcarSel() {
    preview.querySelectorAll('.adv-door').forEach(function (b) { b.classList.toggle('sel', Number(b.dataset.n) === sel); });
  }
  function mover(desde, hasta) {
    var d = cfg.dias.splice(desde, 1)[0];
    cfg.dias.splice(hasta, 0, d);
    sel = d.n;
    cambio(true);
  }
  function celdas() {
    var c = cfg.dias.reduce(function (s, d) { return s + (A.CELDAS[d.tam] || 1); }, 0);
    return { c: c, resto: c % 4, filas: Math.ceil(c / 4) };
  }
  function chipCeldas() {
    var k = celdas();
    return k.resto ? '<span class="chip warn">' + t('cells_warn')(k.c, 4 - k.resto) + '</span>' : '<span class="chip">' + t('cells_ok')(k.c, k.filas) + '</span>';
  }
  function pie() {
    $('#stageFoot').innerHTML = modo === 'editar' ? chipCeldas() + '<span>' + t('drag_hint') + '</span>' : '<span>' + t('test_hint')(diaSim) + '</span>';
  }
  function escalar() {
    var st = $('#stage'), h = st.clientHeight - 80, w = st.clientWidth - 40;
    var k = Math.min(1, h / 864, w / 410);
    $('#phone').style.transform = 'scale(' + k + ')';
    $('#phoneBox').style.width = (410 * k) + 'px';
    $('#phoneBox').style.height = (864 * k) + 'px';
  }

  /* ================= PIEZAS DEL PANEL ================= */
  function grupo(lab, help, cuerpo, valor) {
    return '<div class="grp"><div><div class="ghead"><span class="lab">' + lab + '</span>' + (valor ? '<span class="val">' + valor + '</span>' : '') + '</div>' +
      (help ? '<p class="help">' + help + '</p>' : '') + '</div>' + cuerpo + '</div>';
  }
  function pills(s, k, ops, actual, heredado) {
    var h = '<div class="types">';
    if (heredado) h += '<button type="button" class="inh" data-s="' + s + '" data-k="' + k + '" data-v="" aria-pressed="' + (actual === '') + '">' + heredado + '</button>';
    Object.keys(ops).forEach(function (v) {
      h += '<button type="button" data-s="' + s + '" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (actual === v) + '">' + ops[v] + '</button>';
    });
    return h + '</div>';
  }
  function campo(k, label, obj, o) {
    o = o || {};
    var id = 'f-' + k, v = esc(obj[k]);
    var ctl = o.area ? '<textarea class="in" id="' + id + '" data-f="' + k + '" placeholder="' + esc(o.ph || '') + '">' + v + '</textarea>'
                     : '<input class="in" id="' + id + '" data-f="' + k + '" value="' + v + '" placeholder="' + esc(o.ph || '') + '">';
    return '<div class="field"><label for="' + id + '">' + label + '</label>' + ctl + (o.help ? '<p class="help">' + o.help + '</p>' : '') + '</div>';
  }
  function campoG(k, label, obj, opt) {
    opt = opt || {};
    var id = 'g-' + (opt.grupo || '') + k;
    return '<div class="field"><label for="' + id + '">' + label + '</label><input class="in" id="' + id + '" ' + (opt.type ? 'type="' + opt.type + '"' : '') +
      ' data-g="' + k + '" data-grupo="' + (opt.grupo || '') + '" value="' + esc(obj[k]) + '">' + (opt.help ? '<p class="help">' + opt.help + '</p>' : '') + '</div>';
  }
  function interruptor(attr, on, titulo, desc) {
    return '<label class="switch"><span class="txt"><b>' + titulo + '</b>' + (desc ? '<span>' + desc + '</span>' : '') + '</span><input type="checkbox" ' + attr + ' ' + (on ? 'checked' : '') + '></label>';
  }
  function rango(k, label, v, max) {
    v = v == null ? 0 : v;
    return '<div class="field"><label for="r-' + k + '">' + label + '</label><div class="range"><input id="r-' + k + '" type="range" min="0" max="' + max + '" value="' + v + '" data-nieve="' + k + '"><output>' + v + '</output></div></div>';
  }
  function boton(act, txt, ic, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '">' + (ic ? icon(ic) : '') + txt + '</button>'; }

  /* ---------- Barra lateral de secciones ---------- */
  function rail() {
    var b = function (k) { return '<button type="button" data-sec="' + k + '" aria-current="' + (seccion === k) + '" title="' + t('sec')[k][1] + '">' + icon(k) + '<span>' + t('sec')[k][0] + '</span></button>'; };
    $('#rail').innerHTML = '<div class="rail-grp">' + t('grp_day') + '</div>' + SECCIONES_DIA.map(b).join('') +
      '<div class="rail-sep"></div><div class="rail-grp">' + t('grp_cal') + '</div>' + SECCIONES_CAL.map(b).join('');
  }
  function cabecera(k, accion) {
    var s = t('sec')[k];
    return '<div class="sechead"><span class="ic">' + icon(k) + '</span><div><h2>' + s[1] + '</h2><p>' + s[2] + '</p></div>' + (accion ? '<div class="act">' + accion + '</div>' : '') + '</div>';
  }
  function cabeceraDia() {
    var d = dia(sel), pos = cfg.dias.indexOf(d) + 1;
    return '<div class="dayhead"><button type="button" class="btn icon" data-act="prev" aria-label="' + t('prev') + '">' + icon('left') + '</button>' +
      '<div class="meta"><div class="big">' + t('day_title')(d.n) + '</div><span>' + t('day_pos')(pos, cfg.dias.length) + '</span></div>' +
      '<button type="button" class="btn icon" data-act="next" aria-label="' + t('next') + '">' + icon('right') + '</button></div>';
  }

  /* ---------- Secciones de la casilla ---------- */
  function secContenido(d) {
    var tp = d.tipo || 'mensaje', ay = t('ayuda')[tp] || t('ayuda').libre;
    var etq = (A.TEXTOS[cfg.idioma] || A.TEXTOS.es).etiquetas[tp] || t('no_label');
    var h = cabecera('contenido', boton('verContenido', t('show_content'), 'eye'));
    h += grupo(t('tipo_q'), t('tipo_h'), '<div class="cards">' + Object.keys(t('tipos')).map(function (k) {
      var o = t('tipos')[k];
      return '<button type="button" class="card" data-s="d" data-k="tipo" data-v="' + k + '" aria-pressed="' + (tp === k) + '">' + icon(k) + '<b>' + o[0] + '</b><span>' + o[1] + '</span></button>';
    }).join('') + '</div>');
    var txt = campo('titulo', ay[0], d) + campo('texto', ay[1], d, { area: true });
    if (tp === 'mensaje') txt += campo('firma', t('f_firma'), d, { ph: cfg.firma, help: t('h_firma') });
    txt += campo('etiqueta', t('f_etiqueta'), d, { ph: etq, help: t('h_etiqueta') });
    h += grupo(t('f_textos'), '', txt);
    var img = '';
    if (tp === 'foto' || d.imagen) {
      img = '<div class="row"><input class="in" id="f-imagen" data-f="imagen" value="' + esc(d.imagen) + '" placeholder="fotos/dia' + d.n + '.jpg"><button type="button" class="btn" data-act="elegirImg">' + t('choose') + '</button></div>' +
        (d.imagen ? '<img class="imgprev" src="' + esc(resolver(d.imagen)) + '" alt="" onerror="this.style.display=\'none\'">' : '') +
        '<input type="file" id="imgFile" accept="image/*" hidden>';
      h += grupo(t('f_imagen'), t('h_imagen'), img);
    }
    var ex = '<div class="two">' + campo('boton', t('f_boton'), d, { ph: d.enlace ? (A.TEXTOS[cfg.idioma] || A.TEXTOS.es).abrir : t('no_button'), help: t('h_boton') }) +
      campo('enlace', t('f_enlace'), d, { ph: 'https://…', help: t('h_enlace') }) + '</div>';
    var objs = opciones('objetos');
    h += grupo(t('f_objeto'), t('h_objeto'), '<div class="objs">' + Object.keys(A.OBJETOS).map(function (k) {
      var ic = k ? A.OBJETOS[k].svg : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--muted)"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>';
      return '<button type="button" class="objbtn" data-s="d" data-k="objeto" data-v="' + k + '" aria-pressed="' + ((d.objeto || '') === k) + '">' + ic + '<span>' + objs[k] + '</span></button>';
    }).join('') + '</div>', objs[d.objeto || '']);
    var c = d.cancion;
    if (tp === 'cancion' || c) {
      c = c || {};
      var sg = '<div class="two">' +
        '<div class="field"><label for="s-titulo">' + t('song_t') + '</label><input class="in" id="s-titulo" data-song="titulo" value="' + esc(c.titulo) + '" placeholder="All I Want for Christmas…"></div>' +
        '<div class="field"><label for="s-artista">' + t('song_a') + '</label><input class="in" id="s-artista" data-song="artista" value="' + esc(c.artista) + '" placeholder="Mariah Carey"></div></div>' +
        '<div class="field"><label for="s-portada">' + t('song_cov') + '</label><div class="row"><input class="in" id="s-portada" data-song="portada" value="' + esc(c.portada) + '" placeholder="fotos/portada' + d.n + '.jpg"><button type="button" class="btn" data-act="elegirCov">' + t('choose') + '</button></div>' +
        (c.portada ? '<img class="imgprev" style="height:84px;width:84px" src="' + esc(resolver(c.portada)) + '" alt="" onerror="this.style.display=\'none\'">' : '') +
        '<input type="file" id="covFile" accept="image/*" hidden></div>' +
        '<div class="field"><label for="s-audio">' + t('song_aud') + '</label><div class="row"><input class="in" id="s-audio" data-song="audio" value="' + esc(c.audio) + '" placeholder="audio/dia' + d.n + '.mp3"><button type="button" class="btn" data-act="elegirAud">' + t('choose') + '</button></div><p class="help">' + t('song_aud_h') + '</p><input type="file" id="audFile" accept="audio/*" hidden></div>' +
        '<div class="field"><label for="s-enlace">' + t('song_lnk') + '</label><input class="in" id="s-enlace" data-song="enlace" value="' + esc(c.enlace) + '" placeholder="https://open.spotify.com/track/…"></div>';
      h += grupo(t('f_cancion'), t('h_cancion'), sg);
    }
    if (d.pdf) {
      var pdfHtml = '<div class="row"><input class="in" id="f-pdf" data-f="pdf" value="' + esc(d.pdf) + '" placeholder="pdf/regalo-dia' + d.n + '.pdf"><button type="button" class="btn" data-act="elegirPdf">' + t('choose') + '</button></div>' +
        '<input type="file" id="pdfFile" accept="application/pdf,.pdf" hidden>';
      h += grupo(t('f_pdf'), t('h_pdf'), pdfHtml);
    }
    var exBtns = '';
    if (tp !== 'foto' && !d.imagen) exBtns += '<button type="button" class="btn ghost" data-act="addImg">' + t('add_img') + '</button>';
    if (tp !== 'cancion' && !d.cancion) exBtns += '<button type="button" class="btn ghost" data-act="addSong">' + t('add_song') + '</button>';
    if (!d.pdf) exBtns += '<button type="button" class="btn ghost" data-act="addPdf">' + t('add_pdf') + '</button>';
    if (exBtns) ex += '<div class="row" style="flex-wrap:wrap">' + exBtns + '</div>';
    h += grupo(t('f_extras'), '', ex);
    return h;
  }
  function secAspecto(d) {
    var tonos = opciones('tonos'), adornos = opciones('adornos');
    var tono = A.TONOS[d.tono] || A.TONOS.noche;
    var h = cabecera('aspecto');
    h += grupo(t('f_tono'), t('h_tono'), '<div class="tones">' + Object.keys(A.TONOS).map(function (k) {
      var o = A.TONOS[k];
      return '<button type="button" class="tone' + (o.animado ? ' anim' : '') + '" data-s="d" data-k="tono" data-v="' + k + '" title="' + tonos[k] + '" aria-label="' + tonos[k] + '" aria-pressed="' + (d.tono === k) + '" style="background:' + o.muestra + '"></button>';
    }).join('') + '</div>', (tonos[d.tono] || tonos.noche) + (tono.animado ? ' · ' + t('animated') : ''));
    h += grupo(t('f_adorno'), t('h_adorno'), '<div class="orns">' + Object.keys(A.ADORNOS).map(function (k) {
      var ic = k ? A.ADORNOS[k].svg.replace('class="adv-orn"', 'width="20" height="20"') : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>';
      return '<button type="button" class="orn" data-s="d" data-k="adorno" data-v="' + k + '" aria-pressed="' + ((d.adorno || '') === k) + '" title="' + adornos[k] + '" aria-label="' + adornos[k] + '">' + ic + '</button>';
    }).join('') + '</div>', adornos[d.adorno || '']);
    h += grupo(t('f_mov'), t('h_mov'), pills('d', 'movimiento', opciones('movimientos'), d.movimiento || ''));
    return h;
  }
  function secAnimacion(d) {
    var ap = opciones('aperturas'), ef = opciones('efectos'), es = opciones('escenas');
    var h = cabecera('animacion', boton('abrir', t('play'), 'play', 'pri'));
    h += grupo(t('f_apertura'), t('h_apertura'), pills('d', 'apertura', ap, d.apertura || '', t('inherit')(ap[cfg.apertura])));
    h += grupo(t('f_efecto'), t('h_efecto'), pills('d', 'efecto', ef, d.efecto || '', t('inherit')(ef[cfg.efecto])));
    h += grupo(t('f_escena'), t('h_escena'), pills('d', 'escena', es, d.escena || '', t('inherit')(es[cfg.escena])));
    return h;
  }
  function secPosicion(d) {
    var pos = cfg.dias.indexOf(d) + 1;
    var h = cabecera('posicion');
    h += grupo(t('f_tam'), t('h_tam'), '<div class="sizes">' + [['1x1', [1, 0, 0, 0]], ['2x1', [1, 1, 0, 0]], ['1x2', [1, 0, 1, 0]], ['2x2', [1, 1, 1, 1]]].map(function (o) {
      return '<button type="button" class="opt" data-s="d" data-k="tam" data-v="' + o[0] + '" aria-pressed="' + ((d.tam || '1x1') === o[0]) + '"><span class="glyph">' +
        o[1].map(function (on) { return '<span class="' + (on ? 'on' : '') + '"></span>'; }).join('') + '</span>' + t('tam')[o[0]] + '</button>';
    }).join('') + '</div>' + chipCeldas());
    h += grupo(t('f_pos'), t('h_pos'), '<div class="row">' +
      '<button type="button" class="btn" data-act="izq" ' + (pos === 1 ? 'disabled' : '') + '>' + t('before') + '</button>' +
      '<button type="button" class="btn" data-act="der" ' + (pos === cfg.dias.length ? 'disabled' : '') + '>' + t('after') + '</button>' +
      '<div class="sp"></div><label class="lab2" for="posIn">' + t('goto') + '</label><input class="in" id="posIn" type="number" min="1" max="' + cfg.dias.length + '" value="' + pos + '" style="width:64px"></div>');
    return h;
  }

  /* ---------- Secciones del calendario ---------- */
  function secPortada() {
    return cabecera('portada') + grupo(t('sec').portada[1], '',
      campoG('nombre', t('f_nombre'), cfg, { help: t('h_nombre') }) +
      campoG('titulo', t('f_titulo_c'), cfg, { help: t('h_titulo_c') }) +
      '<div class="two">' + campoG('firma', t('f_firma_c'), cfg, { help: t('h_firma_c') }) + campoG('anio', t('f_anio'), cfg, { type: 'number', help: t('h_anio') }) + '</div>');
  }
  function secAcceso() {
    var g = cfg.entrada;
    var h = cabecera('acceso', boton('probarEntrada', t('test_gate'), 'eye'));
    h += grupo(t('f_pw'), t('h_pw'), '<input class="in" id="g-contrasena" data-g="contrasena" data-grupo="" value="' + esc(cfg.contrasena) + '" aria-label="' + t('f_pw') + '">');
    h += grupo(t('f_pistas'), t('h_pistas'), cfg.pistas.map(function (p, i) {
      return '<div class="hint-row"><span class="n">' + (i + 1) + '</span><input class="in" data-pista="' + i + '" value="' + esc(p) + '" aria-label="' + t('f_pistas') + ' ' + (i + 1) + '">' +
        '<button type="button" class="btn ghost icon" data-quitar="' + i + '" aria-label="' + t('remove_hint') + ' ' + (i + 1) + '">' + icon('x') + '</button></div>';
    }).join('') + '<button type="button" class="btn ghost" data-act="addPista" style="align-self:flex-start">' + t('add_hint') + '</button>');
    h += grupo(t('f_gtexts'), '', campoG('titulo', t('f_gt'), g, { grupo: 'entrada' }) + campoG('texto', t('f_gx'), g, { grupo: 'entrada' }) + campoG('placeholder', t('f_gp'), g, { grupo: 'entrada', help: t('h_gp') }));
    return h;
  }
  function secAmbiente() {
    var fondos = opciones('fondos'), tipos = opciones('tipografias'), n = cfg.nieve;
    var h = cabecera('ambiente');
    h += grupo(t('f_fondo'), t('h_fondo'), '<div class="bgs">' + Object.keys(A.FONDOS).map(function (k) {
      return '<button type="button" class="bgopt" data-s="c" data-k="fondo" data-v="' + k + '" aria-pressed="' + (cfg.fondo === k) + '"><span class="bgsw" style="background:' + A.FONDOS[k].muestra + '"></span>' + fondos[k] + '</button>';
    }).join('') + '</div>');
    h += grupo(t('f_letra'), t('h_letra'), '<div class="sizes" style="grid-template-columns:repeat(3,1fr)">' + Object.keys(A.TIPOGRAFIAS).map(function (k) {
      var f = { clasica: "font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:600", manuscrita: 'font-family:Caveat,cursive;font-weight:700', moderna: "font-family:'DM Sans',sans-serif;font-weight:600;letter-spacing:-.03em" }[k];
      return '<button type="button" class="opt" data-s="c" data-k="tipografia" data-v="' + k + '" aria-pressed="' + (cfg.tipografia === k) + '"><span style="' + f + ';font-size:28px;line-height:1;color:var(--ink)">24</span>' + tipos[k] + '</button>';
    }).join('') + '</div>');
    h += grupo(t('f_nieve'), '', interruptor('data-nieve="activa"', n.activa !== false, t('nieve_on'), t('nieve_on_h')) + rango('copos', t('copos'), n.copos, 40) + rango('corazones', t('corazones'), n.corazones, 20));
    var m = cfg.musica || { activa: true, fuente: 'cajita', archivo: '', volumen: 0.35 };
    var musHtml = interruptor('data-mus="activa"', m.activa !== false, t('mus_on'), t('mus_on_h')) +
      '<div class="types">' +
      '<button type="button" data-musf="cajita" aria-pressed="' + ((m.fuente || 'cajita') === 'cajita') + '">' + t('mus_box') + '</button>' +
      '<button type="button" data-musf="archivo" aria-pressed="' + (m.fuente === 'archivo') + '">' + t('mus_file') + '</button></div>' +
      (m.fuente === 'archivo' ? '<div class="field"><label for="m-archivo">' + t('mus_arch') + '</label><div class="row"><input class="in" id="m-archivo" data-mus="archivo" value="' + esc(m.archivo) + '" placeholder="audio/navidad.mp3"><button type="button" class="btn" data-act="elegirBgm">' + t('choose') + '</button></div><input type="file" id="bgmFile" accept="audio/*" hidden></div>' : '') +
      '<div class="field"><label for="r-vol">' + t('mus_vol') + '</label><div class="range"><input id="r-vol" type="range" min="5" max="100" value="' + Math.round((m.volumen == null ? .35 : m.volumen) * 100) + '" data-mus="volumen"><output>' + Math.round((m.volumen == null ? .35 : m.volumen) * 100) + '%</output></div></div>';
    h += grupo(t('f_musica'), '', musHtml);
        h += grupo(t('f_atajos'), t('h_mix'), '<div class="row" style="flex-wrap:wrap">' + boton('mezclar', t('mix'), 'shuffle') + boton('todasMov', t('nomov')) + '</div>');
    return h;
  }
  function secAperturas() {
    var h = cabecera('aperturas', boton('abrir', t('play'), 'play', 'pri'));
    h += grupo(t('f_apertura'), t('h_apertura'), pills('c', 'apertura', opciones('aperturas'), cfg.apertura));
    h += grupo(t('f_efecto'), t('h_efecto'), pills('c', 'efecto', opciones('efectos'), cfg.efecto));
    h += grupo(t('f_escena'), t('h_escena'), pills('c', 'escena', opciones('escenas'), cfg.escena));
    h += grupo(t('foto_dentro'), '', interruptor('data-cbool="fotoDentro"', cfg.fotoDentro !== false, t('foto_dentro'), t('foto_dentro_h')));
    h += grupo(t('all_same'), t('h_all_same'), boton('todasAbrir', t('all_same')).replace('class="btn ', 'style="align-self:flex-start" class="btn '));
    return h;
  }
  function secSorpresas() {
    var so = cfg.sorpresas, nom = opciones('sorpresas');
    var h = cabecera('sorpresas');
    h += grupo(t('sec').sorpresas[0], '', Object.keys(A.SORPRESAS).map(function (k) {
      return '<div class="surp">' + interruptor('data-sor="' + k + '"', so[k], nom[k], t('sor_desc')[k]) + '<button type="button" class="btn" data-ver="' + k + '">' + icon('play') + t('show') + '</button></div>';
    }).join(''));
    h += grupo(t('f_frec'), t('h_frec'), '<div class="types">' + ['pocas', 'normal', 'muchas'].map(function (k) {
      return '<button type="button" data-frec="' + k + '" aria-pressed="' + (so.frecuencia === k) + '">' + t('frec')[k] + '</button>';
    }).join('') + '</div>');
    return h;
  }
  function secIdioma() {
    var flag = { es: $('#flags [data-lang="es"] svg').outerHTML, en: $('#flags [data-lang="en"] svg').outerHTML };
    return cabecera('idioma') + grupo(t('f_cal_lang'), t('h_cal_lang'), '<div class="cards" style="grid-template-columns:1fr 1fr">' + [['es', 'Español'], ['en', 'English']].map(function (o) {
      return '<button type="button" class="card" data-s="c" data-k="idioma" data-v="' + o[0] + '" aria-pressed="' + (cfg.idioma === o[0]) + '" style="flex-direction:row;align-items:center;gap:10px">' +
        flag[o[0]].replace('<svg ', '<svg style="width:28px;height:19px;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.12)" ') + '<b>' + o[1] + '</b></button>';
    }).join('') + '</div>');
  }
  function secArchivo() {
    var h = cabecera('archivo');
    h += grupo(t('sec').archivo[1], '', '<ol class="steps">' + t('steps').map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ol>' +
      '<button type="button" class="btn pri" data-act="descargar" style="align-self:flex-start">' + icon('archivo') + t('download') + '</button>');
    h += grupo(t('f_import'), t('h_import'), boton('importar', t('import'), 'upload').replace('class="btn ', 'style="align-self:flex-start" class="btn '));
    h += grupo(t('f_reset'), t('h_reset'), boton('reset', t('reset'), 'trash', 'danger').replace('class="btn ', 'style="align-self:flex-start" class="btn '));
    return h;
  }

  function inspector() {
    var top = insp.scrollTop, d = dia(sel), h;
    switch (seccion) {
      case 'contenido': h = cabeceraDia() + secContenido(d); break;
      case 'aspecto': h = cabeceraDia() + secAspecto(d); break;
      case 'animacion': h = cabeceraDia() + secAnimacion(d); break;
      case 'posicion': h = cabeceraDia() + secPosicion(d); break;
      case 'portada': h = secPortada(); break;
      case 'acceso': h = secAcceso(); break;
      case 'ambiente': h = secAmbiente(); break;
      case 'aperturas': h = secAperturas(); break;
      case 'sorpresas': h = secSorpresas(); break;
      case 'idioma': h = secIdioma(); break;
      default: h = secArchivo();
    }
    insp.innerHTML = h;
    insp.scrollTop = top;
  }
  function irA(k) { seccion = k; insp.scrollTop = 0; rail(); inspector(); }

  /* ---------- Idioma del calendario: traduce los textos de ejemplo ---------- */
  var POR_DEFECTO = {
    es: { titulo: 'Para ti, {nombre}', gt: 'Este calendario tiene dueña', gx: 'Escribe la contraseña para entrar. Cada intento fallido te da una pista.', gp: 'Pista: es una palabra', boton: 'Acepto' },
    en: { titulo: 'For you, {nombre}', gt: 'This calendar belongs to someone special', gx: 'Type the password to come in. Every wrong guess gives you a hint.', gp: 'Hint: it’s one word', boton: 'I accept' }
  };
  function traducirTextos(de, a) {
    var o = POR_DEFECTO[de || 'es'], n = POR_DEFECTO[a];
    if (!o || !n || de === a) return;
    if (!cfg.titulo || cfg.titulo === o.titulo) cfg.titulo = n.titulo;
    var g = cfg.entrada;
    if (!g.titulo || g.titulo === o.gt) g.titulo = n.gt;
    if (!g.texto || g.texto === o.gx) g.texto = n.gx;
    if (g.placeholder === o.gp) g.placeholder = n.gp;
    cfg.dias.forEach(function (x) { if (x.boton === o.boton) x.boton = n.boton; });
  }

  /* ================= EVENTOS DEL PANEL ================= */
  $('#rail').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sec]');
    if (b) irA(b.dataset.sec);
  });
  insp.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = dia(sel), i = cfg.dias.indexOf(d);
    if (b.dataset.ver) { A.sorpresa(preview, b.dataset.ver); return; }
    if (b.dataset.frec) { cfg.sorpresas.frecuencia = b.dataset.frec; return cambio(true); }
    if (b.dataset.musf) { cfg.musica.fuente = b.dataset.musf; return cambio(true); }
    if (b.dataset.quitar != null) { cfg.pistas.splice(Number(b.dataset.quitar), 1); return cambio(true); }
    if (b.dataset.k) {
      var k = b.dataset.k, v = b.dataset.v;
      if (k === 'idioma') traducirTextos(cfg.idioma, v);
      if (k === 'tipo' && v === 'invitacion' && !d.boton) d.boton = POR_DEFECTO[cfg.idioma === 'en' ? 'en' : 'es'].boton;
      if (k === 'tipo' && v === 'vale' && !d.boton) d.boton = cfg.idioma === 'en' ? 'Redeem' : 'Canjear';
      (b.dataset.s === 'c' ? cfg : d)[k] = v;
      cambio(true);
      if (k === 'apertura' || k === 'efecto' || k === 'escena') probarApertura();
      return;
    }
    switch (b.dataset.act) {
      case 'prev': sel = sel === 1 ? 24 : sel - 1; inspector(); marcarSel(); break;
      case 'next': sel = sel === 24 ? 1 : sel + 1; inspector(); marcarSel(); break;
      case 'izq': mover(i, i - 1); break;
      case 'der': mover(i, i + 1); break;
      case 'abrir': probarApertura(); break;
      case 'verContenido': if (!preview.querySelector('.adv-overlay')) A.hoja(preview, d, cfg, resolver); break;
      case 'addImg': d.imagen = 'fotos/dia' + d.n + '.jpg'; cambio(true); break;
      case 'elegirImg': $('#imgFile').click(); break;
      case 'addSong': d.cancion = { titulo: '', artista: '', portada: '', audio: '', enlace: '' }; cambio(true); break;
      case 'elegirCov': $('#covFile').click(); break;
      case 'elegirAud': $('#audFile').click(); break;
      case 'elegirBgm': $('#bgmFile').click(); break;
      case 'addPdf': d.pdf = 'pdf/dia' + d.n + '.pdf'; cambio(true); break;
      case 'elegirPdf': $('#pdfFile').click(); break;
      case 'addPista': cfg.pistas.push(''); cambio(true); var ins = insp.querySelectorAll('[data-pista]'); if (ins.length) ins[ins.length - 1].focus(); break;
      case 'probarEntrada': setModo('probar'); conClave = true; $('#conClave').checked = true; dibujar(); break;
      case 'mezclar':
        var tonos = cfg.dias.map(function (x) { return x.tono; });
        for (var j = tonos.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), tmp = tonos[j]; tonos[j] = tonos[r]; tonos[r] = tmp; }
        cfg.dias.forEach(function (x, q) { x.tono = tonos[q]; });
        cambio(true); break;
      case 'todasMov': cfg.dias.forEach(function (x) { x.movimiento = ''; }); cambio(true); break;
      case 'todasAbrir': cfg.dias.forEach(function (x) { x.apertura = ''; x.efecto = ''; x.escena = ''; }); cambio(true); break;
      case 'descargar': descargar(); break;
      case 'importar': $('#fileImport').click(); break;
      case 'reset':
        if (confirm(t('confirm_reset'))) {
          localStorage.removeItem(BORRADOR);
          cfg = normalizar(JSON.parse(JSON.stringify(base)));
          cambio(true);
        }
        break;
    }
  });
  insp.addEventListener('input', function (e) {
    var el = e.target, d = dia(sel);
    if (el.dataset.f) { d[el.dataset.f] = el.value; return cambio(false); }
    if (el.dataset.g) {
      var obj = el.dataset.grupo ? cfg[el.dataset.grupo] : cfg;
      obj[el.dataset.g] = el.type === 'number' ? Number(el.value) : el.value;
      return cambio(false);
    }
    if (el.dataset.pista != null) { cfg.pistas[Number(el.dataset.pista)] = el.value; return cambio(false); }
    if (el.dataset.nieve && el.type === 'range') { cfg.nieve[el.dataset.nieve] = Number(el.value); el.nextElementSibling.textContent = el.value; return cambio(false); }
    if (el.dataset.song) { d.cancion = d.cancion || {}; d.cancion[el.dataset.song] = el.value; return cambio(false); }
    if (el.dataset.mus === 'archivo') { cfg.musica.archivo = el.value; return cambio(false); }
    if (el.dataset.mus === 'volumen') { cfg.musica.volumen = Number(el.value) / 100; el.nextElementSibling.textContent = el.value + '%'; return cambio(false); }
  });
  insp.addEventListener('change', function (e) {
    var el = e.target, d = dia(sel);
    if (el.dataset.nieve === 'activa') { cfg.nieve.activa = el.checked; return cambio(true); }
    if (el.dataset.sor) { cfg.sorpresas[el.dataset.sor] = el.checked; return cambio(true); }
    if (el.dataset.cbool) { cfg[el.dataset.cbool] = el.checked; return cambio(true); }
    if (el.id === 'posIn') {
      var to = Math.max(1, Math.min(cfg.dias.length, Number(el.value) || 1)) - 1;
      return mover(cfg.dias.indexOf(d), to);
    }
    if (el.id === 'f-imagen') return cambio(true);
    if (el.id === 'imgFile' && el.files[0]) {
      var f = el.files[0], ruta = 'fotos/' + f.name;
      imagenes[ruta] = URL.createObjectURL(f);
      d.imagen = ruta;
      cambio(true);
    }
    if (el.dataset.mus === 'activa') { cfg.musica.activa = el.checked; return cambio(true); }
    if (el.id === 'covFile' && el.files[0]) {
      var f2 = el.files[0], r2 = 'fotos/' + f2.name;
      imagenes[r2] = URL.createObjectURL(f2);
      d.cancion = d.cancion || {}; d.cancion.portada = r2;
      return cambio(true);
    }
    if (el.id === 'audFile' && el.files[0]) {
      var f3 = el.files[0], r3 = 'audio/' + f3.name;
      imagenes[r3] = URL.createObjectURL(f3);
      d.cancion = d.cancion || {}; d.cancion.audio = r3;
      return cambio(true);
    }
    if (el.id === 'bgmFile' && el.files[0]) {
      var f4 = el.files[0], r4 = 'audio/' + f4.name;
      imagenes[r4] = URL.createObjectURL(f4);
      cfg.musica.archivo = r4;
      return cambio(true);
    }
    if (el.id === 'pdfFile' && el.files[0]) {
      var f5 = el.files[0], r5 = 'pdf/' + f5.name;
      imagenes[r5] = URL.createObjectURL(f5);
      d.pdf = r5;
      return cambio(true);
    }
  });

  /* ================= BARRA SUPERIOR ================= */
  function setModo(m) {
    modo = m;
    document.querySelectorAll('#modos button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.modo === m)); });
    $('#gateOpt').hidden = m !== 'probar';
    if (m !== 'probar') { conClave = false; $('#conClave').checked = false; }
  }
  document.querySelectorAll('#modos button').forEach(function (b) {
    b.addEventListener('click', function () { setModo(b.dataset.modo); dibujar(); });
  });
  $('#dia').addEventListener('input', function (e) {
    diaSim = Number(e.target.value);
    textoDia();
    dibujar();
  });
  function textoDia() { $('#diaOut').textContent = diaSim === 0 ? t('sim_before') : t('sim_fmt')(diaSim); }
  $('#conClave').addEventListener('change', function (e) { conClave = e.target.checked; dibujar(); });
  $('#undo').addEventListener('click', deshacer);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); deshacer(); }
  });
  function descargar() {
    guardar();
    var txt = '/* Contenido del calendario. Generado con editor.html el ' + new Date().toLocaleString('es-ES') + ' */\nwindow.CALENDARIO = ' + JSON.stringify(cfg, null, 2) + ';\n';
    var url = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' }));
    var a = document.createElement('a');
    a.href = url; a.download = 'config.js';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    status.textContent = t('downloaded');
  }
  $('#descargar').addEventListener('click', descargar);
  $('#importar').addEventListener('click', function () { $('#fileImport').click(); });
  $('#fileImport').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    f.text().then(function (txt) {
      try {
        var json = txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1);
        cfg = normalizar(JSON.parse(json));
        sel = cfg.dias[0].n;
        cambio(true);
        status.textContent = t('imported') + f.name;
      } catch (err) { alert(t('bad_file')); }
      e.target.value = '';
    });
  });

  /* Idioma del editor (banderas) */
  function aplicarIdioma() {
    document.documentElement.lang = L;
    document.title = L === 'en' ? 'Editor · Advent calendar' : 'Editor · Calendario de Adviento';
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('#flags button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === L)); });
    $('#undo').title = t('undo'); $('#undo').setAttribute('aria-label', t('undo'));
    status.textContent = t('saved');
    textoDia(); rail(); inspector(); pie();
  }
  document.querySelectorAll('#flags button').forEach(function (b) {
    b.addEventListener('click', function () {
      L = b.dataset.lang;
      try { localStorage.setItem(IDIOMA_ED, L); } catch (e) {}
      aplicarIdioma();
    });
  });

  window.addEventListener('resize', escalar);
  escalar();
  dibujar();
  aplicarIdioma();
})();
