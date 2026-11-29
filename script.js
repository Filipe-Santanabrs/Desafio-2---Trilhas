const formulario = document.querySelector('#formulario');
const campos = {
  nascimento: document.querySelector('#nascimento'),
  cpf: document.querySelector('#cpf'),
  email: document.querySelector('#email'),
  telefone: document.querySelector('#telefone')
};

function cpfValido(valor) {
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(valor)) return false;
  const numeros = valor.replace(/\D/g, '');
  if (/^(\d)\1{10}$/.test(numeros)) return false;
  for (let tamanho = 9; tamanho <= 10; tamanho++) {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(numeros[i]) * (tamanho + 1 - i);
    const digito = (soma * 10 % 11) % 10;
    if (digito !== Number(numeros[tamanho])) return false;
  }
  return true;
}

function dataValida(valor) {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
  if (!partes) return false;
  const dia = Number(partes[1]), mes = Number(partes[2]), ano = Number(partes[3]);
  if (ano < 1) return false;
  const data = new Date(0);
  data.setFullYear(ano, mes - 1, dia);
  data.setHours(0, 0, 0, 0);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia && data <= hoje;
}

const regras = {
  nascimento: valor => dataValida(valor) ? '' : 'Informe uma data existente, no formato DD/MM/AAAA, que não seja futura.',
  cpf: valor => cpfValido(valor) ? '' : 'Informe um CPF válido com 11 números.',
  email: valor => /^[^\s@.]+(?:\.[^\s@.]+)*@[a-zA-Z0-9]+(?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9]+(?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/.test(valor) ? '' : 'Insira um e-mail válido.',
  telefone: valor => /^[\d\s()+.-]+$/.test(valor) && /^\d{10,11}$/.test(valor.replace(/\D/g, '')) ? '' : 'Insira um telefone válido com DDD e 10 ou 11 números.'
};

function validar(nome) {
  const campo = campos[nome];
  const erro = regras[nome](campo.value.trim());
  document.querySelector(`#erro-${nome}`).textContent = erro;
  campo.setAttribute('aria-invalid', erro ? 'true' : 'false');
  return !erro;
}

// Limita os dígitos e apresenta as separações conforme o preenchimento.
function formatarCampo(nome, valor) {
  const limite = nome === 'nascimento' ? 8 : 11;
  const numeros = valor.replace(/\D/g, '').slice(0, limite);
  if (nome === 'nascimento') return numeros.replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');
  if (nome === 'cpf') return numeros.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, '$1-$2');
  if (nome === 'telefone') {
    if (numeros.length <= 2) return numeros ? '(' + numeros : '';
    const ddd = numeros.slice(0, 2);
    const restante = numeros.slice(2);
    const divisao = numeros.length > 10 ? 5 : 4;
    return '(' + ddd + ') ' + restante.slice(0, divisao) + (restante.length > divisao ? '-' + restante.slice(divisao) : '');
  }
  return valor;
}

// Mantém o cursor próximo da posição original ao aplicar a máscara.
function atualizarFormato(nome, campo) {
  const posicao = campo.selectionStart;
  const digitosAntes = campo.value.slice(0, posicao).replace(/\D/g, '').length;
  campo.value = formatarCampo(nome, campo.value);

  let cursor = 0;
  let contagem = 0;
  while (cursor < campo.value.length && contagem < digitosAntes) {
    if (/\d/.test(campo.value[cursor])) contagem++;
    cursor++;
  }
  campo.setSelectionRange(cursor, cursor);
}

Object.keys(campos).forEach(nome => {
  const campo = campos[nome];
  campo.addEventListener('blur', () => validar(nome));
  campo.addEventListener('input', () => {
    if (nome !== 'email') atualizarFormato(nome, campo);
    if (campo.getAttribute('aria-invalid') === 'true') validar(nome);
  });
});

formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  const resultados = Object.keys(campos).map(nome => validar(nome));
  const primeiroInvalido = resultados.indexOf(false);
  if (primeiroInvalido !== -1) campos[Object.keys(campos)[primeiroInvalido]].focus();
});
