document.addEventListener('DOMContentLoaded', () => {
    // Referências aos elementos do DOM
    const inputs = {
        taxaAplicativo: document.getElementById('taxaAplicativo'),
        kmMes: document.getElementById('kmMes'),
        valorVeiculo: document.getElementById('valorVeiculo'),
        depreciacao: document.getElementById('depreciacao'),
        financiamento: document.getElementById('financiamento'),
        lucroEsperado: document.getElementById('lucroEsperado'),
        licenciamentoAnual: document.getElementById('licenciamentoAnual'),
        seguroAnual: document.getElementById('seguroAnual'),
        custoPneus: document.getElementById('custoPneus'),
        vidaUtilPneus: document.getElementById('vidaUtilPneus'),
        custoOleo: document.getElementById('custoOleo'),
        frequenciaOleo: document.getElementById('frequenciaOleo'),
        manutencaoAnual: document.getElementById('manutencaoAnual'),
        valorCombustivel: document.getElementById('valorCombustivel'),
        consumoCombustivel: document.getElementById('consumoCombustivel'),
        custoTotalKm: document.getElementById('custoTotalKm'),
    };

    const btnSalvar = document.getElementById('btnSalvar');

    // Estado inicial do sistema (valores padrão)
    let automovelDefault = {
        km_mes: 5000,
        valor: 50000,
        depreciacao: 12, // %
        financiamento: 0,
        lucro: 4000,
        licenciamento: 1300,
        seguro: 2000,
        pneus_custo: 2500, // Custo do conjunto de pneus
        pneus_vida: 50000, // Km
        oleo_custo: 400,
        oleo_frequencia: 10000, // Km
        outros: 3000, // Manutenção anual
        consumo_combustivel: 11, // Km/L
    };

    let combustivelDefault = {
        valor: 5.80, // R$
    };

    let taxaAplicativoDefault = 10; // %

    // Variáveis que vão armazenar os dados ATUAIS do formulário
    let automovel = { ...automovelDefault };
    let combustivel = { ...combustivelDefault };
    let taxaAplicativo = taxaAplicativoDefault;

    // --- Funções de Cálculo ---
    function calcularCustoVeiculo() {
        const depreciacaoAnual = (automovel.valor * automovel.depreciacao) / 100;
        const depreciacaoPorKm = automovel.km_mes ? depreciacaoAnual / (automovel.km_mes * 12) : 0;
        const parcelaPorKm = automovel.km_mes ? automovel.financiamento / automovel.km_mes : 0;
        return depreciacaoPorKm + parcelaPorKm;
    }

    function calcularCustoTerceiros() {
        if (!automovel.km_mes) return 0;
        const totalAnual = (automovel.licenciamento || 0) + (automovel.seguro || 0);
        const kmAnual = automovel.km_mes * 12;
        return kmAnual ? totalAnual / kmAnual : 0;
    }

    function calcularCustoPneus() {
        if (!automovel.pneus_vida) return 0;
        return (automovel.pneus_custo || 0) / automovel.pneus_vida;
    }

    function calcularCustoOleo() {
        if (!automovel.oleo_frequencia) return 0;
        return (automovel.oleo_custo || 0) / automovel.oleo_frequencia;
    }

    function calcularCustoOutros() {
        if (!automovel.km_mes) return 0;
        const kmAnual = automovel.km_mes * 12;
        return kmAnual ? (automovel.outros || 0) / kmAnual : 0;
    }

    function calcularCustoLucro() {
        if (!automovel.km_mes) return 0;
        return (automovel.lucro || 0) / automovel.km_mes;
    }

    function calcularCustoCombustivel() {
        if (!automovel.consumo_combustivel || !combustivel.valor) return 0;
        return combustivel.valor / automovel.consumo_combustivel;
    }

    function calcularCustoTotal() {
        const custoBase =
            calcularCustoVeiculo() +
            calcularCustoTerceiros() +
            calcularCustoPneus() +
            calcularCustoOleo() +
            calcularCustoOutros() +
            calcularCustoLucro() +
            calcularCustoCombustivel();

        return custoBase * (1 + (taxaAplicativo / 100));
    }

    // --- Funções de Sincronização e Eventos ---

    // Atualiza os campos do HTML com os valores do estado atual
    function renderizarCampos() {
        inputs.taxaAplicativo.value = taxaAplicativo;
        inputs.kmMes.value = automovel.km_mes;
        inputs.valorVeiculo.value = automovel.valor;
        inputs.depreciacao.value = automovel.depreciacao;
        inputs.financiamento.value = automovel.financiamento;
        inputs.lucroEsperado.value = automovel.lucro;
        inputs.licenciamentoAnual.value = automovel.licenciamento;
        inputs.seguroAnual.value = automovel.seguro;
        inputs.custoPneus.value = automovel.pneus_custo;
        inputs.vidaUtilPneus.value = automovel.pneus_vida;
        inputs.custoOleo.value = automovel.oleo_custo;
        inputs.frequenciaOleo.value = automovel.oleo_frequencia;
        inputs.manutencaoAnual.value = automovel.outros;
        inputs.valorCombustivel.value = combustivel.valor;
        inputs.consumoCombustivel.value = automovel.consumo_combustivel;

        atualizarCustoTotalDisplay();
    }

    // Atualiza o display do custo total e também o breakdown de custos e estatísticas estimadas
    function atualizarCustoTotalDisplay() {
        const cFuel = calcularCustoCombustivel();
        const cVeiculo = calcularCustoVeiculo();
        const cLucro = calcularCustoLucro();
        const cManutencao = calcularCustoPneus() + calcularCustoOleo() + calcularCustoOutros();
        const cTaxas = calcularCustoTerceiros();
        
        const custoBase = cFuel + cVeiculo + cLucro + cManutencao + cTaxas;
        const factor = 1 + (taxaAplicativo / 100);
        const total = custoBase * factor;
        
        // Exibe o Custo Total por Km
        inputs.custoTotalKm.value = `R$ ${total.toFixed(2).replace('.', ',')}`;

        // Valores finais ponderados pela taxa do aplicativo
        const fuelFinal = cFuel * factor;
        const veiculoFinal = cVeiculo * factor;
        const lucroFinal = cLucro * factor;
        const manutencaoFinal = cManutencao * factor;
        const taxasFinal = cTaxas * factor;

        // Porcentagens de cada categoria de custo
        const pctFuel = total > 0 ? (fuelFinal / total) * 100 : 0;
        const pctVeiculo = total > 0 ? (veiculoFinal / total) * 100 : 0;
        const pctLucro = total > 0 ? (lucroFinal / total) * 100 : 0;
        const pctManutencao = total > 0 ? (manutencaoFinal / total) * 100 : 0;
        const pctTaxas = total > 0 ? (taxasFinal / total) * 100 : 0;

        // Atualização gráfica do breakdown (porcentagens e valores em R$)
        const elFuelVal = document.getElementById('breakdown-combustivel-val');
        const elFuelBar = document.getElementById('breakdown-combustivel-bar');
        if (elFuelVal && elFuelBar) {
            elFuelVal.textContent = `R$ ${fuelFinal.toFixed(2).replace('.', ',')} (${pctFuel.toFixed(1)}%)`;
            elFuelBar.style.width = `${pctFuel}%`;
        }

        const elVeiculoVal = document.getElementById('breakdown-veiculo-val');
        const elVeiculoBar = document.getElementById('breakdown-veiculo-bar');
        if (elVeiculoVal && elVeiculoBar) {
            elVeiculoVal.textContent = `R$ ${veiculoFinal.toFixed(2).replace('.', ',')} (${pctVeiculo.toFixed(1)}%)`;
            elVeiculoBar.style.width = `${pctVeiculo}%`;
        }

        const elLucroVal = document.getElementById('breakdown-lucro-val');
        const elLucroBar = document.getElementById('breakdown-lucro-bar');
        if (elLucroVal && elLucroBar) {
            elLucroVal.textContent = `R$ ${lucroFinal.toFixed(2).replace('.', ',')} (${pctLucro.toFixed(1)}%)`;
            elLucroBar.style.width = `${pctLucro}%`;
        }

        const elManutencaoVal = document.getElementById('breakdown-manutencao-val');
        const elManutencaoBar = document.getElementById('breakdown-manutencao-bar');
        if (elManutencaoVal && elManutencaoBar) {
            elManutencaoVal.textContent = `R$ ${manutencaoFinal.toFixed(2).replace('.', ',')} (${pctManutencao.toFixed(1)}%)`;
            elManutencaoBar.style.width = `${pctManutencao}%`;
        }

        const elTaxasVal = document.getElementById('breakdown-taxas-val');
        const elTaxasBar = document.getElementById('breakdown-taxas-bar');
        if (elTaxasVal && elTaxasBar) {
            elTaxasVal.textContent = `R$ ${taxasFinal.toFixed(2).replace('.', ',')} (${pctTaxas.toFixed(1)}%)`;
            elTaxasBar.style.width = `${pctTaxas}%`;
        }

        // Estatísticas estimadas
        const elCustoOperacional = document.getElementById('stat-custo-operacional');
        if (elCustoOperacional) {
            // Custo operacional exclui o lucro/salário desejado
            const custoOperacionalKm = (cFuel + cVeiculo + cManutencao + cTaxas) * factor;
            const custoOperacionalMensal = custoOperacionalKm * automovel.km_mes;
            elCustoOperacional.textContent = `R$ ${custoOperacionalMensal.toFixed(2).replace('.', ',')}`;
        }

        const elFaturamentoMinimo = document.getElementById('stat-faturamento-minimo');
        if (elFaturamentoMinimo) {
            // Faturamento mínimo inclui o lucro/salário desejado
            const faturamentoMinimoMensal = total * automovel.km_mes;
            elFaturamentoMinimo.textContent = `R$ ${faturamentoMinimoMensal.toFixed(2).replace('.', ',')}`;
        }
    }

    // Carrega dados do localStorage ou usa defaults
    function carregarDados() {
        const savedAutomovel = localStorage.getItem('automovelData');
        const savedCombustivel = localStorage.getItem('combustivelData');
        const savedTaxa = localStorage.getItem('taxaAplicativo');

        automovel = savedAutomovel ? JSON.parse(savedAutomovel) : { ...automovelDefault };
        combustivel = savedCombustivel ? JSON.parse(savedCombustivel) : { ...combustivelDefault };
        taxaAplicativo = savedTaxa ? parseFloat(savedTaxa) : taxaAplicativoDefault;

        // Garante compatibilidade/migração no caso de chave pneus_vida desatualizada
        if (automovel.vida_util_pneus && !automovel.pneus_vida) {
            automovel.pneus_vida = automovel.vida_util_pneus;
        }

        renderizarCampos();
    }

    // Salva dados no localStorage com feedback visual dinâmico
    function salvarDados() {
        taxaAplicativo = parseFloat(inputs.taxaAplicativo.value) || 0;
        combustivel.valor = parseFloat(inputs.valorCombustivel.value) || 0;
        automovel.consumo_combustivel = parseFloat(inputs.consumoCombustivel.value) || 0;
        automovel.km_mes = parseFloat(inputs.kmMes.value) || 0;
        automovel.valor = parseFloat(inputs.valorVeiculo.value) || 0;
        automovel.depreciacao = parseFloat(inputs.depreciacao.value) || 0;
        automovel.financiamento = parseFloat(inputs.financiamento.value) || 0;
        automovel.lucro = parseFloat(inputs.lucroEsperado.value) || 0;
        automovel.licenciamento = parseFloat(inputs.licenciamentoAnual.value) || 0;
        automovel.seguro = parseFloat(inputs.seguroAnual.value) || 0;
        automovel.pneus_custo = parseFloat(inputs.custoPneus.value) || 0;
        automovel.pneus_vida = parseFloat(inputs.vidaUtilPneus.value) || 0;
        automovel.oleo_custo = parseFloat(inputs.custoOleo.value) || 0;
        automovel.oleo_frequencia = parseFloat(inputs.frequenciaOleo.value) || 0;
        automovel.outros = parseFloat(inputs.manutencaoAnual.value) || 0;

        localStorage.setItem('automovelData', JSON.stringify(automovel));
        localStorage.setItem('combustivelData', JSON.stringify(combustivel));
        localStorage.setItem('taxaAplicativo', taxaAplicativo.toString());
        
        atualizarCustoTotalDisplay();

        // Feedback suave de salvamento no próprio botão
        if (btnSalvar) {
            const originalHTML = btnSalvar.innerHTML;
            btnSalvar.disabled = true;
            btnSalvar.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i> Salvo com Sucesso!`;
            
            // Adiciona classe de animação ou estilização rápida se necessário
            btnSalvar.classList.remove('btn-primary');
            btnSalvar.style.backgroundColor = '#059669';
            btnSalvar.style.borderColor = '#059669';
            btnSalvar.style.color = '#ffffff';

            setTimeout(() => {
                btnSalvar.disabled = false;
                btnSalvar.innerHTML = originalHTML;
                btnSalvar.style.backgroundColor = '';
                btnSalvar.style.borderColor = '';
                btnSalvar.style.color = '';
                btnSalvar.classList.add('btn-primary');
            }, 2000);
        }
    }

    // --- Event Listeners ---
    Object.keys(inputs).forEach(key => {
        if (inputs[key] !== inputs.custoTotalKm) {
            inputs[key].addEventListener('input', (event) => {
                let value = event.target.value;

                if (event.target.type === 'number') {
                    value = parseFloat(value);
                    if (isNaN(value)) {
                        value = 0;
                    }
                }

                switch (event.target.id) {
                    case 'taxaAplicativo':
                        taxaAplicativo = value;
                        break;
                    case 'valorCombustivel':
                        combustivel.valor = value;
                        break;
                    case 'consumoCombustivel':
                        automovel.consumo_combustivel = value;
                        break;
                    case 'lucroEsperado':
                        automovel.lucro = value;
                        break;
                    case 'licenciamentoAnual':
                        automovel.licenciamento = value;
                        break;
                    case 'seguroAnual':
                        automovel.seguro = value;
                        break;
                    case 'manutencaoAnual':
                        automovel.outros = value;
                        break;
                    case 'vidaUtilPneus':
                        automovel.pneus_vida = value;
                        break;
                    default:
                        // Converte CamelCase do ID para snake_case da propriedade do estado
                        const propName = event.target.id.replace(/([A-Z])/g, '_$1').toLowerCase();
                        if (automovel.hasOwnProperty(propName)) {
                            automovel[propName] = value;
                        }
                        break;
                }
                atualizarCustoTotalDisplay();
            });
        }
    });

    btnSalvar.addEventListener('click', salvarDados);

    // Carrega e renderiza
    carregarDados();
});