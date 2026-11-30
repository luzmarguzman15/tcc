import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    initializeAuth,
    browserLocalPersistence,
    browserPopupRedirectResolver,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAnIat_EkOXzM8R-RLtZWILO_BgUmID75c",
    authDomain: "otto-d2cc5.firebaseapp.com",
    projectId: "otto-d2cc5",
    storageBucket: "otto-d2cc5.firebasestorage.app",
    messagingSenderId: "305410410065",
    appId: "1:305410410065:web:6ca0d991772f33a819da70",
    measurementId: "G-14HLSG3NGZ"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
    persistence: [browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver
});

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const formCadastro = document.getElementById('form-cadastro');
const btnGoogle = document.getElementById('btn-google');

function mensagemDeErro(codigo) {
    const mensagens = {
        'auth/unauthorized-domain': "Domínio não autorizado no Firebase. Adicione 'localhost' e '127.0.0.1' em Authentication > Settings > Authorized domains.",
        'auth/popup-blocked': "O navegador bloqueou o pop-up. Permita pop-ups para este site e tente novamente.",
        'auth/popup-closed-by-user': "A janela do Google foi fechada antes de concluir o login.",
        'auth/cancelled-popup-request': "Já existe uma janela de login aberta. Feche-a e tente de novo.",
        'auth/network-request-failed': "Falha de rede. Verifique a internet ou desative extensões que bloqueiam conexões.",
        'auth/operation-not-allowed': "Este método de login não está ativado no Firebase (Authentication > Sign-in method).",
        'auth/operation-not-supported-in-this-environment': "Abra o site por http://localhost ou https (não use file://).",
        'auth/email-already-in-use': "Este e-mail já tem cadastro, mas a senha está incorreta.",
        'auth/weak-password': "A senha deve ter pelo menos 6 caracteres.",
        'auth/invalid-email': "E-mail inválido.",
        'auth/too-many-requests': "Muitas tentativas. Aguarde um pouco e tente novamente."
    };
    return mensagens[codigo] || ("Erro inesperado: " + codigo);
}

function finalizarAutenticacao(user) {
    const dadosUsuario = {
        nome: user.displayName || 'Usuário',
        email: user.email,
        foto: user.photoURL || 'imagens/avatar-padrao.png'
    };

    localStorage.setItem('usuarioLogado', JSON.stringify(dadosUsuario));
    window.location.href = 'st.html';
}

// Conclui o login caso ele tenha caído no modo "redirect" (alternativa do Chrome)
getRedirectResult(auth)
    .then((resultado) => {
        if (resultado && resultado.user) {
            finalizarAutenticacao(resultado.user);
        }
    })
    .catch((erro) => {
        console.error("Erro no retorno do login com Google:", erro.code, erro.message);
        alert(mensagemDeErro(erro.code) + "\n\n[" + erro.code + "]");
    });

// Login com Google
if (btnGoogle) {
    // Garante que o botão nunca envie o formulário (o que recarrega a página e fecha o pop-up)
    btnGoogle.setAttribute('type', 'button');

    let loginEmAndamento = false;

    btnGoogle.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (loginEmAndamento) return;
        loginEmAndamento = true;

        try {
            const resultado = await signInWithPopup(auth, googleProvider);
            finalizarAutenticacao(resultado.user);
        } catch (erro) {
            console.error("Erro no login com Google:", erro.code, erro.message);

            if (
                erro.code === 'auth/popup-blocked' ||
                erro.code === 'auth/operation-not-supported-in-this-environment'
            ) {
                try {
                    await signInWithRedirect(auth, googleProvider);
                    return;
                } catch (erroRedirect) {
                    console.error("Erro no redirect:", erroRedirect.code, erroRedirect.message);
                    alert("Erro: " + erroRedirect.code);
                }
            } else if (erro.code !== 'auth/cancelled-popup-request') {
                alert(mensagemDeErro(erro.code) + "\n\n[" + erro.code + "]");
            }
        } finally {
            loginEmAndamento = false;
        }
    });
}

// Login / cadastro com e-mail e senha
if (formCadastro) {
    formCadastro.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;

        try {
            const resultadoLogin = await signInWithEmailAndPassword(auth, email, senha);
            finalizarAutenticacao(resultadoLogin.user);
        } catch (erroLogin) {
            const contaNaoExiste = [
                'auth/user-not-found',
                'auth/invalid-credential'
            ].includes(erroLogin.code);

            if (!contaNaoExiste) {
                console.error("Erro na autenticação:", erroLogin.code, erroLogin.message);
                alert(mensagemDeErro(erroLogin.code));
                return;
            }

            try {
                const resultadoCadastro = await createUserWithEmailAndPassword(auth, email, senha);
                finalizarAutenticacao(resultadoCadastro.user);
            } catch (erroCadastro) {
                console.error("Erro no cadastro:", erroCadastro.code, erroCadastro.message);
                alert(mensagemDeErro(erroCadastro.code));
            }
        }
    });
}

// Sair da conta
async function toggleMenuUsuario() {
    if (confirm("Deseja sair da sua conta?")) {
        try {
            await signOut(auth);
        } catch (erro) {
            console.error("Erro ao sair:", erro);
        }
        localStorage.removeItem('usuarioLogado');
        window.location.reload();
    }
}

window.toggleMenuUsuario = toggleMenuUsuario;