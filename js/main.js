// ==========================================
// DRESS — main.js (полная версия)
// ==========================================

// ==========================================
// 0. ОБЩИЕ ФУНКЦИИ
// ==========================================
function updateCartCount() {
  const cartCountEl = document.getElementById('cart-count');
  const favoritesCountEl = document.getElementById('favorites-count');

  if (cartCountEl) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartCountEl.textContent = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }
  if (favoritesCountEl) {
    const favs = JSON.parse(localStorage.getItem('favorites')) || [];
    favoritesCountEl.textContent = favs.length;
  }
}

// ==========================================
// 1. ТЁМНАЯ ТЕМА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark-theme');
      themeToggle.textContent = '☀️';
    }
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      if (document.body.classList.contains('dark-theme')) {
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = '☀️';
      } else {
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = '🌙';
      }
    });
  }
});

// ==========================================
// 2. КНОПКА "НАВЕРХ"
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const scrollTopButton = document.getElementById('scroll-top');
  if (scrollTopButton) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        scrollTopButton.classList.add('scroll-top--visible');
      } else {
        scrollTopButton.classList.remove('scroll-top--visible');
      }
    });
    scrollTopButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
});

// ==========================================
// 3. МОДАЛЬНОЕ ОКНО (index.html)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const orderDialog = document.getElementById('order-dialog');
  const orderForm = document.getElementById('order-form');
  const orderButtons = document.querySelectorAll('button.product-card__button:not(.cart-add)');
  
  if (orderDialog && orderButtons.length > 0) {
    const closeDialogButton = document.getElementById('close-order-dialog');
    const successMessage = document.getElementById('success-message');

    orderButtons.forEach(button => {
      button.addEventListener('click', () => {
        const productName = button.dataset.product;
        const selectedProductInput = document.getElementById('selected-product');
        if (selectedProductInput) selectedProductInput.value = productName;
        
        const productInfoBlock = document.getElementById('product-price-info');
        if (typeof product !== 'undefined' && productInfoBlock) {
          productInfoBlock.style.display = 'block';
          const finalPrice = product.price - (product.price * product.discountPercent / 100);
          document.getElementById('modal-product-name').textContent = productName === 'Товар 3' ? 'Джинсы классические' : productName;
          document.getElementById('modal-product-price').textContent = productName === 'Товар 3' ? `${finalPrice} руб.` : 'Цена без скидки';
        }
        orderDialog.showModal();
      });
    });

    if (closeDialogButton) closeDialogButton.addEventListener('click', () => orderDialog.close());
    
    if (orderForm) {
      orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (orderForm.checkValidity()) {
          if (successMessage) successMessage.hidden = false;
          orderForm.reset();
          orderDialog.close();
          localStorage.removeItem('cart');
          updateCartCount();
        } else {
          orderForm.reportValidity();
        }
      });
    }
  }
});

// ==========================================
// 4. ДОБАВЛЕНИЕ В КОРЗИНУ + ЛЕТАЮЩАЯ КАРТИНКА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const cartAddButtons = document.querySelectorAll('.cart-add');
  
  if (cartAddButtons.length > 0) {
    cartAddButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // 1. Логика добавления в localStorage
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const name = btn.dataset.name;
        const price = btn.dataset.price;
        const image = btn.dataset.image || 'images/placeholder.png';
        const link = btn.dataset.link || '#';
        
        const card = btn.closest('.product-card') || btn.closest('.product-detail');
        const sizeSelect = card ? card.querySelector('.size-select') : null;
        const size = sizeSelect ? sizeSelect.value : '';

        const existingItem = cart.find(item => item.name === name && item.size === size);
        if (existingItem) {
          existingItem.quantity += 1;
        } else {
          cart.push({ name, price, image, link, size, quantity: 1 });
        }

        localStorage.setItem('cart', JSON.stringify(cart));

        // 2. Анимация счетчика
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) {
          cartCountEl.classList.remove('cart-pop');
          void cartCountEl.offsetWidth;
          cartCountEl.classList.add('cart-pop');
        }

        updateCartCount();

        // 3. ЛЕТАЮЩАЯ КАРТИНКА
        const cardImg = btn.closest('.product-card__image-wrapper')?.querySelector('.product-card__image');
        const imageUrl = btn.dataset.image;
        
        const flyElement = document.createElement(cardImg ? 'img' : 'div');
        
        if (cardImg) {
          flyElement.src = imageUrl;
        } else {
          flyElement.textContent = '👕';
        }
        
        flyElement.className = 'fly-clone';
        
        const btnRect = btn.getBoundingClientRect();
        const cartRect = document.getElementById('cart-count')?.getBoundingClientRect();
        
        flyElement.style.left = btnRect.left + 'px';
        flyElement.style.top = btnRect.top + 'px';
        flyElement.style.width = '50px';
        flyElement.style.height = '50px';
        
        document.body.appendChild(flyElement);

        if (cartRect) {
          const targetX = cartRect.left + (cartRect.width / 2) - 25;
          const targetY = cartRect.top + (cartRect.height / 2) - 25;
          
          requestAnimationFrame(() => {
            flyElement.style.transform = `translate(${targetX - btnRect.left}px, ${targetY - btnRect.top}px) scale(0.3)`;
            flyElement.style.opacity = '0';
          });
          
          setTimeout(() => flyElement.remove(), 800);
        } else {
          setTimeout(() => flyElement.remove(), 800);
        }
      });
    });
  }
  updateCartCount();
});

