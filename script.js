// ========== 国际化 (i18n) ==========
const i18n = {
  zh: {
    title: 'Kevin LIU · 数字孪生人',
    subtitle: '数字孪生人 · 港理工数据科学大二',
    welcome: '你好！我是 Kevin LIU 的数字孪生人。你可以问我关于我的项目经历、技能、学习背景，或者任何你想了解的事情。',
    placeholder: '问我任何问题…',
    thinking: '正在思考…',
    portfolio: '作品集',
    portfolioLabel: '查看 GitHub 作品集',
    sendAria: '发送消息',
    inputAria: '消息输入框',
    userLabel: '你',
    botLabel: '博',
    error: '⚠ 出错了：',
  },
  en: {
    title: 'Kevin LIU · Digital Twin',
    subtitle: 'Digital Twin · PolyU Data Science Sophomore',
    welcome: 'Hi! I\'m the digital twin of Kevin LIU. Ask me about my projects, skills, academic background, or anything you\'d like to know.',
    placeholder: 'Ask me anything…',
    thinking: 'Thinking…',
    portfolio: 'Portfolio',
    portfolioLabel: 'View GitHub Portfolio',
    sendAria: 'Send message',
    inputAria: 'Message input',
    userLabel: 'You',
    botLabel: 'YB',
    error: '⚠ Error: ',
  }
};

let currentLang = 'zh';

function getText(key) {
  return i18n[currentLang][key] || key;
}

function applyLanguage(lang) {
  currentLang = lang;

  // Update html lang attribute
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

  // Update toggle buttons
  document.querySelectorAll('.lang-option').forEach(el => {
    el.classList.toggle('active', el.dataset.lang === lang);
  });

  // Update all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    el.textContent = getText(key);
  });

  // Update placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    el.placeholder = getText(key);
  });

  // Update title
  document.title = getText('title');
}

// Language toggle
document.getElementById('lang-toggle').addEventListener('click', () => {
  const nextLang = currentLang === 'zh' ? 'en' : 'zh';
  applyLanguage(nextLang);
});

// ========== Chat Logic ==========
const chatMessages = document.getElementById('chat-messages');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const typingIndicator = document.getElementById('typing-indicator');

async function sendMessage(userMessage) {
  if (!userMessage.trim()) return;

  appendMessage('user', userMessage);
  setLoading(true);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage, lang: currentLang })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }

    appendMessage('assistant', data.reply);
  } catch (error) {
    appendMessage('assistant', `${getText('error')}${error.message}`);
    console.error('Chat API Error:', error);
  } finally {
    setLoading(false);
  }
}

function appendMessage(role, content) {
  const messageEl = document.createElement('div');
  messageEl.className = `message message-${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'user' ? getText('userLabel') : getText('botLabel');

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.innerHTML = `<p>${escapeHtml(content)}</p>`;

  messageEl.appendChild(avatar);
  messageEl.appendChild(bubble);
  chatMessages.appendChild(messageEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function setLoading(loading) {
  sendBtn.disabled = loading;
  messageInput.disabled = loading;
  typingIndicator.hidden = !loading;
  if (loading) {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

function handleSend() {
  const text = messageInput.value.trim();
  if (!text) return;
  messageInput.value = '';
  messageInput.style.height = 'auto';
  sendMessage(text);
}

sendBtn.addEventListener('click', handleSend);

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
});

// ========== Particles ==========
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((canvas.width * canvas.height) / 12000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.1
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });
})();
