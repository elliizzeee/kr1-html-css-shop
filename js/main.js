// ==========================================
// 0. ОБЩИЕ ФУНКЦИИ
// ==========================================
function updateCartCount() {
  const cartCountEl = document.getElementById('cart-count');
  const favoritesCountEl = document.getElementById('favorites-count');

  if (cartCountEl) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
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
// 3. МОДАЛЬНОЕ ОКНО (Только на index.html)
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
          void cartCountEl.offsetWidth; // Трюк для перезапуска анимации
          cartCountEl.classList.add('cart-pop');
        }

        updateCartCount();

        // 3. ЛЕТАЮЩАЯ КАРТИНКА
        // Ищем, что будет летать (картинку или эмодзи)
        const cardImg = btn.closest('.product-card__image-wrapper')?.querySelector('.product-card__image');
        const imageUrl = btn.dataset.image;
        
        // Если картинка не загрузилась или это иконка — летит кружок с эмодзи одежды
        const flyElement = document.createElement(cardImg ? 'img' : 'div');
        
        if (cardImg) {
          flyElement.src = imageUrl;
        } else {
          flyElement.textContent = '👕'; // Дефолтная иконка
        }
        
        flyElement.className = 'fly-clone';
        
        // Получаем координаты кнопки и корзины
        const btnRect = btn.getBoundingClientRect();
        const cartRect = document.getElementById('cart-count')?.getBoundingClientRect();
        
        // Начальная позиция (откуда летит)
        flyElement.style.left = btnRect.left + 'px';
        flyElement.style.top = btnRect.top + 'px';
        flyElement.style.width = '50px';
        flyElement.style.height = '50px';
        
        document.body.appendChild(flyElement);

        // Если корзина есть на странице — летим в неё
        if (cartRect) {
          // Вычисляем, куда лететь
          const targetX = cartRect.left + (cartRect.width / 2) - 25;
          const targetY = cartRect.top + (cartRect.height / 2) - 25;
          
          // Запускаем анимацию с небольшой задержкой, чтобы браузер отрисовал элемент
          requestAnimationFrame(() => {
            flyElement.style.transform = `translate(${targetX - btnRect.left}px, ${targetY - btnRect.top}px) scale(0.3)`;
            flyElement.style.opacity = '0';
          });
          
          // Удаляем элемент после завершения анимации
          setTimeout(() => flyElement.remove(), 800);
        } else {
          // Если корзины нет на странице (например, на странице товара) — просто исчезает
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
// 6. ПОИСК И ФИЛЬТРАЦИЯ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const searchInput       = document.getElementById('search-input');
  const instockCheckbox   = document.getElementById('instock-checkbox');
  const discountCheckbox  = document.getElementById('discount-checkbox');
  const sortSelect        = document.getElementById('sort-price');
  const priceFrom         = document.getElementById('price-from');
  const priceTo           = document.getElementById('price-to');
  const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
  const fabricCheckboxes  = document.querySelectorAll('.fabric-filter');
  const filterForm        = document.querySelector('.filters-form');
  const productsGrid      = document.querySelector('.catalog-products .products-grid');

  if (searchInput && instockCheckbox) {
    const productCards = Array.from(document.querySelectorAll('.product-card'));

    function applyFilters() {
      const searchText = searchInput.value.toLowerCase().trim();
      const onlyInStock = instockCheckbox.checked;
      const onlyDiscount = discountCheckbox ? discountCheckbox.checked : false;
      const minPrice = priceFrom && priceFrom.value ? Number(priceFrom.value) : 0;
      const maxPrice = priceTo && priceTo.value ? Number(priceTo.value) : Infinity;

      const checkedFabrics = Array.from(fabricCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value.toLowerCase());

      productCards.forEach(card => {
        const title = (card.getAttribute('data-title') || '').toLowerCase();
        const inStock = card.getAttribute('data-instock') === 'true';
        const price = Number(card.getAttribute('data-price')) || 0;
        const fabric = (card.getAttribute('data-fabric') || '').toLowerCase();
        const hasDiscount = card.getAttribute('data-discount') === 'true';

        const matchesSearch   = title.includes(searchText);
        const matchesStock    = !onlyInStock || inStock;
        const matchesDiscount = !onlyDiscount || hasDiscount;
        const matchesPrice    = price >= minPrice && price <= maxPrice;
        const matchesFabric   = checkedFabrics.length === 0 || checkedFabrics.includes(fabric);

        if (matchesSearch && matchesStock && matchesDiscount && matchesPrice && matchesFabric) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });

      // Сортировка
      if (sortSelect && productsGrid) {
        const mode = sortSelect.value;
        if (mode === 'asc' || mode === 'desc') {
          productCards.sort((a, b) => {
            const pa = Number(a.getAttribute('data-price')) || 0;
            const pb = Number(b.getAttribute('data-price')) || 0;
            return mode === 'asc' ? pa - pb : pb - pa;
          });
          productCards.forEach(card => productsGrid.appendChild(card));
        } else {
          productCards.sort((a, b) => {
            const ta = (a.getAttribute('data-title') || '').localeCompare(b.getAttribute('data-title') || '');
            return ta;
          });
          productCards.forEach(card => productsGrid.appendChild(card));
        }
      }
    }

    // Слушатели
    searchInput.addEventListener('input', applyFilters);
    instockCheckbox.addEventListener('change', applyFilters);
    if (discountCheckbox) discountCheckbox.addEventListener('change', applyFilters);
    if (sortSelect) sortSelect.addEventListener('change', applyFilters);
    if (priceFrom) priceFrom.addEventListener('input', applyFilters);
    if (priceTo) priceTo.addEventListener('input', applyFilters);
    categoryCheckboxes.forEach(cb => cb.addEventListener('change', applyFilters));
    fabricCheckboxes.forEach(cb => cb.addEventListener('change', applyFilters));
    if (filterForm) {
      filterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        applyFilters();
      });
    }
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

  // Открыть
  openBtn.addEventListener('click', () => {
    dialog.showModal();
  });

  // Закрыть
  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  // Клик по фону (вне окна) — закрыть
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  // Маска телефона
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

  // Отправка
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

  // Эмуляция загрузки: 500–800 мс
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

// Демонстрация в консоли (чтобы препод увидел при проверке)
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