
document.addEventListener('DOMContentLoaded', () => {
  // 1. FILTRO DE PRODUTOS (Só roda se estiver na página que tem a barra de busca)
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const btnProducts = document.getElementById('btnProducts');
  const cards = document.querySelectorAll('.category-card');

  if (searchInput && cards.length > 0) {
    function filtrarProdutos() {
      const termoBusca = searchInput.value.toLowerCase().trim();
      cards.forEach(card => {
        const paragrafo = card.querySelector('p');
        if (paragrafo) {
          const nomeProduto = paragrafo.textContent.toLowerCase();
          card.style.display = nomeProduto.includes(termoBusca) ? 'block' : 'none';
        }
      });
    }

    searchInput.addEventListener('input', filtrarProdutos);
    if (searchBtn) searchBtn.addEventListener('click', filtrarProdutos);
  }

  cards.forEach(card => {
    card.addEventListener('click', () => {
      const nome = card.querySelector('p')?.textContent || '';
      alert(`Você selecionou a categoria: ${nome}`);
    });
  });

  if (btnProducts) {
    btnProducts.addEventListener('click', () => {
      alert('Redirecionando para a seção de todos os produtos!');
    });
  }

  // 2. EXIBIR FOTO DO USUÁRIO LOGADO (Lê o localStorage)
  const containerUsuario = document.getElementById('container-usuario');
  const usuarioValido = localStorage.getItem('usuarioLogado');

  if (usuarioValido && containerUsuario) {
    const usuario = JSON.parse(usuarioValido);
    containerUsuario.innerHTML = `
      <div class="perfil-header" style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <img id="foto-perfil-logout" src="${usuario.foto}" alt="Foto de ${usuario.nome}" style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid #ef3e36; object-fit: cover;">
      </div>
    `;

    const fotoPerfil = document.getElementById('foto-perfil-logout');
    if (fotoPerfil && typeof toggleMenuUsuario === 'function') {
      fotoPerfil.addEventListener('click', toggleMenuUsuario);
    }
  }

  // 3. BOTÃO OTTO ACESSÓRIOS (Sem duplicação e protegido contra null)
  const botaoOtto = document.getElementById('btn-otto');
  if (botaoOtto) {
    botaoOtto.addEventListener('click', () => {
      console.log('Botão personalizado clicado com sucesso!');
      alert('Você clicou no botão da Otto Acessórios!');
    });
  }
});
