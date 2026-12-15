(() => {
  const peopleInput = document.getElementById('people');
  const cupsInput = document.getElementById('cups');
  const methodInputs = [...document.querySelectorAll('input[name="method"]')];
  const bagsOutput = document.getElementById('bags');
  const monthlyOutput = document.getElementById('monthly-grams');
  const dailyOutput = document.getElementById('daily-grams');
  const grindName = document.getElementById('grind-name');
  const grindDescription = document.getElementById('grind-description');
  const progressFill = document.getElementById('progress-fill');
  const grindIcon = document.getElementById('grind-icon');
  const methodLabels = [...document.querySelectorAll('.method-option')];

  const methods = {
    prensa: {
      dose: 15,
      name: 'Molienda gruesa',
      description: 'Para prensa francesa, busca una textura similar a la sal gruesa.',
      icon: '≋'
    },
    filtro: {
      dose: 15,
      name: 'Molienda media',
      description: 'Para filtro, busca una textura parecida a la sal de mesa.',
      icon: '〰'
    },
    espresso: {
      dose: 18,
      name: 'Molienda fina',
      description: 'Para espresso, usa una textura fina, similar al azúcar pulverizada.',
      icon: '•'
    }
  };

  const numberFormat = new Intl.NumberFormat('es-PE');

  function safeValue(input, min, max) {
    const parsed = Number.parseInt(input.value, 10);
    const value = Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : min;
    input.value = value;
    return value;
  }

  function selectedMethod() {
    return methodInputs.find(input => input.checked)?.value || 'filtro';
  }

  function updateCalculator() {
    const people = safeValue(peopleInput, 1, 20);
    const cups = safeValue(cupsInput, 1, 12);
    const methodKey = selectedMethod();
    const method = methods[methodKey];
    const dailyGrams = people * cups * method.dose;
    const monthlyGrams = dailyGrams * 30;
    const bags = Math.ceil(monthlyGrams / 250);
    const purchasedGrams = bags * 250;
    const remainder = purchasedGrams - monthlyGrams;
    const bagFill = Math.max(8, Math.min(100, (monthlyGrams / purchasedGrams) * 100));

    bagsOutput.textContent = numberFormat.format(bags);
    monthlyOutput.textContent = `${numberFormat.format(monthlyGrams)} g`;
    dailyOutput.textContent = `${numberFormat.format(dailyGrams)} g`;
    grindName.textContent = method.name;
    grindDescription.textContent = method.description;
    grindIcon.textContent = method.icon;
    progressFill.style.width = `${bagFill}%`;
    progressFill.setAttribute('aria-label', `${Math.round(bagFill)} por ciento de las bolsas recomendadas`);

    const resultIntro = document.querySelector('.result-intro');
    resultIntro.textContent = remainder === 0
      ? 'Tu consumo coincide con las bolsas completas'
      : `Para cubrir tu consumo y tener un pequeño margen`;

    methodLabels.forEach(label => {
      const input = label.querySelector('input');
      label.classList.toggle('selected', input.checked);
    });
  }

  [peopleInput, cupsInput].forEach(input => input.addEventListener('input', updateCalculator));
  methodInputs.forEach(input => input.addEventListener('change', updateCalculator));

  document.querySelectorAll('.stepper').forEach(button => {
    button.addEventListener('click', () => {
      const input = button.dataset.step === 'people' ? peopleInput : cupsInput;
      const change = Number(button.dataset.change);
      const min = Number(input.min);
      const max = Number(input.max);
      const current = Number.parseInt(input.value, 10) || min;
      input.value = Math.min(max, Math.max(min, current + change));
      updateCalculator();
    });
  });

  // Menú móvil accesible.
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
    mainNav.classList.toggle('open', !isOpen);
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    mainNav.classList.remove('open');
  }));

  // Canvas decorativo: granos de café dibujados con formas vectoriales suaves.
  const canvas = document.getElementById('bean-canvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let beans = [];
  let animationFrame = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.max(10, Math.round(width / 55));
    beans = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 3 + Math.random() * 5,
      rotation: Math.random() * Math.PI,
      drift: .08 + Math.random() * .16,
      phase: index * .9,
      alpha: .08 + Math.random() * .16
    }));
    drawBeans(0);
  }

  function drawBeans(time) {
    ctx.clearRect(0, 0, width, height);
    beans.forEach(bean => {
      const bob = reducedMotion ? 0 : Math.sin(time * .00045 + bean.phase) * 5;
      const x = bean.x + (reducedMotion ? 0 : Math.sin(time * .00018 + bean.phase) * 6);
      const y = bean.y + bob;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(bean.rotation + (reducedMotion ? 0 : Math.sin(time * .00025 + bean.phase) * .08));
      ctx.globalAlpha = bean.alpha;
      ctx.fillStyle = '#e2c79a';
      ctx.beginPath();
      ctx.ellipse(0, 0, bean.size * .65, bean.size * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6f5941';
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.moveTo(0, -bean.size * .85);
      ctx.quadraticCurveTo(-bean.size * .45, 0, 0, bean.size * .85);
      ctx.stroke();
      ctx.restore();
      if (!reducedMotion) bean.y -= bean.drift * .04;
      if (bean.y < -18) bean.y = height + 18;
    });
    if (!reducedMotion) animationFrame = requestAnimationFrame(drawBeans);
  }

  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    if (!reducedMotion) animationFrame = requestAnimationFrame(drawBeans);
  });
  resizeObserver.observe(canvas);
  updateCalculator();
})();
