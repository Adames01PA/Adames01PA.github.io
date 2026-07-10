// ===== SCRIPTS DE YAPPY SENIOR =====
const body = document.body;
const navButtons = document.querySelectorAll('.nav-button');
const navItems = document.querySelectorAll('.nav-item');
const mobileNav = document.getElementById('mobileNav');
const hamburger = document.getElementById('hamburger');
const accessBtn = document.getElementById('accessBtn');
const accessPanel = document.getElementById('accessPanel');

function closeAllDropdowns(exceptItem) {
  navItems.forEach(item => {
    if (item !== exceptItem) {
      item.classList.remove('open');
      const btn = item.querySelector('.nav-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });
}

navButtons.forEach(btn => {
  btn.addEventListener('click', event => {
    event.stopPropagation();
    const item = btn.closest('.nav-item');
    const willOpen = !item.classList.contains('open');
    closeAllDropdowns(item);
    item.classList.toggle('open', willOpen);
    btn.setAttribute('aria-expanded', String(willOpen));
  });
});

document.addEventListener('click', event => {
  if (!event.target.closest('.nav-item')) closeAllDropdowns();
  if (!event.target.closest('#accessPanel') && !event.target.closest('#accessBtn')) {
    accessPanel.classList.remove('open');
    accessBtn.setAttribute('aria-expanded', 'false');
  }
});

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    closeAllDropdowns();
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

hamburger.addEventListener('click', event => {
  event.stopPropagation();
  const isOpen = mobileNav.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

accessBtn.addEventListener('click', event => {
  event.stopPropagation();
  const isOpen = accessPanel.classList.toggle('open');
  accessBtn.setAttribute('aria-expanded', String(isOpen));
});

document.getElementById('darkToggle').addEventListener('change', e => body.classList.toggle('dark-mode', e.target.checked));
document.getElementById('bigToggle').addEventListener('change', e => body.classList.toggle('big-text', e.target.checked));
document.getElementById('contrastToggle').addEventListener('change', e => body.classList.toggle('high-contrast', e.target.checked));

document.getElementById('readPage').addEventListener('click', () => {
  if (!('speechSynthesis' in window)) {
    alert('Tu navegador no permite lectura por voz en esta página.');
    return;
  }
  window.speechSynthesis.cancel();
  const text = document.getElementById('main').innerText.replace(/\s+/g, ' ').trim();
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 4500));
  utterance.lang = 'es-PA';
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
});

const form = document.getElementById('contactForm');
const formMsg = document.getElementById('formMsg');
form.addEventListener('submit', event => {
  event.preventDefault();
  formMsg.textContent = '¡Registro exitoso! Pronto recibirás más información sobre Yappy Senior.';
  form.reset();
});

// ===== CHATBOT MEJORADO CON LIMPIEZA =====
const chatToggle = document.getElementById('chatToggle');
const chatPanel = document.getElementById('chatPanel');
const closeChat = document.getElementById('closeChat');
const chatBody = document.getElementById('chatBody');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const quickReplies = document.getElementById('quickReplies');

// Guardar el estado inicial del chat para poder resetearlo
const initialChatHTML = chatBody.innerHTML;

let chatContext = {};

function toggleChat(force) {
  const open = typeof force === 'boolean' ? force : !chatPanel.classList.contains('open');
  chatPanel.classList.toggle('open', open);
  chatToggle.setAttribute('aria-label', open ? 'Cerrar chatbot' : 'Abrir chatbot');
  if (open) {
    setTimeout(() => chatInput.focus(), 80);
    chatContext = {};
  }
}

chatToggle.addEventListener('click', () => toggleChat());
closeChat.addEventListener('click', () => toggleChat(false));

function resetChat() {
  // Restaurar el contenido original del chat
  chatBody.innerHTML = initialChatHTML;
  // Reasignar quickReplies porque los elementos fueron recreados
  const newQuickReplies = document.getElementById('quickReplies');
  if (newQuickReplies) {
    // Limpiar event listeners anteriores y asignar nuevo
    newQuickReplies.replaceWith(newQuickReplies.cloneNode(true));
    // Reasignar la variable quickReplies al nuevo elemento
    const updatedQuickReplies = document.getElementById('quickReplies');
    if (updatedQuickReplies) {
      // Reasignar evento de clic para los botones
      updatedQuickReplies.addEventListener('click', event => {
        if (event.target.matches('button')) {
          handleChat(event.target.textContent);
        }
      });
    }
  }
  chatContext = {};
  chatBody.scrollTop = 0;
}

// Botón de limpieza
const cleanBtn = document.getElementById('cleanChat');
if (cleanBtn) {
  cleanBtn.addEventListener('click', resetChat);
}

function addMessage(text, sender, options = null) {
  const div = document.createElement('div');
  div.className = 'msg ' + sender;
  div.textContent = text;
  chatBody.insertBefore(div, quickReplies);
  chatBody.scrollTop = chatBody.scrollHeight;

  // Si hay opciones, mostrarlas como botones rápidos
  if (options && options.length > 0) {
    const container = document.createElement('div');
    container.className = 'quick-replies';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = opt;
      
      // Manejo especial para acciones concretas
      if (opt === 'Contactar por WhatsApp') {
        btn.addEventListener('click', () => {
          window.open('https://wa.me/50763288353', '_blank');
          handleChat('Contactar por WhatsApp');
        });
      } else if (opt === 'Enviar correo') {
        btn.addEventListener('click', () => {
          window.location.href = 'mailto:alejandroadames25@outlook.com';
          handleChat('Enviar correo');
        });
      } else if (opt === 'Visitar Instagram') {
        btn.addEventListener('click', () => {
          window.open('https://www.instagram.com/yappy.seniorpa', '_blank');
          handleChat('Visitar Instagram');
        });
      } else {
        btn.addEventListener('click', () => handleChat(opt));
      }
      
      container.appendChild(btn);
    });
    chatBody.insertBefore(container, quickReplies);
    chatBody.scrollTop = chatBody.scrollHeight;
  }
}

function getBotReply(message) {
  const msg = message.toLowerCase().trim();
  
  // Comando para limpiar el chat
  if (msg.includes('limpiar') || msg.includes('borrar') || msg.includes('reset') || msg.includes('nuevo chat')) {
    // Ejecutar limpieza y devolver respuesta
    setTimeout(resetChat, 300);
    return {
      text: '🧹 ¡Listo! He limpiado la conversación. ¿En qué puedo ayudarte ahora?',
      options: ['Hola', 'Quiero afiliarme', 'Cómo funciona', 'Hablar con un agente']
    };
  }

  // === SALUDO Y PRESENTACIÓN ===
  if (msg.includes('hola') || msg.includes('buenas') || msg.includes('saludos') || msg.includes('buen día')) {
    return {
      text: '¡Hola! 😊 Soy el asistente de Yappy Senior. Estoy aquí para ayudarte con todo lo que necesites. ¿Tienes alguna duda sobre la app, los servicios o cómo afiliarte al programa beta?',
      options: ['Quiero afiliarme', 'Cómo funciona', 'Ayuda con la app', 'Hablar con un agente']
    };
  }

  // === AFILIACIÓN ===
  if (msg.includes('afiliar') || msg.includes('registrar') || msg.includes('beta') || msg.includes('programa') || msg.includes('unirse')) {
    return {
      text: '¡Excelente! 🎉 Para unirte al programa beta de Yappy Senior solo debes completar el formulario de afiliación. Puedes hacerlo haciendo clic en "Comienza Ahora" en la página principal o en la sección "Afiliación" del menú. Allí podrás registrarte con tu nombre, correo y número de WhatsApp. ¿Te ayudo con algo más?',
      options: ['Quiero afiliarme ahora', 'Ver servicios', 'Preguntar otra cosa']
    };
  }

  // === CÓMO FUNCIONA (pasos) ===
  if (msg.includes('funciona') || msg.includes('pasos') || msg.includes('instalar') || msg.includes('descargar') || msg.includes('cómo usar')) {
    return {
      text: '📲 Usar Yappy Senior es muy sencillo. Solo sigue estos 6 pasos:\n\n1️⃣ Descarga la app desde tu tienda de aplicaciones.\n2️⃣ Ingresa con tu cédula o reconocimiento facial.\n3️⃣ Explora tu pantalla principal, simple y ordenada.\n4️⃣ Envía o pide dinero a familiares o amigos.\n5️⃣ Paga servicios como luz, agua, teléfono o recarga celular.\n6️⃣ Revisa tus movimientos con total claridad.\n\n¿Quieres más detalles sobre algún paso?',
      options: ['Más sobre descarga', 'Cómo enviar dinero', 'Pagar servicios', 'Ver movimientos']
    };
  }

  // === DESCARGA ===
  if (msg.includes('descarg') || msg.includes('tienda') || msg.includes('play store') || msg.includes('app store')) {
    return {
      text: '📱 Puedes descargar Yappy Senior desde tu tienda de aplicaciones:\n- En Android: Google Play Store\n- En iPhone: App Store\n\nBusca "Yappy Senior" y descárgala de forma segura. Recuerda que es totalmente gratuita. ¿Necesitas ayuda con la instalación?',
      options: ['Ayuda con instalación', 'Ya la descargué', 'Volver al inicio']
    };
  }

  // === ENVIAR DINERO ===
  if (msg.includes('enviar') || msg.includes('transferir') || msg.includes('mandar dinero') || msg.includes('pagar a')) {
    return {
      text: '💰 Para enviar dinero con Yappy Senior:\n1. Abre la app y selecciona "Enviar dinero".\n2. Elige el contacto (puede ser de tu agenda o ingresar el número).\n3. Ingresa el monto y confirma con tu huella o PIN.\n4. ¡Listo! El destinatario recibirá el dinero al instante.\n\nRecuerda que solo debes enviar a personas de confianza.',
      options: ['¿Cómo recibo dinero?', 'Seguridad', 'Ver mis movimientos']
    };
  }

  // === RECIBIR DINERO ===
  if (msg.includes('recibir') || msg.includes('pedir dinero') || msg.includes('me pagan')) {
    return {
      text: '💵 Para recibir dinero solo necesitas compartir tu número de celular o código de Yappy Senior. Cuando alguien te envíe dinero, recibirás una notificación y verás el monto reflejado en tu saldo. También puedes generar un código QR para que te escaneen y te paguen al instante. ¿Necesitas ayuda para generar tu código?',
      options: ['Generar QR', 'Ver saldo', 'Historial']
    };
  }

  // === PAGAR SERVICIOS ===
  if (msg.includes('pagar servicios') || msg.includes('luz') || msg.includes('agua') || msg.includes('teléfono') || msg.includes('internet') || msg.includes('recarga')) {
    return {
      text: '🧾 Con Yappy Senior puedes pagar tus servicios desde un solo lugar:\n- Luz, agua, teléfono, internet y cable.\n- Recarga de celular para ti o tus familiares.\n\nSolo debes ir a la sección "Pagar servicios", seleccionar la empresa, ingresar tu número de contrato o referencia, y confirmar el pago. Es rápido y seguro. ¿Qué servicio deseas pagar?',
      options: ['Pagar luz', 'Recarga celular', 'Ver historial de pagos']
    };
  }

  // === MOVIMIENTOS / HISTORIAL ===
  if (msg.includes('movimientos') || msg.includes('historial') || msg.includes('actividad') || msg.includes('estado')) {
    return {
      text: '📊 Puedes revisar todos tus movimientos en la sección "Revisar movimientos" de la app. Allí verás:\n- Fechas y montos de cada transacción.\n- Estado: enviado, recibido, pagado o pendiente.\n- Saldo actualizado.\n\nSi ves algún movimiento que no reconoces, comunícate con nosotros de inmediato al WhatsApp 6328-8353.',
      options: ['Ver saldo', 'Reportar problema', 'Contactar soporte']
    };
  }

  // === SEGURIDAD ===
  if (msg.includes('seguridad') || msg.includes('seguro') || msg.includes('biometr') || msg.includes('contraseña') || msg.includes('clave') || msg.includes('olvidé')) {
    return {
      text: '🔐 La seguridad es nuestra prioridad. Para proteger tu cuenta:\n- Usa tu huella o reconocimiento facial para acceder (biometría).\n- Nunca compartas tu clave con nadie.\n- Activa las alertas para recibir notificaciones de cada operación.\n- Si olvidaste tu clave, usa la opción "Recuperar clave" dentro de la app.\n\n¿Necesitas ayuda para configurar tu biometría?',
      options: ['Ayuda con biometría', 'Cambiar clave', 'Reportar robo']
    };
  }

  // === CUPONES ===
  if (msg.includes('cupón') || msg.includes('cupon') || msg.includes('oferta') || msg.includes('premio') || msg.includes('descuento')) {
    return {
      text: '🎟️ Tenemos cupones especiales para ti:\n- **BIENVENIDO10**: descuento en tu primera operación.\n- **SENIORMES**: oferta mensual en comercios aliados.\n- **PUNTOS**: acumula puntos por pagos frecuentes.\n- **REFIERE**: beneficio por invitar a otro adulto mayor.\n\n¡No olvides usarlos! ¿Quieres saber más sobre alguno?',
      options: ['Cómo usar BIENVENIDO10', 'Ver comercios aliados', 'Canjear puntos']
    };
  }

  // === UBICACIÓN ===
  if (msg.includes('ubic') || msg.includes('dónde') || msg.includes('donde') || msg.includes('mapa') || msg.includes('sucursal')) {
    return {
      text: '📍 Puedes encontrar apoyo en:\n- **Oficina principal**: Sucursal Los Andes, Ciudad de Panamá.\n- **Puntos aliados**: Farmacias Arrocha, Metro Plus y centros de salud.\n- **Sucursales Banco General**: Los Andes 2, Iglesia del Carmen, Vía España, 12 de Octubre y San Miguelito.\n\nTambién puedes ver el mapa interactivo en nuestra sección "Ubicación". ¿Te ayudo con indicaciones?',
      options: ['Ver mapa', 'Dirección exacta', 'Horarios']
    };
  }

  // === HORARIOS ===
  if (msg.includes('horario') || msg.includes('atención') || msg.includes('abren') || msg.includes('cierre')) {
    return {
      text: '🕘 Nuestro horario de atención es de lunes a viernes, de 8:00 a.m. a 5:00 p.m. Durante ese horario puedes contactarnos por teléfono al 6328-8353 o por WhatsApp. Si necesitas ayuda fuera de horario, escríbenos y te responderemos al siguiente día hábil.',
      options: ['Contactar ahora', 'Dejar mensaje', 'Volver']
    };
  }

  // === CONTACTO (teléfono, correo, WhatsApp) ===
  if (msg.includes('contacto') || msg.includes('teléfono') || msg.includes('correo') || msg.includes('whatsapp') || msg.includes('llamar') || msg.includes('escribir')) {
    return {
      text: '📞 Puedes contactarnos por estos medios:\n- **WhatsApp**: 6328-8353 (respuesta rápida)\n- **Teléfono**: 6328-8353 (de 8 a.m. a 5 p.m.)\n- **Correo**: alejandroadames25@outlook.com\n- **Redes**: Instagram @yappy.seniorpa\n\n¿Por qué medio prefieres comunicarte?',
      options: ['Enviar WhatsApp', 'Llamar', 'Enviar correo', 'Visitar Instagram']
    };
  }

  // === HABLAR CON UN AGENTE ===
  if (msg.includes('agente') || msg.includes('humano') || msg.includes('persona real') || msg.includes('asesor') || msg.includes('atención personalizada')) {
    return {
      text: '👤 Claro, te pondré en contacto con **Alejandro Adames**, nuestro fundador y experto en Yappy Senior. Él está disponible para atenderte personalmente por WhatsApp. Puedes escribirle directamente al número **6328-8353** o hacer clic en el botón de abajo para abrir el chat. ¡Él estará encantado de ayudarte!',
      options: ['Contactar por WhatsApp', 'Ver más información', 'Preguntar otra cosa']
    };
  }

  // === GRACIAS / DESPEDIDA ===
  if (msg.includes('gracias') || msg.includes('ok') || msg.includes('perfecto') || msg.includes('entendido')) {
    return {
      text: '¡Con gusto! 😊 Recuerda que estoy aquí para ayudarte cuando lo necesites. ¿Hay algo más en lo que pueda asistirte?',
      options: ['Sí, otra pregunta', 'No, eso es todo']
    };
  }

  // === RESPUESTA POR DEFECTO ===
  return {
    text: 'Gracias por tu mensaje. 😊 Aún no tengo una respuesta específica para eso, pero puedo ayudarte con estos temas:\n\n- Afiliación al beta\n- Cómo funciona la app\n- Seguridad y claves\n- Cupones y ofertas\n- Contacto y ubicación\n- Hablar con un agente\n- Limpiar chat\n\n¿Cuál de estos te interesa?',
    options: ['Afiliarme', 'Cómo funciona', 'Seguridad', 'Cupones', 'Contacto', 'Hablar con un agente', 'Limpiar chat']
  };
}

function handleChat(text) {
  const clean = text.trim();
  if (!clean) return;

  addMessage(clean, 'user');

  const response = getBotReply(clean);
  setTimeout(() => {
    addMessage(response.text, 'bot', response.options || null);
  }, 400);
}

chatForm.addEventListener('submit', event => {
  event.preventDefault();
  handleChat(chatInput.value);
  chatInput.value = '';
});

// Evento para los botones de respuesta rápida (iniciales)
quickReplies.addEventListener('click', event => {
  if (event.target.matches('button')) {
    handleChat(event.target.textContent);
  }
});