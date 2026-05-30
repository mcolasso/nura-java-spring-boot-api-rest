/**
 * Nura REST API Client Core Engine
 */
const API_BASE_URL = 'http://localhost:8080/api';

window.app = {
    // -----------------------------------------------------------------
    // STATE & CART MANAGEMENT
    // -----------------------------------------------------------------
    getClient() {
        const c = localStorage.getItem('cliente');
        return c ? JSON.parse(c) : null;
    },

    setClient(client) {
        if (client) {
            localStorage.setItem('cliente', JSON.stringify(client));
        } else {
            localStorage.removeItem('cliente');
        }
    },

    getAdmin() {
        const a = localStorage.getItem('admin');
        return a ? JSON.parse(a) : null;
    },

    setAdmin(admin) {
        if (admin) {
            localStorage.setItem('admin', JSON.stringify(admin));
        } else {
            localStorage.removeItem('admin');
        }
    },

    getCart() {
        const cart = localStorage.getItem('carrinho');
        return cart ? JSON.parse(cart) : [];
    },

    saveCart(cart) {
        localStorage.setItem('carrinho', JSON.stringify(cart));
        this.updateCartBadge();
    },

    adicionarAoCarrinho(id, nome, preco, img, btnElement) {
        if (btnElement) {
            btnElement.disabled = true;
            btnElement.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Adicionando...';
        }

        let cart = this.getCart();
        let existing = cart.find(item => item.id == id);
        if (existing) {
            existing.qtd++;
        } else {
            cart.push({ id, nome, preco, img, qtd: 1 });
        }
        this.saveCart(cart);

        setTimeout(() => {
            if (btnElement) {
                btnElement.disabled = false;
                btnElement.innerHTML = `<i class="ph-bold ${btnElement.classList.contains('btn-primary') ? 'ph-shopping-cart' : 'ph-warning-circle'}"></i> ${existing ? 'Adicionar' : 'Adicionado!'}`;
                setTimeout(() => {
                    btnElement.innerHTML = `<i class="ph-bold ${btnElement.classList.contains('btn-primary') ? 'ph-shopping-cart' : 'ph-warning-circle'}"></i> ${btnElement.classList.contains('btn-primary') ? 'Adicionar' : 'Adicionar mesmo assim'}`;
                }, 1000);
            }
            if (window.NuraNotify) {
                window.NuraNotify.toast('Produto adicionado ao carrinho!', 'success');
            }
        }, 500);
    },

    updateCartBadge() {
        const badges = document.querySelectorAll('.cart-badge');
        const cart = this.getCart();
        const totalQtd = cart.reduce((acc, item) => acc + item.qtd, 0);

        badges.forEach(badge => {
            if (totalQtd > 0) {
                badge.textContent = totalQtd;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        });
    },

    // -----------------------------------------------------------------
    // UTILITIES
    // -----------------------------------------------------------------
    async apiFetch(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.message || `Erro na requisição: ${response.status}`);
            }
            if (response.status === 204) return null;
            return await response.json();
        } catch (error) {
            console.error(`API Fetch Error [${endpoint}]:`, error);
            throw error;
        }
    },

    checkConflict(product, alergiasCliente = [], restricaoCliente = '') {
        const alergiasProd = product.alergias || [];
        const restricoesProd = product.restricoes || [];

        const conflitoAlergias = alergiasCliente.filter(x => alergiasProd.includes(x));
        const conflitoRestricao = restricaoCliente && restricoesProd.includes(restricaoCliente);

        return conflitoAlergias.length > 0 || conflitoRestricao;
    },

    getConflictsList(product, alergiasCliente = [], restricaoCliente = '') {
        const mapAlergias = {
            'amendoim': 'Amendoim/Castanhas',
            'frutos_mar': 'Frutos do Mar',
            'soja': 'Soja',
            'ovo': 'Ovo'
        };
        const mapRestricoes = {
            'intolerancia_lactose': 'Contém Lactose',
            'celiaco': 'Contém Glúten',
            'vegano': 'Contém Derivados Animais',
            'vegetariano': 'Contém Carne M/T'
        };

        const conflicts = [];
        const alergiasProd = product.alergias || [];
        const restricoesProd = product.restricoes || [];

        alergiasCliente.forEach(al => {
            if (alergiasProd.includes(al)) {
                conflicts.push(mapAlergias[al] || al);
            }
        });

        if (restricaoCliente && restricoesProd.includes(restricaoCliente)) {
            conflicts.push(mapRestricoes[restricaoCliente] || 'Restrição');
        }

        return conflicts;
    },

    // -----------------------------------------------------------------
    // PAGE INITIALIZATIONS
    // -----------------------------------------------------------------
    initHeader() {
        const client = this.getClient();
        const headerActions = document.querySelector('.header-actions');
        
        if (headerActions) {
            // Update user links dynamically
            const userGhostLink = headerActions.querySelector('a[aria-label="Conta"]');
            const cartGhostLink = headerActions.querySelector('.header-cart');

            if (client && userGhostLink) {
                const firstName = client.nome.split(' ')[0];
                userGhostLink.href = 'perfil.html';
                userGhostLink.innerHTML = `
                    <span class="header-user-label">Olá, ${firstName}</span>
                    <i class="ph ph-user header-icon" aria-hidden="true"></i>
                `;
            } else if (userGhostLink) {
                userGhostLink.href = 'cadastro.html';
                userGhostLink.innerHTML = `<i class="ph ph-user header-icon" aria-hidden="true"></i>`;
            }

            // Update cart badges
            if (cartGhostLink) {
                cartGhostLink.href = 'carrinho.html';
                let badge = cartGhostLink.querySelector('.cart-badge');
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'cart-badge';
                    cartGhostLink.appendChild(badge);
                }
            }
            this.updateCartBadge();
        }

        // Update nav links to static pages
        const nav = document.querySelector('.nav-links');
        if (nav) {
            nav.innerHTML = `
                <a href="index.html" class="${window.location.pathname.endsWith('index.html') ? 'nav-link--current' : ''}">Início</a>
                <a href="produtos.html" class="${window.location.pathname.endsWith('produtos.html') ? 'nav-link--current' : ''}">Produtos</a>
                <a href="${client ? 'perfil.html' : 'cadastro.html'}" class="${(window.location.pathname.endsWith('perfil.html') || window.location.pathname.endsWith('cadastro.html')) ? 'nav-link--current' : ''}">Minha Conta</a>
            `;
        }

        // Footer navigation overrides to point to HTML instead of PHP
        const footerGrid = document.querySelector('.footer-grid');
        if (footerGrid) {
            footerGrid.querySelectorAll('a').forEach(a => {
                let href = a.getAttribute('href');
                if (href && href.endsWith('.php')) {
                    a.setAttribute('href', href.replace('.php', '.html'));
                }
            });
        }
    },

    async runPageController() {
        this.initHeader();
        
        const path = window.location.pathname;
        const pageName = path.substring(path.lastIndexOf('/') + 1) || 'index.html';

        if (pageName === 'index.html' || pageName === '') {
            await this.handleIndex();
        } else if (pageName === 'produtos.html') {
            await this.handleProdutos();
        } else if (pageName === 'promocoes.html') {
            await this.handlePromocoes();
        } else if (pageName === 'cadastro.html') {
            this.handleCadastro();
        } else if (pageName === 'perfil.html') {
            await this.handlePerfil();
        } else if (pageName === 'carrinho.html') {
            this.handleCarrinho();
        } else if (pageName === 'checkout.html') {
            this.handleCheckout();
        } else if (pageName === 'processando_pagamento.html') {
            await this.handleProcessandoPagamento();
        } else if (pageName === 'comprovante.html') {
            await this.handleComprovante();
        } else if (pageName === 'login.html' && path.includes('/admin/')) {
            this.handleAdminLogin();
        } else if (pageName === 'dashboard.html' && path.includes('/admin/')) {
            await this.handleAdminDashboard();
        } else if (pageName === 'produtos.html' && path.includes('/admin/')) {
            await this.handleAdminProdutos();
        } else if (pageName === 'produtos_form.html' && path.includes('/admin/')) {
            await this.handleAdminProdutosForm();
        }
    },

    // -----------------------------------------------------------------
    // HANDLERS
    // -----------------------------------------------------------------
    async handleIndex() {
        const client = this.getClient();
        let alergias = [];
        let restricao = '';

        if (client) {
            const perfil = await this.apiFetch(`/perfil-clinico/cliente/${client.id}`).catch(() => null);
            if (perfil) {
                alergias = perfil.alergias || [];
                restricao = perfil.restricao || '';
            }
        }

        const produtos = await this.apiFetch('/produtos').catch(() => []);
        const track = document.querySelector('.carousel-track');
        if (track && produtos.length > 0) {
            // Render first 12 safe items
            let renderedCount = 0;
            let html = '';
            for (let p of produtos) {
                if (renderedCount >= 12) break;
                
                const isConflict = this.checkConflict(p, alergias, restricao);
                if (isConflict) continue; // Skip clashing items on homepage
                
                html += this.renderProductCard(p, alergias, restricao);
                renderedCount++;
            }
            track.innerHTML = html;

            // Re-trigger carousels instantiation
            this.reinitCarousels();
        }
    },

    async handleProdutos() {
        const client = this.getClient();
        let alergias = [];
        let restricao = '';
        let peso = 0;
        let altura = 0;

        // Fetch URL search query
        const urlParams = new URLSearchParams(window.location.search);
        const query = urlParams.get('busca') || '';

        // If client is logged in, show personalized banner
        const clinicalBannerContainer = document.querySelector('.cardapio-page-title');
        
        if (client) {
            const perfil = await this.apiFetch(`/perfil-clinico/cliente/${client.id}`).catch(() => null);
            if (perfil) {
                alergias = perfil.alergias || [];
                restricao = perfil.restricao || '';
                peso = perfil.peso || 0;
                altura = perfil.altura || 0;
            }

            if (clinicalBannerContainer) {
                const mapRestricoesCard = {
                    'intolerancia_lactose': 'Intolerância à Lactose',
                    'celiaco': 'Celíaco (Zero Glúten)',
                    'vegano': 'Dieta Vegana',
                    'vegetariano': 'Dieta Vegetariana'
                };
                const mapAlergiasCard = {
                    'amendoim': 'Amendoim/Castanhas',
                    'frutos_mar': 'Frutos do Mar',
                    'soja': 'Soja',
                    'ovo': 'Ovo'
                };

                let tagsHtml = '';
                const tagsUsuario = [];
                if (restricao && mapRestricoesCard[restricao]) {
                    tagsUsuario.push(mapRestricoesCard[restricao]);
                }
                alergias.forEach(al => {
                    if (mapAlergiasCard[al]) tagsUsuario.push("Alergia: " + mapAlergiasCard[al]);
                });

                if (tagsUsuario.length === 0) {
                    tagsHtml = `<span class="tag-pill">Sem restrições cadastradas</span>`;
                } else {
                    tagsHtml = tagsUsuario.map(t => `
                        <span class="tag-pill tag-pill--alert">
                            <i class="ph-bold ph-warning-circle" aria-hidden="true"></i> ${t}
                        </span>
                    `).join('');
                }

                // IMC math
                let imcHtml = '';
                if (peso > 0 && altura > 0) {
                    const imc = peso / (altura * altura);
                    let classificacao = '';
                    let corImc = '#ef4444';
                    
                    if (imc < 18.5) { classificacao = 'Abaixo do peso'; corImc = '#eab308'; }
                    else if (imc < 24.9) { classificacao = 'Peso Saudável ❤️'; corImc = '#10b981'; }
                    else if (imc < 29.9) { classificacao = 'Sobrepeso (Atenção)'; corImc = '#f59e0b'; }
                    else { classificacao = 'Acima do peso ideal'; corImc = '#ef4444'; }

                    imcHtml = `
                        <div class="clinical-imc-row" style="margin-top: 1rem; border-top: 1px dashed rgba(0,0,0,0.06); padding-top: 0.8rem;">
                            <div>
                                <span class="clinical-imc-label">Seu IMC atual</span>
                                <span class="clinical-imc-value">${imc.toFixed(1).replace('.', ',')}</span>
                            </div>
                            <div>
                                <span class="clinical-imc-label">Classificação nutricional</span>
                                <span class="clinical-imc-badge" style="background: ${corImc}22; color: ${corImc};">${classificacao}</span>
                            </div>
                        </div>
                    `;
                }

                // Render clinical profile box
                const div = document.createElement('div');
                div.className = 'clinical-banner';
                div.style.marginBottom = '2rem';
                div.innerHTML = `
                    <div class="clinical-banner__row">
                        <div class="clinical-banner__icon" aria-hidden="true">
                            <i class="ph-fill ph-check-circle"></i>
                        </div>
                        <div>
                            <h3 class="clinical-banner__title">Olá, ${client.nome.split(' ')[0]}!</h3>
                            <p class="clinical-banner__sub">Seu cardápio está customizado e seguro.</p>
                            <div class="tag-row" style="margin-top: 0.5rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                                ${tagsHtml}
                            </div>
                        </div>
                    </div>
                    ${imcHtml}
                `;
                clinicalBannerContainer.appendChild(div);
            }
        } else {
            if (clinicalBannerContainer) {
                const p = document.createElement('p');
                p.className = 'cardapio-lead';
                p.textContent = 'Explore nossas opções e encontre a refeição ideal para a sua saúde.';
                clinicalBannerContainer.appendChild(p);
            }
        }

        // Fetch products
        const endpoint = query ? `/produtos?busca=${encodeURIComponent(query)}` : '/produtos';
        const produtos = await this.apiFetch(endpoint).catch(() => []);

        // Group by category tags
        const categories = {
            'Bowls': 'Nossos Bowls Favoritos',
            'Saladas': 'Saladas Frescas',
            'Wraps': 'Wraps & Sanduíches',
            'Sucos': 'Sucos Naturais'
        };

        const mainContainer = document.querySelector('.cardapio-main');
        if (mainContainer) {
            // Remove loading indicator if any, and render categories
            if (produtos.length === 0) {
                mainContainer.innerHTML += `
                    <div style="text-align: center; padding: 4rem 1rem;">
                        <i class="ph ph-magnifying-glass" style="font-size: 3rem; color: var(--muted); margin-bottom: 1rem;"></i>
                        <h3 style="margin-bottom: 1rem;">Nenhum produto encontrado</h3>
                        <p style="color: var(--muted); margin-bottom: 2rem;">Não encontramos produtos correspondentes à sua busca.</p>
                        <a href="produtos.html" class="btn btn-outline">Ver todo o cardápio</a>
                    </div>
                `;
                return;
            }

            for (let [tag, title] of Object.entries(categories)) {
                const group = produtos.filter(p => p.tag === tag);
                if (group.length === 0) continue;

                const sec = document.createElement('section');
                sec.className = 'category-section';
                sec.setAttribute('aria-labelledby', `cat-${tag}`);

                let cardsHtml = '';
                group.forEach(p => {
                    cardsHtml += this.renderProductCard(p, alergias, restricao);
                });

                sec.innerHTML = `
                    <div class="category-heading">
                        <h2 id="cat-${tag}">${title}</h2>
                        <span class="rule" aria-hidden="true"></span>
                    </div>
                    <div class="carousel-container">
                        <button type="button" class="carousel-btn prev-btn" aria-label="Anterior"><i class="ph-bold ph-caret-left" aria-hidden="true"></i></button>
                        <div class="carousel-track">
                            ${cardsHtml}
                        </div>
                        <button type="button" class="carousel-btn next-btn" aria-label="Próximo"><i class="ph-bold ph-caret-right" aria-hidden="true"></i></button>
                    </div>
                `;
                mainContainer.appendChild(sec);
            }
            
            // Instanciate slide controls
            this.reinitCarousels();
        }
    },

    async handlePromocoes() {
        const client = this.getClient();
        let alergias = [];
        let restricao = '';

        if (client) {
            const perfil = await this.apiFetch(`/perfil-clinico/cliente/${client.id}`).catch(() => null);
            if (perfil) {
                alergias = perfil.alergias || [];
                restricao = perfil.restricao || '';
            }
        }

        const produtos = await this.apiFetch('/produtos').catch(() => []);
        const promoProducts = produtos.filter(p => p.tag && p.tag.toLowerCase() === 'promoção');

        const grid = document.querySelector('.product-grid');
        const container = document.querySelector('.category-section');

        if (grid) {
            let html = '';
            let hasPromo = false;
            
            promoProducts.forEach(p => {
                const isConflict = this.checkConflict(p, alergias, restricao);
                if (isConflict) return; // Skip clashing items
                
                html += `
                    <article class="card">
                        <div class="card-img-wrapper">
                            <img src="${p.img}" alt="${p.nome}" class="card-img">
                            <span class="card-badge" style="background: hsl(0, 84%, 60%); color: white;">${p.tag}</span>
                        </div>
                        <div class="card-content">
                            <h3 class="card-title">${p.nome}</h3>
                            <p class="card-desc">${p.desc || p.descricao}</p>
                            <div class="card-price" aria-label="Preço">R$ ${p.preco.toFixed(2).replace('.', ',')}</div>
                        </div>
                        <div class="card-footer">
                            <button class="btn btn-primary btn-full" onclick="app.adicionarAoCarrinho(${p.id}, '${p.nome.replace(/'/g, "\\'")}', ${p.preco}, '${p.img}', this)">
                                <i class="ph-bold ph-shopping-cart" aria-hidden="true"></i> Adicionar à Sacola
                            </button>
                        </div>
                    </article>
                `;
                hasPromo = true;
            });

            if (hasPromo) {
                grid.innerHTML = html;
            } else {
                if (container) {
                    container.innerHTML = `
                        <div style="text-align: center; padding: 3rem 1rem;">
                            <i class="ph ph-tag" style="font-size: 3rem; color: var(--muted); margin-bottom: 1rem;"></i>
                            <h3 style="margin-bottom: 1rem;">Nenhuma promoção ativa compatível com seu perfil</h3>
                            <p style="color: var(--muted); margin-bottom: 2rem;">Fique de olho! Em breve teremos novas ofertas para você.</p>
                            <a href="produtos.html" class="btn btn-outline">Ver todo o cardápio</a>
                        </div>
                    `;
                }
            }
        }
    },

    handleCadastro() {
        const client = this.getClient();
        if (client) {
            window.location.href = 'perfil.html';
            return;
        }

        const loginForm = document.querySelector('#login-form form');
        const signupForm = document.querySelector('#signup-form form');

        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const btn = loginForm.querySelector('button[type="submit"]');
                const origText = btn.textContent;
                btn.disabled = true;
                btn.textContent = 'Autenticando...';

                const fd = new FormData(loginForm);
                const body = Object.fromEntries(fd.entries());

                try {
                    const res = await this.apiFetch('/clientes/login', {
                        method: 'POST',
                        body: JSON.stringify(body)
                    });
                    this.setClient(res);
                    window.location.href = 'perfil.html?nura_ft=success&nura_flash=' + encodeURIComponent('Login realizado com sucesso!');
                } catch (err) {
                    btn.disabled = false;
                    btn.textContent = origText;
                    if (window.NuraNotify) {
                        window.NuraNotify.toast(err.message, 'error');
                    }
                }
            });
        }

        if (signupForm) {
            signupForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const btn = signupForm.querySelector('button[type="submit"]');
                const origText = btn.textContent;
                btn.disabled = true;
                btn.textContent = 'Registrando...';

                const fd = new FormData(signupForm);
                const body = Object.fromEntries(fd.entries());

                try {
                    const res = await this.apiFetch('/clientes/cadastrar', {
                        method: 'POST',
                        body: JSON.stringify(body)
                    });
                    this.setClient(res);
                    window.location.href = 'perfil.html?nura_ft=success&nura_flash=' + encodeURIComponent('Cadastro realizado com sucesso!');
                } catch (err) {
                    btn.disabled = false;
                    btn.textContent = origText;
                    if (window.NuraNotify) {
                        window.NuraNotify.toast(err.message, 'error');
                    }
                }
            });
        }
    },

    async handlePerfil() {
        const client = this.getClient();
        if (!client) {
            window.location.href = 'cadastro.html';
            return;
        }

        // Fill client details forms
        const formUpdate = document.querySelector('form[action*="atualizar"]');
        if (formUpdate) {
            formUpdate.setAttribute('action', '#');
            formUpdate.querySelector('input[name="nome"]').value = client.nome;
            formUpdate.querySelector('input[name="email"]').value = client.email;
            formUpdate.querySelector('input[name="telefone"]').value = client.telefone || '';

            formUpdate.addEventListener('submit', async (e) => {
                e.preventDefault();
                const fd = new FormData(formUpdate);
                const body = Object.fromEntries(fd.entries());
                
                try {
                    const res = await this.apiFetch(`/clientes/atualizar/${client.id}`, {
                        method: 'PUT',
                        body: JSON.stringify(body)
                    });
                    this.setClient(res);
                    window.NuraNotify.toast('Dados da conta atualizados!', 'success');
                } catch (err) {
                    window.NuraNotify.toast(err.message, 'error');
                }
            });
        }

        // Clinical profile form
        const formPerfil = document.querySelector('form[action*="PerfilClinicoController.php"]');
        let perfil = null;
        if (formPerfil) {
            formPerfil.setAttribute('action', '#');

            perfil = await this.apiFetch(`/perfil-clinico/cliente/${client.id}`).catch(() => null);
            
            const btnExcluirTrigger = document.getElementById('clinical-delete-trigger');
            if (perfil) {
                formPerfil.querySelector('input[name="peso"]').value = perfil.peso || '';
                formPerfil.querySelector('input[name="altura"]').value = perfil.altura || '';
                
                const selectRestricao = formPerfil.querySelector('select[name="restricao"]');
                if (selectRestricao) selectRestricao.value = perfil.restricao || '';

                const alergiasList = perfil.alergias || [];
                formPerfil.querySelectorAll('input[name="alergias[]"]').forEach(cb => {
                    cb.checked = alergiasList.includes(cb.value);
                });

                if (btnExcluirTrigger) btnExcluirTrigger.style.display = 'inline-flex';
            } else {
                if (btnExcluirTrigger) btnExcluirTrigger.style.display = 'none';
            }

            formPerfil.addEventListener('submit', async (e) => {
                e.preventDefault();
                const peso = formPerfil.querySelector('input[name="peso"]').value;
                const altura = formPerfil.querySelector('input[name="altura"]').value;
                const restricao = formPerfil.querySelector('select[name="restricao"]').value;
                
                const alergias = [];
                formPerfil.querySelectorAll('input[name="alergias[]"]:checked').forEach(cb => {
                    alergias.push(cb.value);
                });

                try {
                    await this.apiFetch('/perfil-clinico', {
                        method: 'POST',
                        body: JSON.stringify({
                            clienteId: client.id,
                            peso: peso ? parseFloat(peso) : null,
                            altura: altura ? parseFloat(altura) : null,
                            restricao,
                            alergias
                        })
                    });
                    window.location.reload();
                } catch (err) {
                    window.NuraNotify.toast(err.message, 'error');
                }
            });

            // Clinical delete trigger
            const confirmClinicalDelete = document.getElementById('confirm-clinical-delete');
            if (confirmClinicalDelete) {
                confirmClinicalDelete.addEventListener('click', async () => {
                    try {
                        await this.apiFetch(`/perfil-clinico/cliente/${client.id}`, { method: 'DELETE' });
                        window.location.reload();
                    } catch (err) {
                        window.NuraNotify.toast(err.message, 'error');
                    }
                });
            }
        }

        // Render digital twin mascot
        const avatarStage = document.querySelector('.avatar-stage');
        const avatarStatGrid = document.querySelector('.avatar-stat-grid');
        if (avatarStage && avatarStatGrid) {
            let corpoLargura = "100px";
            let corpoCor = "var(--primary)";
            let rostoCor = "#fcd34d";
            let expressao = "M35,65 Q50,80 65,65"; // Default smile
            let imcText = 'Dados incompletos';
            let restricoesText = 'Nenhuma';

            if (perfil && perfil.peso > 0 && perfil.altura > 0) {
                const imc = perfil.peso / (perfil.altura * perfil.altura);
                imcText = imc.toFixed(1).replace('.', ',') + ' IMC';
                
                if (imc < 18.5) {
                    corpoLargura = "80px";
                    corpoCor = "#38bdf8"; // Light Blue
                    expressao = "M35,65 Q50,80 65,65"; // Smile
                } else if (imc >= 25 && imc < 30) {
                    corpoLargura = "120px";
                    corpoCor = "#f59e0b"; // Orange
                    expressao = "M35,68 Q50,68 65,68"; // Neutral
                } else if (imc >= 30) {
                    corpoLargura = "130px";
                    corpoCor = "#ef4444"; // Red
                    expressao = "M35,70 Q50,55 65,70"; // Sad
                }

                const totalRestricoes = (perfil.restricao ? 1 : 0) + (perfil.alergias ? perfil.alergias.length : 0);
                restricoesText = totalRestricoes > 0 ? totalRestricoes + ' cadastradas' : 'Nenhuma';
            } else {
                corpoCor = "#cbd5e1"; // Gray
                rostoCor = "#e2e8f0";
                expressao = "M35,68 Q50,68 65,68";
            }

            avatarStage.innerHTML = `
                <div class="digital-twin-mascot">
                    <div class="digital-twin-mascot-shadow" aria-hidden="true"></div>
                    <!-- Cabeça SVG -->
                    <svg viewBox="0 0 100 100" style="width: 70px; height: 70px; position: absolute; top: 0; left: 35px; z-index: 2; overflow: visible;">
                        <circle cx="50" cy="50" r="45" fill="${rostoCor}" stroke="var(--foreground)" stroke-width="4"/>
                        <circle cx="35" cy="45" r="5" fill="var(--foreground)"/>
                        <circle cx="65" cy="45" r="5" fill="var(--foreground)"/>
                        <path d="${expressao}" fill="none" stroke="var(--foreground)" stroke-width="4" stroke-linecap="round"/>
                    </svg>
                    <!-- Corpo SVG -->
                    <svg viewBox="0 0 100 100" style="width: ${corpoLargura}; height: 100px; position: absolute; bottom: 0; left: calc(50% - ${parseInt(corpoLargura)/2}px); z-index: 1; overflow: visible;" preserveAspectRatio="none">
                        <rect x="5" y="10" width="90" height="90" rx="30" fill="${corpoCor}" stroke="var(--foreground)" stroke-width="4"/>
                        <circle cx="50" cy="50" r="15" fill="white" stroke="var(--foreground)" stroke-width="3"/>
                        <text x="50" y="55" font-family="Outfit" font-weight="900" font-size="16" fill="var(--foreground)" text-anchor="middle">N</text>
                    </svg>
                </div>
            `;

            avatarStatGrid.innerHTML = `
                <div class="avatar-stat">
                    <h4>Status físico</h4>
                    <p>${imcText}</p>
                </div>
                <div class="avatar-stat">
                    <h4>Restrições ativas</h4>
                    <p>${restricoesText}</p>
                </div>
            `;
        }

        // Account deletion
        const deleteAccountForm = document.getElementById('delete-account-form');
        if (deleteAccountForm) {
            deleteAccountForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    await this.apiFetch(`/clientes/${client.id}`, { method: 'DELETE' });
                    this.setClient(null);
                    window.location.href = 'index.html?nura_ft=success&nura_flash=' + encodeURIComponent('Sua conta foi encerrada. Até logo!');
                } catch (err) {
                    window.NuraNotify.toast(err.message, 'error');
                }
            });
        }

        // Logouts
        const logoutBtns = document.querySelectorAll('a[href*="acao=sair"], .perfil-logout-btn');
        logoutBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.setClient(null);
                window.location.href = 'index.html?nura_ft=info&nura_flash=' + encodeURIComponent('Você saiu da sua conta.');
            });
        });

        // Load order history
        const orderHistoryContainer = document.querySelector('.orders-table-wrapper');
        if (orderHistoryContainer) {
            const orders = await this.apiFetch(`/pedidos/cliente/${client.id}`).catch(() => []);
            if (orders.length === 0) {
                orderHistoryContainer.innerHTML = `
                    <div style="text-align:center; padding: 2rem 0; color: var(--muted);">
                        <i class="ph ph-shopping-bag" style="font-size: 2rem; margin-bottom: 0.5rem; display:block;"></i>
                        Nenhum pedido realizado ainda.
                    </div>
                `;
            } else {
                let rows = orders.map(o => {
                    const date = new Date(o.createdAt).toLocaleDateString('pt-BR');
                    const totalFormatted = o.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                    
                    let statusClass = 'status--pending';
                    if (o.status === 'Em Preparo') statusClass = 'status--preparing';
                    else if (o.status === 'Entregue' || o.status === 'Finalizado') statusClass = 'status--delivered';

                    return `
                        <tr>
                            <td>#${o.id}</td>
                            <td>${date}</td>
                            <td>${totalFormatted}</td>
                            <td><span class="status-badge ${statusClass}">${o.status}</span></td>
                            <td><a href="Checkout/comprovante.html?id=${o.id}" class="btn btn-ghost" style="padding: 0.3rem 0.6rem;"><i class="ph ph-file-text"></i> Ver Recibo</a></td>
                        </tr>
                    `;
                }).join('');

                orderHistoryContainer.innerHTML = `
                    <table class="orders-table">
                        <thead>
                            <tr>
                                <th>Pedido</th>
                                <th>Data</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                `;
            }
        }
    },

    handleCarrinho() {
        const cart = this.getCart();
        const main = document.querySelector('.cart-page');
        
        if (!main) return;

        if (cart.length === 0) {
            main.innerHTML = `
                <h1 class="cart-page-title">Seu carrinho</h1>
                <div class="cart-empty">
                    <i class="ph ph-shopping-cart cart-empty-icon" aria-hidden="true"></i>
                    <p>Seu carrinho está vazio.</p>
                    <a href="produtos.html" class="btn btn-primary">Ver cardápio</a>
                </div>
            `;
            return;
        }

        let subtotal = cart.reduce((acc, item) => acc + (item.preco * item.qtd), 0);
        
        // Render lines
        const linesContainer = document.querySelector('.cart-lines');
        if (linesContainer) {
            linesContainer.innerHTML = cart.map(item => `
                <div class="order-card">
                    <img src="${item.img}" alt="${item.nome}" class="order-card-thumb">
                    <div class="order-card-body">
                        <h3>${item.nome}</h3>
                        <div class="order-card-price">
                            R$ ${item.preco.toFixed(2).replace('.', ',')}
                        </div>
                    </div>
                    <div class="qty-row">
                        <button class="btn btn-ghost qty-btn" onclick="app.updateQty(${item.id}, ${item.qtd - 1})">−</button>
                        <span class="qty-value">${item.qtd}</span>
                        <button class="btn btn-ghost qty-btn" onclick="app.updateQty(${item.id}, ${item.qtd + 1})">+</button>
                        <button class="btn btn-ghost cart-remove" title="Remover item" onclick="app.removeCartItem(${item.id})">
                            <i class="ph ph-trash" aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // Render summary and bind events
        const summaryForm = document.querySelector('.cart-summary');
        if (summaryForm) {
            summaryForm.setAttribute('action', 'Checkout/checkout.html');
            summaryForm.setAttribute('method', 'GET'); // change to GET to pass CEP/address safely in url or store in storage

            const subtotalRow = summaryForm.querySelector('.cart-summary-row:first-of-type span:last-child');
            if (subtotalRow) subtotalRow.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;

            // Bind geolocate and CEP masks from the original view scripts
            const btnGeolocate = document.getElementById('cart-btn-geolocate');
            const inputCep = document.getElementById('cart-cep');
            const inputEndereco = document.getElementById('cart-endereco');
            const displayFrete = document.getElementById('cart-display-frete');
            const displayTotal = document.getElementById('cart-display-total');
            const inputFreteHidden = document.getElementById('cart-input-frete');
            const btnGoCheckout = document.getElementById('btn-go-checkout');

            const storeLat = -23.5505;
            const storeLon = -46.6333;
            const deg2rad = deg => deg * (Math.PI / 180);
            
            const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
                const R = 6371; 
                const dLat = deg2rad(lat2 - lat1);  
                const dLon = deg2rad(lon2 - lon1); 
                const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2); 
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
                return R * c; 
            };

            const updateFreteAndTotal = (freteVal) => {
                if (inputFreteHidden) inputFreteHidden.value = freteVal.toFixed(2);
                if (displayFrete) {
                    displayFrete.textContent = 'R$ ' + freteVal.toFixed(2).replace('.', ',');
                    displayFrete.style.color = 'var(--foreground)';
                    displayFrete.style.fontWeight = '600';
                }
                const total = subtotal + freteVal;
                if (displayTotal) displayTotal.textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
            };

            if (btnGeolocate) {
                btnGeolocate.addEventListener('click', () => {
                    if (!navigator.geolocation) {
                        window.NuraNotify.toast('Geolocalização não suportada', 'error');
                        return;
                    }
                    btnGeolocate.innerHTML = '<i class="ph ph-spinner ph-spin"></i>';
                    navigator.geolocation.getCurrentPosition(async (position) => {
                        try {
                            const lat = position.coords.latitude;
                            const lon = position.coords.longitude;
                            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
                            const data = await response.json();
                            
                            if (data && data.address) {
                                const road = data.address.road || data.address.pedestrian || '';
                                const suburb = data.address.suburb || data.address.neighbourhood || '';
                                const city = data.address.city || data.address.town || '';
                                const postcode = data.address.postcode || '';
                                
                                inputEndereco.value = `${road}${suburb ? ', ' + suburb : ''}, ${city}`;
                                if (postcode) inputCep.value = postcode;

                                const distance = getDistanceFromLatLonInKm(storeLat, storeLon, lat, lon);
                                const frete = 5.00 + (distance * 2.50);
                                updateFreteAndTotal(frete);
                                window.NuraNotify.toast('Frete calculado com base na sua localização!', 'success');
                            }
                        } catch (err) {
                            window.NuraNotify.toast('Erro ao buscar o endereço', 'error');
                        } finally {
                            btnGeolocate.innerHTML = '<i class="ph-bold ph-map-pin"></i>';
                        }
                    }, () => {
                        window.NuraNotify.toast('Permissão de localização negada.', 'error');
                        btnGeolocate.innerHTML = '<i class="ph-bold ph-map-pin"></i>';
                    });
                });
            }

            if (inputCep) {
                inputCep.addEventListener('input', async (e) => {
                    let val = e.target.value.replace(/\D/g, '');
                    if (val.length > 5) {
                        val = val.substring(0, 5) + '-' + val.substring(5, 8);
                    }
                    e.target.value = val;

                    const cepNumbers = val.replace(/\D/g, '');
                    if (cepNumbers.length === 8) {
                        inputEndereco.value = "Buscando endereço...";
                        try {
                            const response = await fetch(`https://viacep.com.br/ws/${cepNumbers}/json/`);
                            const data = await response.json();
                            if(!data.erro) {
                                inputEndereco.value = `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;
                                updateFreteAndTotal(12.50);
                                window.NuraNotify.toast('Endereço e frete atualizados com sucesso.', 'success');
                            } else {
                                inputEndereco.value = "";
                                window.NuraNotify.toast('CEP não encontrado.', 'error');
                            }
                        } catch(err) {
                            inputEndereco.value = "";
                        }
                    } else {
                        if (inputFreteHidden.value !== "0.00") {
                            updateFreteAndTotal(0);
                            inputEndereco.value = "";
                            displayFrete.textContent = 'Calculando...';
                            displayFrete.style.color = 'var(--muted)';
                            displayFrete.style.fontWeight = 'normal';
                        }
                    }
                });
            }

            summaryForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (!inputFreteHidden || inputFreteHidden.value === "0.00") {
                    window.NuraNotify.toast('Calcule o frete para continuar.', 'warning');
                    return;
                }

                // Save delivery details in sessionStorage to read on checkout page
                sessionStorage.setItem('checkout_frete', inputFreteHidden.value);
                sessionStorage.setItem('checkout_endereco', inputEndereco.value);

                window.location.href = 'Checkout/checkout.html';
            });
        }
    },

    updateQty(id, newQtd) {
        let cart = this.getCart();
        let idx = cart.findIndex(item => item.id == id);
        if (idx !== -1) {
            if (newQtd <= 0) {
                this.removeCartItem(id);
            } else {
                cart[idx].qtd = newQtd;
                this.saveCart(cart);
                this.handleCarrinho();
            }
        }
    },

    removeCartItem(id) {
        // Show styled modal confirmation
        const modal = document.getElementById('deleteModal');
        const confirmBtn = document.getElementById('confirmDeleteLink');
        
        if (modal && confirmBtn) {
            modal.classList.add('active');
            confirmBtn.onclick = (e) => {
                e.preventDefault();
                let cart = this.getCart();
                cart = cart.filter(item => item.id != id);
                this.saveCart(cart);
                modal.classList.remove('active');
                this.handleCarrinho();
            };
        } else {
            let cart = this.getCart();
            cart = cart.filter(item => item.id != id);
            this.saveCart(cart);
            this.handleCarrinho();
        }
    },

    handleCheckout() {
        const client = this.getClient();
        if (!client) {
            window.location.href = '../cadastro.html?nura_flash=' + encodeURIComponent('Faça login para realizar pedidos.') + '&nura_ft=info';
            return;
        }

        const cart = this.getCart();
        if (cart.length === 0) {
            window.location.href = '../carrinho.html';
            return;
        }

        const frete = parseFloat(sessionStorage.getItem('checkout_frete') || '0');
        const enderecoBase = sessionStorage.getItem('checkout_endereco') || '';
        const subtotal = cart.reduce((acc, item) => acc + (item.preco * item.qtd), 0);
        const total = subtotal + frete;

        // Render Checkout Summary values
        const elementSubtotal = document.getElementById('checkout-display-subtotal');
        const elementFrete = document.getElementById('checkout-display-frete');
        const elementTotal = document.getElementById('checkout-display-total');
        const elementEndereco = document.getElementById('checkout-endereco-base');

        if (elementSubtotal) elementSubtotal.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        if (elementFrete) elementFrete.textContent = `R$ ${frete.toFixed(2).replace('.', ',')}`;
        if (elementTotal) elementTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
        if (elementEndereco) elementEndereco.value = enderecoBase;

        // Render Cart Items Preview
        const orderSummaryLines = document.querySelector('.order-summary-lines');
        if (orderSummaryLines) {
            orderSummaryLines.innerHTML = cart.map(item => `
                <div class="summary-line-item">
                    <span>${item.nome} (${item.qtd}x)</span>
                    <span>R$ ${(item.preco * item.qtd).toFixed(2).replace('.', ',')}</span>
                </div>
            `).join('');
        }

        // Card form logic and payment submit
        const formCheckout = document.querySelector('form');
        if (formCheckout) {
            formCheckout.addEventListener('submit', async (e) => {
                e.preventDefault();

                const fd = new FormData(formCheckout);
                const data = Object.fromEntries(fd.entries());

                const num = data.numero || '';
                const comp = data.complemento || '';
                const enderecoCompleto = `${enderecoBase}, ${num}${comp ? ' - ' + comp : ''}`;

                // Mask card details for simulated DB storage
                let dadosPagamentoStr = '';
                const metodo = data.metodo_pagamento || 'PIX';
                
                if (metodo === 'Crédito' || metodo === 'Débito') {
                    const cartNum = data.cartao_numero || '';
                    const cartNome = data.cartao_nome || '';
                    const cartVal = data.cartao_validade || '';
                    const cartCvv = data.cartao_cvv || '';
                    const parcelas = data.parcelas || '1';

                    const cartMascarado = cartNum.length >= 4 
                        ? '*'.repeat(12) + cartNum.slice(-4) 
                        : '****';
                    
                    dadosPagamentoStr = JSON.stringify({
                        nome: cartNome,
                        cartao: cartMascarado,
                        validade: cartVal,
                        cvv: '***',
                        parcelas: parcelas
                    });
                }

                const payload = {
                    clienteId: client.id,
                    subtotal,
                    frete,
                    total,
                    endereco: enderecoCompleto,
                    metodoPagamento: metodo,
                    dadosPagamento: dadosPagamentoStr,
                    itens: cart
                };

                const btn = formCheckout.querySelector('button[type="submit"]');
                const origText = btn.textContent;
                btn.disabled = true;
                btn.textContent = 'Criando pedido...';

                try {
                    const res = await this.apiFetch('/pedidos/finalizar', {
                        method: 'POST',
                        body: JSON.stringify(payload)
                    });
                    // Clear cart
                    this.saveCart([]);
                    window.location.href = `processando_pagamento.html?id=${res.id}`;
                } catch (err) {
                    btn.disabled = false;
                    btn.textContent = origText;
                    window.NuraNotify.toast(err.message, 'error');
                }
            });
        }
    },

    async handleProcessandoPagamento() {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');

        if (!id) {
            window.location.href = '../index.html';
            return;
        }

        // Replicate simulated payment delays (3 seconds) then call the approval endpoint
        setTimeout(async () => {
            try {
                await this.apiFetch(`/pedidos/${id}/aprovar`);
                window.location.href = `comprovante.html?id=${id}`;
            } catch (err) {
                console.error(err);
                window.location.href = `comprovante.html?id=${id}`;
            }
        }, 3200);
    },

    async handleComprovante() {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');

        if (!id) {
            window.location.href = '../index.html';
            return;
        }

        try {
            const pedido = await this.apiFetch(`/pedidos/${id}`);
            
            // Fill receipt details
            const orderNum = document.getElementById('comprovante-numero');
            const orderStatus = document.getElementById('comprovante-status');
            const orderDate = document.getElementById('comprovante-data');
            const orderAddress = document.getElementById('comprovante-endereco');
            const orderPayment = document.getElementById('comprovante-pagamento');
            const orderPaymentDetails = document.getElementById('comprovante-pagamento-detalhes');
            const summaryLines = document.querySelector('.receipt-lines');
            const orderSubtotal = document.getElementById('comprovante-subtotal');
            const orderFrete = document.getElementById('comprovante-frete');
            const orderTotal = document.getElementById('comprovante-total');

            if (orderNum) orderNum.textContent = pedido.id;
            if (orderStatus) orderStatus.textContent = pedido.status;
            if (orderDate) orderDate.textContent = new Date(pedido.createdAt).toLocaleString('pt-BR');
            if (orderAddress) orderAddress.textContent = pedido.endereco;
            
            if (orderPayment) orderPayment.textContent = pedido.metodoPagamento;
            if (orderPaymentDetails && pedido.dadosPagamento) {
                try {
                    const payDetails = JSON.parse(pedido.dadosPagamento);
                    orderPaymentDetails.textContent = `${payDetails.cartao} - ${payDetails.nome} (${payDetails.parcelas}x)`;
                    orderPaymentDetails.style.display = 'block';
                } catch (e) {
                    orderPaymentDetails.style.display = 'none';
                }
            } else if (orderPaymentDetails) {
                orderPaymentDetails.style.display = 'none';
            }

            if (orderSubtotal) orderSubtotal.textContent = `R$ ${pedido.subtotal.toFixed(2).replace('.', ',')}`;
            if (orderFrete) orderFrete.textContent = `R$ ${pedido.frete.toFixed(2).replace('.', ',')}`;
            if (orderTotal) orderTotal.textContent = `R$ ${pedido.total.toFixed(2).replace('.', ',')}`;

            if (summaryLines && pedido.itens) {
                summaryLines.innerHTML = pedido.itens.map(item => `
                    <div class="receipt-line-item">
                        <div class="receipt-item-title">${item.nome} <span>(x${item.qtd})</span></div>
                        <div class="receipt-item-price">R$ ${(item.preco * item.qtd).toFixed(2).replace('.', ',')}</div>
                    </div>
                `).join('');
            }

        } catch (err) {
            window.NuraNotify.toast('Erro ao carregar o comprovante.', 'error');
        }
    },

    // -----------------------------------------------------------------
    // ADMIN PANEL HANDLERS
    // -----------------------------------------------------------------
    handleAdminLogin() {
        const admin = this.getAdmin();
        if (admin) {
            window.location.href = 'dashboard.html';
            return;
        }

        const form = document.querySelector('form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const fd = new FormData(form);
                const body = Object.fromEntries(fd.entries());

                const btn = form.querySelector('button[type="submit"]');
                const origText = btn.textContent;
                btn.disabled = true;
                btn.textContent = 'Autenticando...';

                try {
                    const res = await this.apiFetch('/admin/login', {
                        method: 'POST',
                        body: JSON.stringify(body)
                    });
                    this.setAdmin(res);
                    window.location.href = 'dashboard.html';
                } catch (err) {
                    btn.disabled = false;
                    btn.textContent = origText;
                    window.NuraNotify.toast(err.message, 'error');
                }
            });
        }
    },

    async handleAdminDashboard() {
        const admin = this.getAdmin();
        if (!admin) {
            window.location.href = 'login.html';
            return;
        }

        // Render logged admin info
        const helloAdmin = document.querySelector('.header-user-label');
        if (helloAdmin) helloAdmin.textContent = `Olá, ${admin.nome.split(' ')[0]}`;

        // Bind admin logouts
        const logoutBtn = document.querySelector('a[href*="sair"]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.setAdmin(null);
                window.location.href = 'login.html?nura_ft=info&nura_flash=' + encodeURIComponent('Você saiu do painel administrativo.');
            });
        }

        // Fetch all orders
        const orders = await this.apiFetch('/pedidos').catch(() => []);
        const dashboardBody = document.querySelector('tbody');
        if (dashboardBody) {
            if (orders.length === 0) {
                dashboardBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--muted);">Nenhum pedido registrado.</td></tr>`;
                return;
            }

            dashboardBody.innerHTML = orders.map(o => {
                const date = new Date(o.createdAt).toLocaleString('pt-BR');
                const totalFormatted = o.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                
                let selectStatus = `
                    <select class="input input-status-select" onchange="app.updateOrderStatus(${o.id}, this.value)" style="padding: 0.3rem; font-size: 0.85rem; width: auto;">
                        <option value="Pagamento Pendente" ${o.status === 'Pagamento Pendente' ? 'selected' : ''}>Pagamento Pendente</option>
                        <option value="Em Preparo" ${o.status === 'Em Preparo' ? 'selected' : ''}>Em Preparo</option>
                        <option value="Em Trânsito" ${o.status === 'Em Trânsito' ? 'selected' : ''}>Em Trânsito</option>
                        <option value="Entregue" ${o.status === 'Entregue' ? 'selected' : ''}>Entregue</option>
                        <option value="Cancelado" ${o.status === 'Cancelado' ? 'selected' : ''}>Cancelado</option>
                    </select>
                `;

                return `
                    <tr>
                        <td>#${o.id}</td>
                        <td>
                            <strong>${o.clienteNome || 'Desconhecido'}</strong><br>
                            <span style="font-size: 0.8rem; color: var(--muted);">${o.clienteEmail || ''}</span>
                        </td>
                        <td>
                            <div style="font-size:0.85rem; max-width:250px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${o.endereco}">
                                ${o.endereco}
                            </div>
                        </td>
                        <td>
                            <ul style="padding-left:1.2rem; font-size:0.85rem; margin:0;">
                                ${o.itens.map(item => `<li>${item.nome} (x${item.qtd})</li>`).join('')}
                            </ul>
                        </td>
                        <td>${totalFormatted}</td>
                        <td>${date}</td>
                        <td>${selectStatus}</td>
                    </tr>
                `;
            }).join('');
        }
    },

    async updateOrderStatus(id, newStatus) {
        try {
            await this.apiFetch(`/pedidos/${id}/status`, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus })
            });
            window.NuraNotify.toast('Status do pedido atualizado!', 'success');
        } catch (err) {
            window.NuraNotify.toast(err.message, 'error');
        }
    },

    async handleAdminProdutos() {
        const admin = this.getAdmin();
        if (!admin) {
            window.location.href = 'login.html';
            return;
        }

        const logoutBtn = document.querySelector('a[href*="sair"]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.setAdmin(null);
                window.location.href = 'login.html';
            });
        }

        // Fetch products
        const products = await this.apiFetch('/produtos').catch(() => []);
        const tableBody = document.querySelector('tbody');
        if (tableBody) {
            if (products.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--muted);">Nenhum produto cadastrado.</td></tr>`;
                return;
            }

            tableBody.innerHTML = products.map(p => {
                const precoFormatted = p.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                return `
                    <tr>
                        <td>#${p.id}</td>
                        <td><img src="${p.img}" alt="" style="width: 45px; height: 45px; object-fit: cover; border-radius: 6px;"></td>
                        <td><strong>${p.nome}</strong></td>
                        <td><span class="card-badge" style="display:inline-block; margin:0;">${p.tag}</span></td>
                        <td>${precoFormatted}</td>
                        <td>${p.estoque} u.</td>
                        <td>
                            <div style="display:flex; gap:0.5rem;">
                                <a href="produtos_form.html?id=${p.id}" class="btn btn-outline" style="padding: 0.4rem 0.8rem;"><i class="ph ph-pencil"></i></a>
                                <button class="btn btn-ghost" onclick="app.excluirProduto(${p.id})" style="padding: 0.4rem 0.8rem; color:var(--danger); border: 1px solid var(--danger-soft);"><i class="ph ph-trash"></i></button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }
    },

    async excluirProduto(id) {
        if (!confirm('Deseja realmente excluir este produto?')) return;
        try {
            await this.apiFetch(`/produtos/${id}`, { method: 'DELETE' });
            window.NuraNotify.toast('Produto excluído com sucesso!', 'success');
            setTimeout(() => window.location.reload(), 800);
        } catch (err) {
            window.NuraNotify.toast(err.message, 'error');
        }
    },

    async handleAdminProdutosForm() {
        const admin = this.getAdmin();
        if (!admin) {
            window.location.href = 'login.html';
            return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('id');

        const pageTitle = document.querySelector('h1');
        const form = document.querySelector('form');
        
        // Setup existing details if edit mode
        if (editId && form) {
            if (pageTitle) pageTitle.textContent = 'Editar Produto';
            
            try {
                const prod = await this.apiFetch(`/produtos/${editId}`);
                form.querySelector('input[name="nome"]').value = prod.nome;
                form.querySelector('textarea[name="descricao"]').value = prod.descricao || '';
                form.querySelector('input[name="preco"]').value = prod.preco;
                form.querySelector('[name="tag"]').value = prod.tag;
                form.querySelector('input[name="estoque"]').value = prod.estoque;
                form.querySelector('input[name="img_url"]').value = prod.img;

                // Pre-check checkboxes
                const alergias = prod.alergias || [];
                const restricoes = prod.restricoes || [];

                form.querySelectorAll('input[name="alergias[]"]').forEach(cb => {
                    cb.checked = alergias.includes(cb.value);
                });
                form.querySelectorAll('input[name="restricoes[]"]').forEach(cb => {
                    cb.checked = restricoes.includes(cb.value);
                });

            } catch (err) {
                window.NuraNotify.toast('Erro ao buscar informações do produto.', 'error');
            }
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();

                const fd = new FormData(form);
                const file = fd.get('imagem_upload');
                
                let imgUrl = fd.get('img_url');

                const btnSubmit = form.querySelector('button[type="submit"]');
                btnSubmit.disabled = true;
                btnSubmit.textContent = 'Salvando produto...';

                try {
                    // 1. Handle file upload if provided
                    if (file && file.size > 0) {
                        const fileFd = new FormData();
                        fileFd.append('imagem_upload', file);
                        const uploadRes = await fetch(`${API_BASE_URL}/admin/upload-imagem`, {
                            method: 'POST',
                            body: fileFd
                        });
                        if (uploadRes.ok) {
                            const uploadData = await uploadRes.json();
                            imgUrl = uploadData.url;
                        }
                    }

                    // 2. Prepare payload
                    const alergias = [];
                    form.querySelectorAll('input[name="alergias[]"]:checked').forEach(cb => alergias.push(cb.value));

                    const restricoes = [];
                    form.querySelectorAll('input[name="restricoes[]"]:checked').forEach(cb => restricoes.push(cb.value));

                    const payload = {
                        nome: fd.get('nome'),
                        descricao: fd.get('descricao'),
                        preco: parseFloat(fd.get('preco')),
                        tag: fd.get('tag'),
                        estoque: parseInt(fd.get('estoque')),
                        img: imgUrl,
                        alergias,
                        restricoes
                    };

                    const endpoint = editId ? `/produtos/${editId}` : '/produtos';
                    const method = editId ? 'PUT' : 'POST';

                    await this.apiFetch(endpoint, {
                        method,
                        body: JSON.stringify(payload)
                    });

                    window.location.href = 'produtos.html';
                } catch (err) {
                    btnSubmit.disabled = false;
                    btnSubmit.textContent = 'Salvar Produto';
                    window.NuraNotify.toast(err.message, 'error');
                }
            });
        }
    },

    renderProductCard(p, clientAlergias = [], clientRestricao = '') {
        const isConflict = this.checkConflict(p, clientAlergias, clientRestricao);
        const conflicts = this.getConflictsList(p, clientAlergias, clientRestricao);
        const priceFormatted = p.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        
        let conflictHtml = '';
        if (isConflict) {
            conflictHtml = `
                <div class="risk-callout" role="status">
                    <div class="risk-callout__inner">
                        <i class="ph-fill ph-warning" aria-hidden="true"></i>
                        <span>Risco: ${conflicts.join(', ')}</span>
                    </div>
                </div>
            `;
        }

        const cardStyle = isConflict ? 'style="background-color: hsl(0, 0%, 98%); border: 1px solid rgba(239, 68, 68, 0.45); box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.08);"' : '';
        const imgStyle = isConflict ? 'style="opacity: 0.88; filter: grayscale(12%) contrast(88%);"' : '';
        const badgeStyle = isConflict ? 'style="background: #ef4444; color: white;"' : '';
        const btnClass = isConflict ? '' : 'btn-primary';
        const btnStyle = isConflict ? 'style="background: white; color: #ef4444; border: 1px solid #fca5a5; font-weight: 700; box-shadow: none;"' : '';
        const btnIcon = isConflict ? 'ph-warning-circle' : 'ph-shopping-cart';
        const btnText = isConflict ? 'Adicionar mesmo assim' : 'Adicionar';

        // Escaping product name for the onclick handler
        const safeName = p.nome.replace(/'/g, "\\'");

        return `
            <div class="carousel-item">
                <article class="card" ${cardStyle}>
                    <div class="card-img-wrapper" style="${isConflict ? 'opacity: 0.88;' : ''}">
                        <img src="${p.img}" alt="${p.nome}" class="card-img" ${imgStyle}>
                        <span class="card-badge" ${badgeStyle}>${p.tag}</span>
                    </div>
                    <div class="card-content" ${isConflict ? 'style="background: transparent;"' : ''}>
                        <h3 class="card-title">${p.nome}</h3>
                        ${conflictHtml}
                        <p class="card-desc">${p.desc || p.descricao}</p>
                        <div class="card-price">${priceFormatted}</div>
                    </div>
                    <div class="card-footer" ${isConflict ? 'style="background: transparent; border-top: 1px dashed rgba(0,0,0,0.06);"' : ''}>
                        <button class="btn btn-full ${btnClass}" ${btnStyle} onclick="app.adicionarAoCarrinho(${p.id}, '${safeName}', ${p.preco}, '${p.img}', this)">
                            <i class="ph-bold ${btnIcon}" aria-hidden="true"></i> ${btnText}
                        </button>
                    </div>
                </article>
            </div>
        `;
    },

    reinitCarousels() {
        const carousels = document.querySelectorAll('.carousel-container');

        carousels.forEach(container => {
            const track = container.querySelector('.carousel-track');
            const prevBtn = container.querySelector('.prev-btn');
            const nextBtn = container.querySelector('.next-btn');
            const items = container.querySelectorAll('.carousel-item');

            if (!track || items.length === 0) return;

            let currentIndex = 0;
            let autoPlayInterval;
            const autoPlayDelay = 5000 + Math.random() * 2000;

            const getItemsVisible = () => window.innerWidth >= 768 ? 3 : 1;

            const updateCarousel = () => {
                const itemsVisible = getItemsVisible();
                const moveAmount = 100 / itemsVisible;
                track.style.transform = `translateX(-${currentIndex * moveAmount}%)`;

                if (items.length <= itemsVisible) {
                    if (prevBtn) prevBtn.style.display = 'none';
                    if (nextBtn) nextBtn.style.display = 'none';
                } else {
                    if (prevBtn) prevBtn.style.display = 'flex';
                    if (nextBtn) nextBtn.style.display = 'flex';
                }
            };

            const moveNext = () => {
                const itemsVisible = getItemsVisible();
                const maxIndex = Math.max(0, items.length - itemsVisible);

                if (currentIndex < maxIndex) {
                    currentIndex++;
                } else {
                    currentIndex = 0;
                }
                updateCarousel();
            };

            const movePrev = () => {
                if (currentIndex > 0) {
                    currentIndex--;
                }
                updateCarousel();
            };

            // Remove old listeners by replacing elements or simple clone, but click binding is safer
            if (nextBtn) nextBtn.onclick = () => { moveNext(); resetAutoPlay(); };
            if (prevBtn) prevBtn.onclick = () => { movePrev(); resetAutoPlay(); };

            function startAutoPlay() { autoPlayInterval = setInterval(moveNext, autoPlayDelay); }
            function stopAutoPlay() { clearInterval(autoPlayInterval); }
            function resetAutoPlay() { stopAutoPlay(); startAutoPlay(); }

            container.onmouseenter = stopAutoPlay;
            container.onmouseleave = startAutoPlay;

            window.addEventListener('resize', updateCarousel);
            updateCarousel();
            startAutoPlay();
        });
    }
};

// Start routing on DOM load
document.addEventListener('DOMContentLoaded', () => {
    window.app.runPageController();
});