// ==========================================
// 5. ИЗБРАННОЕ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const favPanel = document.getElementById('favorites-panel');
  const favBtn = document.getElementById('favorites-btn');
  const closeFavBtn = document.getElementById('close-favorites');
  const favList = document.getElementById('favorites-list');
  const favToggles = document.querySelectorAll('.fav-toggle');

  if (favPanel && favBtn) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    function renderFavorites() {
      if (!favList) return;
      favList.innerHTML = favorites.length === 0 ? '<li style="color: var(--color-muted);">Пока пусто...</li>' : '';
      favorites.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${item}</span><button class="remove-fav" data-id="${item}" style="background:none; border:none; cursor:pointer; color:var(--color-danger); font-size:18px;">×</button>`;
        favList.appendChild(li);
      });
      document.querySelectorAll('.remove-fav').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.target.dataset.id;
          favorites = favorites.filter(f => f !== id);
          localStorage.setItem('favorites', JSON.stringify(favorites));
          updateHearts();
          renderFavorites();
        });
      });
      updateCartCount();
    }

    function updateHearts() {
      favToggles.forEach(toggle => {
        toggle.textContent = favorites.includes(toggle.dataset.id) ? '❤️' : '🤍';
      });
    }

    favToggles.forEach(toggle => {
      toggle.addEventListener('click', () => {
        const id = toggle.dataset.id;
        favorites = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
        localStorage.setItem('favorites', JSON.stringify(favorites));
        updateHearts();
        renderFavorites();
      });
    });

    favBtn.addEventListener('click', () => favPanel.classList.add('favorites-panel--open'));
    if (closeFavBtn) closeFavBtn.addEventListener('click', () => favPanel.classList.remove('favorites-panel--open'));

    updateHearts();
    renderFavorites();
  }
});

// ==========================================
// 6. ФИЛЬТРАЦИЯ И СОРТИРОВКА КАТАЛОГА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const instockCheckbox   = document.getElementById('instock-checkbox');
  const discountCheckbox  = document.getElementById('discount-checkbox');
  const sortSelect        = document.getElementById('sort-price');
  const priceFrom         = document.getElementById('price-from');
  const priceTo           = document.getElementById('price-to');
  const fabricCheckboxes  = document.querySelectorAll('.fabric-filter');
  const filterForm        = document.querySelector('.filters-form');
  const productsGrid      = document.getElementById('products-grid');

  if (!productsGrid) return;

  const productCards = Array.from(productsGrid.querySelectorAll('.product-card'));
  const originalOrder = productCards.slice();

  function applyFilters() {
    const onlyInStock = instockCheckbox ? instockCheckbox.checked : false;
    const onlyDiscount = discountCheckbox ? discountCheckbox.checked : false;
    const minPrice = priceFrom && priceFrom.value ? Number(priceFrom.value) : 0;
    const maxPrice = priceTo && priceTo.value ? Number(priceTo.value) : Infinity;

    const checkedFabrics = Array.from(fabricCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value.toLowerCase());

    // 1. Фильтр (скрыть/показать)
    productCards.forEach(card => {
      const inStock = card.getAttribute('data-instock') === 'true';
      const price = Number(card.getAttribute('data-price')) || 0;
      const fabric = (card.getAttribute('data-fabric') || '').toLowerCase();
      const hasDiscount = card.getAttribute('data-discount') === 'true';

      const matchesStock    = !onlyInStock || inStock;
      const matchesDiscount = !onlyDiscount || hasDiscount;
      const matchesPrice    = price >= minPrice && price <= maxPrice;
      const matchesFabric   = checkedFabrics.length === 0 || checkedFabrics.includes(fabric);

      card.style.display = (matchesStock && matchesDiscount && matchesPrice && matchesFabric) ? '' : 'none';
    });

    // 2. Сортировка — перекладываем ВСЕ карточки
    if (sortSelect) {
      const mode = sortSelect.value;
      let sorted;

      if (mode === 'asc' || mode === 'desc') {
        sorted = productCards.slice().sort((a, b) => {
          const pa = Number(a.getAttribute('data-price')) || 0;
          const pb = Number(b.getAttribute('data-price')) || 0;
          return mode === 'asc' ? pa - pb : pb - pa;
        });
      } else {
        sorted = originalOrder.slice();
      }

      // Очищаем и добавляем в нужном порядке
      productsGrid.innerHTML = '';
      sorted.forEach(card => productsGrid.appendChild(card));
    }
  }

  // Слушатели
  if (instockCheckbox) instockCheckbox.addEventListener('change', applyFilters);
  if (discountCheckbox) discountCheckbox.addEventListener('change', applyFilters);
  if (sortSelect) sortSelect.addEventListener('change', applyFilters);
  if (priceFrom) priceFrom.addEventListener('input', applyFilters);
  if (priceTo) priceTo.addEventListener('input', applyFilters);
  fabricCheckboxes.forEach(cb => cb.addEventListener('change', applyFilters));

  if (filterForm) {
    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applyFilters();
    });
  }
});
// ==========================================
// 7. ОТРИСОВКА КОРЗИНЫ И ВАЛИДАЦИЯ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const cartPageList = document.getElementById('cart-page-list');
  const cartPageSummary = document.getElementById('cart-page-summary');
  const checkoutForm = document.getElementById('checkout-form');

  if (cartPageList && cartPageSummary) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function renderCartPage() {
      if (cart.length === 0) {
        cartPageList.innerHTML = '<p style="font-size: 18px; color: var(--color-muted);">Ваша корзина пока пуста. <a href="catalog.html" style="color: var(--color-primary); text-decoration: underline;">Перейти в каталог</a></p>';
        cartPageSummary.style.display = 'none';
        return;
      }

      cartPageSummary.style.display = 'block';
      cartPageList.innerHTML = '';
      let itemsTotal = 0;

      cart.forEach((item, index) => {
        itemsTotal += Number(item.price) * item.quantity;
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.gap = '20px';
        div.style.padding = '16px 0';
        div.style.borderBottom = '1px solid var(--color-border)';

        div.innerHTML = `
          <img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: contain; background: #f2f2f2; border-radius: 8px;">
          <div style="flex-grow: 1;">
            <a href="${item.link}" style="font-weight: bold; font-size: 18px; color: var(--color-text); text-decoration: none; display: block; margin-bottom: 4px;">${item.name}</a>
            <div style="color: var(--color-muted); font-size: 14px;">Размер: ${item.size || '-'} | ${item.price} руб. / шт.</div>
          </div>
          <div style="display: flex; align-items: center; gap: 10px; font-weight: bold;">
            <button class="qty-minus" data-index="${index}" style="background:var(--color-surface); border:1px solid var(--color-border); cursor:pointer; width:30px; height:30px; border-radius:4px;">-</button>
            <span>${item.quantity}</span>
            <button class="qty-plus" data-index="${index}" style="background:var(--color-surface); border:1px solid var(--color-border); cursor:pointer; width:30px; height:30px; border-radius:4px;">+</button>
          </div>
          <div style="font-weight: bold; font-size: 18px; width: 100px; text-align: right;">${Number(item.price) * item.quantity} руб.</div>
          <button class="remove-cart-item" data-index="${index}" style="background:none; border:none; cursor:pointer; color:var(--color-danger); font-size:28px;">×</button>
        `;
        cartPageList.appendChild(div);
      });

      document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
          cart[e.target.dataset.index].quantity += 1;
          saveAndRender();
        });
      });

      document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const index = e.target.dataset.index;
          if (cart[index].quantity > 1) cart[index].quantity -= 1;
          else cart.splice(index, 1);
          saveAndRender();
        });
      });

      document.querySelectorAll('.remove-cart-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
          cart.splice(e.target.dataset.index, 1);
          saveAndRender();
        });
      });

      const deliveryRadios = document.querySelectorAll('.delivery-radio');
      const addressField = document.getElementById('address-field');
      const postField = document.getElementById('post-field');
      const checkoutAddress = document.getElementById('checkout-address');
      const checkoutPost = document.getElementById('checkout-post');

      function updateTotals() {
        const selectedDelivery = document.querySelector('input[name="delivery"]:checked');
        const deliveryCost = selectedDelivery ? Number(selectedDelivery.value) : 0;

        if (selectedDelivery && selectedDelivery.value === '300') {
          addressField.style.display = 'block';
          postField.style.display = 'none';
          checkoutAddress.setAttribute('required', 'required');
          checkoutPost.removeAttribute('required');
        } else if (selectedDelivery && selectedDelivery.value === '250') {
          addressField.style.display = 'none';
          postField.style.display = 'block';
          checkoutAddress.removeAttribute('required');
          checkoutPost.setAttribute('required', 'required');
        } else {
          addressField.style.display = 'none';
          postField.style.display = 'none';
          checkoutAddress.removeAttribute('required');
          checkoutPost.removeAttribute('required');
        }

        document.getElementById('cart-items-total').textContent = itemsTotal;
        document.getElementById('cart-delivery-cost').textContent = deliveryCost;
        document.getElementById('cart-final-total').textContent = itemsTotal + deliveryCost;
      }

      deliveryRadios.forEach(radio => radio.addEventListener('change', updateTotals));
      updateTotals();
    }

    function saveAndRender() {
      localStorage.setItem('cart', JSON.stringify(cart));
      updateCartCount();
      renderCartPage();
    }

    renderCartPage();

    // ВАЛИДАЦИЯ ТЕЛЕФОНА И ПОЧТЫ
    const phoneInput = document.getElementById('checkout-phone');
    const emailInput = document.getElementById('checkout-email');

    if (phoneInput) {
      phoneInput.addEventListener('focus', () => {
        if (!phoneInput.value) phoneInput.value = '+7 ';
      });

      phoneInput.addEventListener('input', (e) => {
        let input = e.target.value.replace(/\D/g, '');
        if (input.startsWith('8')) input = '7' + input.slice(1);
        if (input.startsWith('9')) input = '7' + input;
        if (input.length > 11) input = input.slice(0, 11);

        let formatted = '+7 ';
        if (input.length > 1) formatted += '(' + input.slice(1, 4);
        if (input.length >= 5) formatted += ') ' + input.slice(4, 7);
        if (input.length >= 8) formatted += '-' + input.slice(7, 9);
        if (input.length >= 10) formatted += '-' + input.slice(9, 11);
        e.target.value = formatted;
      });

      phoneInput.addEventListener('blur', () => {
        if (phoneInput.value === '+7 ' || phoneInput.value === '+7') phoneInput.value = '';
      });
    }

    if (emailInput) {
      emailInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^a-zA-Z0-9@._\-]/g, '');
      });
      emailInput.addEventListener('blur', (e) => {
        const val = e.target.value;
        if (val && (!val.includes('@') || !val.includes('.'))) {
          alert('Пожалуйста, введите корректный e-mail (например, example@mail.ru)');
          e.target.value = '';
        }
      });
    }

    // ОТПРАВКА ФОРМЫ
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!checkoutForm.checkValidity()) {
          checkoutForm.reportValidity();
          return;
        }
        localStorage.removeItem('cart');
        updateCartCount();
        cartPageList.innerHTML = '';
        cartPageSummary.style.display = 'none';
        const successMsg = document.getElementById('order-success');
        if (successMsg) {
          successMsg.style.display = 'block';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }
});

/* =========================================================
   Промокод в корзине
   ========================================================= */
(function () {
  const promoInput = document.getElementById('promo-input');
  const applyBtn = document.getElementById('promo-apply-btn');
  const message = document.getElementById('promo-message');
  const discountRow = document.getElementById('promo-discount-row');
  const discountEl = document.getElementById('cart-promo-discount');
  const finalEl = document.getElementById('cart-final-total');

  if (!promoInput || !applyBtn) return;

  const VALID_CODES = {
    'DRESS10': 10, // 10%
  };

  let appliedDiscount = 0;

  function getCartTotal() {
    let cart = [];
    try { cart = JSON.parse(localStorage.getItem('cart') || '[]'); } catch (e) {}
    return cart.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
  }

  function getDeliveryCost() {
    const selected = document.querySelector('input[name="delivery"]:checked');
    return selected ? Number(selected.value) : 0;
  }

  function recalc() {
    const itemsTotal = getCartTotal();
    const delivery = getDeliveryCost();
    const discount = Math.round(itemsTotal * appliedDiscount / 100);
    const finalTotal = itemsTotal - discount + delivery;

    if (discountEl) discountEl.textContent = discount;
    if (discountRow) discountRow.hidden = appliedDiscount === 0;
    if (finalEl) finalEl.textContent = finalTotal;
  }

  applyBtn.addEventListener('click', () => {
    const code = (promoInput.value || '').trim().toUpperCase();
    if (!code) {
      message.textContent = 'Введите промокод';
      message.style.color = 'var(--color-danger)';
      return;
    }

    if (VALID_CODES[code]) {
      appliedDiscount = VALID_CODES[code];
      message.textContent = `Промокод применён: скидка ${appliedDiscount}%`;
      message.style.color = 'var(--color-success)';
      localStorage.setItem('dress_promo_applied', code);
      recalc();
    } else {
      appliedDiscount = 0;
      message.textContent = 'Неверный промокод';
      message.style.color = 'var(--color-danger)';
      localStorage.removeItem('dress_promo_applied');
      recalc();
    }
  });

  // Если промокод уже был применён ранее — подставляем
  const savedCode = localStorage.getItem('dress_promo_applied');
  if (savedCode && VALID_CODES[savedCode]) {
    promoInput.value = savedCode;
    appliedDiscount = VALID_CODES[savedCode];
    message.textContent = `Промокод применён: скидка ${appliedDiscount}%`;
    message.style.color = 'var(--color-success)';
  }

  // Пересчёт при смене доставки
  document.querySelectorAll('.delivery-radio').forEach(r => {
    r.addEventListener('change', () => setTimeout(recalc, 0));
  });

  // Пересчёт при изменении корзины (кнопки +/-/удалить)
  const observer = new MutationObserver(() => recalc());
  const cartList = document.getElementById('cart-page-list');
  if (cartList) observer.observe(cartList, { childList: true, subtree: true });

  recalc();
})();
// ==========================================
// 8. ВИДЖЕТ ЧАТА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const chatToggle   = document.getElementById('chat-toggle');
  const chatWindow   = document.getElementById('chat-window');
  const chatClose    = document.getElementById('chat-close');
  const chatForm     = document.getElementById('chat-form');
  const chatInput    = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');

  if (!chatToggle || !chatWindow) return;

  chatToggle.addEventListener('click', () => {
    const isOpen = chatWindow.classList.toggle('chat-widget__window--open');
    chatWindow.style.display = isOpen ? 'flex' : 'none';
    if (isOpen && chatInput) chatInput.focus();
  });

  if (chatClose) {
    chatClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      chatWindow.classList.remove('chat-widget__window--open');
      chatWindow.style.display = 'none';
    });
  }

  if (chatForm && chatInput && chatMessages) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const text = (chatInput.value || '').trim();
      if (!text) return;

      const userMsg = document.createElement('div');
      userMsg.className = 'chat-widget__message chat-widget__message--user';
      userMsg.textContent = text;
      chatMessages.appendChild(userMsg);

      chatInput.value = '';
      chatMessages.scrollTop = chatMessages.scrollHeight;

      setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'chat-widget__message chat-widget__message--bot';
        botMsg.textContent = 'Спасибо! Ваше сообщение получено. Мы ответим в ближайшее время.';
        chatMessages.appendChild(botMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }, 600);
    });
  }

  chatWindow.addEventListener('click', (e) => e.stopPropagation());
});

// ==========================================
// 9. МОДАЛЬНОЕ ОКНО "ОСТАЛИСЬ ВОПРОСЫ?"
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const openBtn      = document.getElementById('open-question-modal');
  const dialog       = document.getElementById('question-dialog');
  const closeBtn     = document.getElementById('close-question-dialog');
  const form         = document.getElementById('question-form');
  const successMsg   = document.getElementById('question-success');
  const phoneInput   = document.getElementById('question-phone');

  if (!openBtn || !dialog) return;

  openBtn.addEventListener('click', () => {
    dialog.showModal();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  if (phoneInput) {
    phoneInput.addEventListener('focus', () => {
      if (!phoneInput.value) phoneInput.value = '+7 ';
    });
    phoneInput.addEventListener('input', (e) => {
      let input = e.target.value.replace(/\D/g, '');
      if (input.startsWith('8')) input = '7' + input.slice(1);
      if (input.startsWith('9')) input = '7' + input;
      if (input.length > 11) input = input.slice(0, 11);

      let formatted = '+7 ';
      if (input.length > 1) formatted += '(' + input.slice(1, 4);
      if (input.length >= 5) formatted += ') ' + input.slice(4, 7);
      if (input.length >= 8) formatted += '-' + input.slice(7, 9);
      if (input.length >= 10) formatted += '-' + input.slice(9, 11);
      e.target.value = formatted;
    });
    phoneInput.addEventListener('blur', () => {
      if (phoneInput.value === '+7 ' || phoneInput.value === '+7') phoneInput.value = '';
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      form.reset();
      dialog.close();

      if (successMsg) {
        successMsg.hidden = false;
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => { successMsg.hidden = true; }, 5000);
      }
    });
  }
});

// ==========================================
// 10. СКЕЛЕТОН-ЗАГРУЗКА КАТАЛОГА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const skeleton = document.getElementById('products-skeleton');
  const grid     = document.getElementById('products-grid');

  if (!skeleton || !grid) return;

  const delay = 500 + Math.random() * 300;

  setTimeout(() => {
    skeleton.style.display = 'none';
    grid.classList.remove('is-loading');
    grid.classList.add('is-ready');
  }, delay);
});

// ==========================================
// ПР №15: Учебные функции (для отчёта)
// ==========================================
function formatPrice(price) {
  return `${price} руб.`;
}

function calculateDiscount(price, discountPercent) {
  const discountValue = price * discountPercent / 100;
  return price - discountValue;
}

function getStockStatus(isAvailable) {
  if (isAvailable === true) {
    return 'Товар доступен для заказа';
  } else {
    return 'Товара нет в наличии';
  }
}

function getProductSummary(product) {
  return `${product.title} — ${formatPrice(product.price)}. Рейтинг: ${product.rating}`;
}

const testProduct = {
  id: 1, title: 'Джинсы', price: 4000, discountPercent: 10, rating: 4.8, isAvailable: true
};
console.log('--- ПР №15 Проверка ---');
console.log('Цена:', formatPrice(testProduct.price));
console.log('Со скидкой:', formatPrice(calculateDiscount(testProduct.price, testProduct.discountPercent)));
console.log('Статус:', getStockStatus(testProduct.isAvailable));
console.log('Описание:', getProductSummary(testProduct));
console.log('Можно купить (логика):', testProduct.price > 0 && testProduct.isAvailable);

document.addEventListener('DOMContentLoaded', () => {
  const msg = document.getElementById('js-message');
  if (msg) {
    msg.textContent = 'JavaScript подключён корректно. Данные обработаны.';
  }
});

/* =========================================================
   Мобильное меню (бургер)
   ========================================================= */
(function () {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });

  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Открыть меню');
      toggle.focus();
    }
  });
})();

/* =========================================================
   Сворачиваемые фильтры каталога
   ========================================================= */
(function () {
  const details = document.querySelector('.filters-details');
  if (!details) return;

  const mq = window.matchMedia('(max-width: 900px)');
  function sync(e) {
    details.open = !e.matches;
  }
  sync(mq);
  if (mq.addEventListener) {
    mq.addEventListener('change', sync);
  } else {
    mq.addListener(sync);
  }

  details.addEventListener('toggle', () => {
    if (!mq.matches && !details.open) details.open = true;
  });
})();

/* =========================================================
   Глобальный поиск по сайту
   ========================================================= */
(function () {
  const input = document.getElementById('site-search-input');
  const results = document.getElementById('site-search-results');
  if (!input || !results) return;

  const pages = [
    { title: 'Главная', url: 'index.html', desc: 'О магазине, популярные товары, FAQ' },
    { title: 'Каталог', url: 'catalog.html', desc: 'Все товары, фильтры, поиск' },
    { title: 'О нас', url: 'about.html', desc: 'Миссия и преимущества DRESS' },
    { title: 'Контакты', url: 'contacts.html', desc: 'Адрес, телефон' },
    { title: 'Доставка и оплата', url: 'delivery.html', desc: 'Способы доставки и возврат' },
    { title: 'Профиль', url: 'profile.html', desc: 'Личный кабинет и заказы' },
    { title: 'Мастер отзывов', url: 'reviews-master.html', desc: 'Оставить отзыв' },
  ];

  const products = [
    { title: 'Топ', url: 'product-top.html', desc: 'Хлопок, 999 руб.' },
    { title: 'Юбка', url: 'product-skirt.html', desc: 'Лён, 1500 руб.' },
    { title: 'Джинсы', url: 'product-jeans.html', desc: 'Деним, 3600 руб.' },
    { title: 'Шорты', url: 'product-shorts.html', desc: 'Полиэстер, 1500 руб.' },
    { title: 'Носки', url: 'product-socks.html', desc: 'Хлопок, 500 руб.' },
    { title: 'Рубашка', url: 'product-shirt.html', desc: 'Хлопок, 3500 руб.' },
    { title: 'Лонгслив', url: 'product-longsleeve.html', desc: 'Хлопок, 2300 руб.' },
    { title: 'Кардиган', url: 'product-cardigan.html', desc: 'Шерсть, 3000 руб.' },
    { title: 'Футболка', url: 'product-tshirt.html', desc: 'Хлопок, 1400 руб.' },
  ];

  function render(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      results.classList.remove('is-open');
      results.innerHTML = '';
      return;
    }

    const foundPages = pages.filter(p =>
      p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
    );
    const foundProducts = products.filter(p =>
      p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
    );

    let html = '';
    if (foundProducts.length) {
      html += '<div class="site-search__group-title">Товары</div>';
      html += foundProducts.map(p =>
        `<a class="site-search__item" href="${p.url}">${p.title}<small>${p.desc}</small></a>`
      ).join('');
    }
    if (foundPages.length) {
      html += '<div class="site-search__group-title">Страницы</div>';
      html += foundPages.map(p =>
        `<a class="site-search__item" href="${p.url}">${p.title}<small>${p.desc}</small></a>`
      ).join('');
    }
    if (!foundPages.length && !foundProducts.length) {
      html = '<div class="site-search__empty">Ничего не найдено</div>';
    }

    results.innerHTML = html;
    results.classList.add('is-open');
  }

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('focus', () => { if (input.value.trim()) render(input.value); });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#site-search')) {
      results.classList.remove('is-open');
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      results.classList.remove('is-open');
      input.blur();
    }
  });
})();

/* =========================================================
   Логин / Регистрация (localStorage demo)
   ========================================================= */
(function () {
  const dialog = document.getElementById('login-dialog');
  if (!dialog) return;

  const loginPane = document.getElementById('login-pane-login');
  const registerPane = document.getElementById('login-pane-register');
  const tabs = dialog.querySelectorAll('[data-login-tab]');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const isLogin = tab.dataset.loginTab === 'login';
      loginPane.classList.toggle('is-active', isLogin);
      registerPane.classList.toggle('is-active', !isLogin);
    });
  });

  dialog.querySelectorAll('[data-close-login]').forEach(btn => {
    btn.addEventListener('click', () => dialog.close());
  });

  document.getElementById('login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const user = {
      name: localStorage.getItem('dress_user_name') || form.email.value.split('@')[0],
      email: form.email.value,
    };
    localStorage.setItem('dress_user', JSON.stringify(user));
    dialog.close();
    updateProfileUI();
    alert('Вы вошли как ' + user.email);
  });

  document.getElementById('register-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const user = {
      name: form.name.value,
      email: form.email.value,
    };
    localStorage.setItem('dress_user', JSON.stringify(user));
    localStorage.setItem('dress_user_name', user.name);
    dialog.close();
    updateProfileUI();
    alert('Регистрация успешна. Вы вошли как ' + user.email);
  });

  function updateProfileUI() {
    let user = null;
    try { user = JSON.parse(localStorage.getItem('dress_user') || 'null'); } catch (e) {}
    const profileLinks = document.querySelectorAll('.profile-link');
    profileLinks.forEach(link => {
      if (user) {
        link.setAttribute('aria-label', 'Личный кабинет: ' + user.email);
        link.title = user.email;
      } else {
        link.setAttribute('aria-label', 'Войти в личный кабинет');
        link.title = 'Войти';
      }
    });
  }

  document.querySelectorAll('.profile-link').forEach(link => {
    link.addEventListener('click', (e) => {
      let user = null;
      try { user = JSON.parse(localStorage.getItem('dress_user') || 'null'); } catch (err) {}
      if (!user) {
        e.preventDefault();
        dialog.showModal();
      }
    });
  });

  updateProfileUI();
})();

/* =========================================================
   Анимация цифр в блоке «DRESS в цифрах»
   ========================================================= */
(function () {
  const statsSection = document.getElementById('stats');
  const numbers = document.querySelectorAll('.stat-num');
  if (!statsSection || !numbers.length) return;

  let animated = false;

  function animateNumber(el) {
    const target = Number(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1500; // мс
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic для плавности
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);

      // Для 10000 показываем «10K»
      if (target >= 1000) {
        el.textContent = (value / 1000).toFixed(0) + 'K' + suffix;
      } else {
        el.textContent = value + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        // Финальное значение
        if (target >= 1000) {
          el.textContent = (target / 1000).toFixed(0) + 'K' + suffix;
        } else {
          el.textContent = target + suffix;
        }
      }
    }

    requestAnimationFrame(step);
  }

  function startAnimation() {
    if (animated) return;
    animated = true;
    numbers.forEach(animateNumber);
  }

  // Запуск при попадании блока в экран
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startAnimation();
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
  } else {
    // Fallback: если IntersectionObserver не поддерживается — запускаем сразу
    startAnimation();
  }
})();

/* =========================================================
   Подписка на рассылку + выдача промокода
   ========================================================= */
(function () {
  const form = document.getElementById('subscribe-form');
  const success = document.getElementById('subscribe-success');
  const codeEl = document.getElementById('promo-code-value');
  if (!form) return;

  const PROMO_CODE = 'DRESS10';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('subscribe-email');
    const email = (emailInput?.value || '').trim();

    if (!email.includes('@') || !email.includes('.')) {
      alert('Введите корректный e-mail');
      return;
    }

    // Сохраняем, что пользователь подписан
    localStorage.setItem('dress_subscribed', '1');
    localStorage.setItem('dress_promo', PROMO_CODE);

    if (codeEl) codeEl.textContent = PROMO_CODE;
    if (success) success.hidden = false;
    form.reset();
  });

  // Если уже подписан — показываем промокод сразу
  if (localStorage.getItem('dress_subscribed') === '1' && success && codeEl) {
    codeEl.textContent = localStorage.getItem('dress_promo') || PROMO_CODE;
    success.hidden = false;
  }
})();
/* ================= История просмотров ================= */
(function initRecentlyViewed() {
  const VIEWED_KEY = 'viewed';
  const MAX_VIEWED = 8;

  function readViewed() {
    try {
      return JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function writeViewed(list) {
    localStorage.setItem(VIEWED_KEY, JSON.stringify(list));
  }

  // 1. Запись текущего товара при открытии страницы product-*.html
  function trackCurrentProduct() {
    const path = location.pathname.split('/').pop() || '';
    if (!path.startsWith('product-')) return;

    const btn = document.querySelector('.cart-add');
    if (!btn) return;

    const item = {
      name: btn.dataset.name || '',
      price: Number(btn.dataset.price) || 0,
      image: btn.dataset.image || '',
      link: btn.dataset.link || path,
      ts: Date.now()
    };
    if (!item.name) return;

    let viewed = readViewed();
    viewed = viewed.filter(v => v.link !== item.link);
    viewed.unshift(item);
    viewed = viewed.slice(0, MAX_VIEWED);
    writeViewed(viewed);
  }

  // 2. Рендер блока «Вы недавно смотрели»
  function renderViewed() {
    const section = document.getElementById('recently-viewed');
    const grid = document.getElementById('recently-viewed-grid');
    if (!section || !grid) return;

    const viewed = readViewed();
    if (!viewed.length) {
      section.hidden = true;
      return;
    }

    // Не показываем текущий товар, если мы на его странице
    const currentPath = location.pathname.split('/').pop() || '';
    const items = viewed.filter(v => v.link !== currentPath).slice(0, 4);
    if (!items.length) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    grid.innerHTML = items.map(v => `
      <article class="product-card">
        <div class="product-card__image-wrapper">
          <img src="${v.image}" alt="${v.name}" width="256" height="256"
               loading="lazy" class="product-card__image">
        </div>
        <div class="product-card__content">
          <h3 class="product-card__title">${v.name}</h3>
          <p class="product-card__price">Цена: ${v.price} руб.</p>
          <div class="product-card__actions">
            <a class="button button--primary product-card__button"
               href="${v.link}">Подробнее</a>
            <button class="button button--secondary cart-add"
                    data-name="${v.name}"
                    data-price="${v.price}"
                    data-image="${v.image}"
                    data-link="${v.link}"
                    type="button">В корзину</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  // 3. Кнопка «Очистить историю» (опционально)
  function initClearButton() {
    const btn = document.getElementById('clear-viewed');
    if (!btn) return;
    btn.addEventListener('click', () => {
      localStorage.removeItem(VIEWED_KEY);
      renderViewed();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    trackCurrentProduct();
    renderViewed();
    initClearButton();
  });
})();