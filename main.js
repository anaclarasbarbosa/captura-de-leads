import './style.css'

const SUPABASE_URL = 'https://euulwgvqiatrfnniifzh.supabase.co';
const SUPABASE_API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV1dWx3Z3ZxaWF0cmZubmlpZnpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNzcxMDAsImV4cCI6MjA3Nzk1MzEwMH0.4Y6yZWi_oOeRldcHIbm8R6caL-MEQ0ZQMEj2wlbOosA';

const form = document.getElementById('leadForm');
const messageDiv = document.getElementById('message');
const submitBtn = form.querySelector('.submit-btn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');

const dddInput = document.getElementById('ddd');
const telefoneInput = document.getElementById('telefone');

// Permitir apenas números nos inputs
dddInput.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2);
});

telefoneInput.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 9);
});

// Auto-focus para o número após preencher o DDD
dddInput.addEventListener('keyup', (e) => {
  if (e.target.value.length === 2) {
    telefoneInput.focus();
  }
});

function showMessage(text, type) {
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;
  messageDiv.style.display = 'block';

  setTimeout(() => {
    messageDiv.style.display = 'none';
  }, 5000);
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  btnText.style.display = isLoading ? 'none' : 'inline';
  btnLoading.style.display = isLoading ? 'inline' : 'none';
}

async function submitLead(leadData) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/Leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_API_KEY,
        'Authorization': `Bearer ${SUPABASE_API_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(leadData)
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao cadastrar lead';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.hint || errorMessage;
      } catch (e) {
        errorMessage = `Erro: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return { success: true };
  } catch (error) {
    console.error('Erro ao enviar lead:', error);
    throw error;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nome = document.getElementById('nome').value.trim();
  const ddd = document.getElementById('ddd').value.trim();
  const telefone = document.getElementById('telefone').value.trim();

  // Validações
  if (!nome) {
    showMessage('Por favor, preencha o nome completo', 'error');
    return;
  }

  if (!ddd || ddd.length !== 2) {
    showMessage('DDD deve conter exatamente 2 dígitos', 'error');
    dddInput.focus();
    return;
  }

  if (!telefone || (telefone.length < 8 || telefone.length > 9)) {
    showMessage('Telefone deve conter 8 ou 9 dígitos', 'error');
    telefoneInput.focus();
    return;
  }

  // Validação de nome (apenas letras e espaços)
  if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(nome)) {
    showMessage('Nome deve conter apenas letras e espaços', 'error');
    return;
  }

  setLoading(true);

  try {
    await submitLead({ nome, ddd, telefone });
    showMessage('Lead cadastrado com sucesso!', 'success');
    form.reset();
    document.getElementById('nome').focus();
  } catch (error) {
    showMessage(error.message || 'Erro ao cadastrar lead. Tente novamente.', 'error');
  } finally {
    setLoading(false);
  }
});
