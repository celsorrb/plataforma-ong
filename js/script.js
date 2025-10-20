document.addEventListener('DOMContentLoaded', () => {
    const cpfInput = document.getElementById('cpf');
    const telefoneInput = document.getElementById('telefone');
    const cepInput = document.getElementById('cep');
    const enderecoInput = document.getElementById('endereco');
    const cidadeInput = document.getElementById('cidade');
    const estadoSelect = document.getElementById('estado');

    // Função genérica para aplicar máscara
    const applyMask = (input, mask) => {
        if (!input) return; // Garante que o elemento existe
        input.addEventListener('input', (event) => {
            let value = event.target.value.replace(/\D/g, ''); // Remove tudo que não é dígito
            let maskedValue = '';
            let k = 0;

            for (let i = 0; i < mask.length; i++) {
                if (k >= value.length) break;

                if (mask[i] === '#') {
                    maskedValue += value[k++];
                } else {
                    maskedValue += mask[i];
                }
            }
            event.target.value = maskedValue;
        });
    };

    // 1. Máscara para CPF (###.###.###-##)
    applyMask(cpfInput, '###.###.###-##');

    // 2. Máscara para CEP (#####-###)
    applyMask(cepInput, '#####-###');

    // 3. Máscara para Telefone ((##) #####-#### ou (##) ####-####)
    if (telefoneInput) {
        telefoneInput.addEventListener('input', (event) => {
            let value = event.target.value.replace(/\D/g, ''); // Limpa
            let maskedValue = '';

            if (value.length > 11) {
                value = value.substring(0, 11); // Limita a 11 dígitos
            }

            if (value.length > 0) {
                maskedValue += '(' + value.substring(0, 2);
            }
            if (value.length > 2) {
                maskedValue += ') ';
            }
            if (value.length > 7 && value.length <= 11) { // Telefone com 5 dígitos no meio (celular)
                maskedValue += value.substring(2, 7) + '-' + value.substring(7, 11);
            } else if (value.length > 6) { // Telefone com 4 dígitos no meio (fixo)
                 maskedValue += value.substring(2, 6) + '-' + value.substring(6, 10);
            } else if (value.length > 2) {
                maskedValue += value.substring(2, value.length);
            }

            event.target.value = maskedValue;
        });
    }

    /* ========================================= */
    /* NOVO: FUNÇÃO DE BUSCA DE ENDEREÇO POR CEP (ViaCEP) */
    /* ========================================= */
    const buscaCEP = async () => {
        if (!cepInput || !enderecoInput || !cidadeInput || !estadoSelect) return;

        let cep = cepInput.value.replace(/\D/g, ''); // Limpa o CEP para apenas dígitos

        // Verifica se o CEP tem o tamanho correto (8 dígitos)
        if (cep.length !== 8) {
            return;
        }

        // Desativa os campos enquanto busca
        enderecoInput.value = 'Buscando...';
        enderecoInput.disabled = true;
        cidadeInput.disabled = true;
        estadoSelect.disabled = true;

        try {
            const url = `https://viacep.com.br/ws/${cep}/json/`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.erro) {
                alert('CEP não encontrado ou inválido.');
                enderecoInput.value = '';
                cidadeInput.value = '';
                estadoSelect.value = '';
            } else {
                // Preenche os campos
                enderecoInput.value = data.logradouro + (data.bairro ? (', ' + data.bairro) : '');
                cidadeInput.value = data.localidade;
                estadoSelect.value = data.uf; // O valor da option deve ser a sigla (ex: 'SP')
            }

        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            alert('Falha na comunicação com o serviço de CEP.');
        } finally {
            // Reativa os campos após a busca
            enderecoInput.disabled = false;
            cidadeInput.disabled = false;
            estadoSelect.disabled = false;
        }
    };

    // Adiciona o evento de 'blur' (quando o campo perde o foco) no input de CEP
    if (cepInput) {
        cepInput.addEventListener('blur', buscaCEP);
    }
    /* ========================================= */

    // Exemplo de validação/interatividade adicional (mantida do seu código)
    const cadastroForm = document.getElementById('cadastroForm');
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', (e) => {
            // Verifica se pelo menos uma opção de interesse foi marcada
            const voluntario = document.getElementById('voluntario').checked;
            const doador = document.getElementById('doador').checked;

            if (!voluntario && !doador) {
                e.preventDefault();
                alert('Por favor, selecione pelo menos uma forma de contribuição (Voluntário ou Doador).');
                document.getElementById('alerta-ajuda').style.border = '2px solid red';
            } else {
                 document.getElementById('alerta-ajuda').style.border = 'none';
                // Aqui você enviaria os dados via Fetch ou o formulário segue o action="..."
                // Removendo o preventDefault e alert para simular envio real:
                // e.preventDefault();
                // alert('Cadastro enviado com sucesso! Obrigado por sua contribuição.');
                // Se você deseja que o formulário envie, mantenha o código assim.
            }
        });
    }
});