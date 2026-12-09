// ==========================================
// 1. Модальное окно и форма заявки
// ==========================================
const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');

if (orderDialog) {
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product;
      if (selectedProductInput) selectedProductInput.value = productName;
      orderDialog.showModal();
    });
  });

  if (closeDialogButton) {
    closeDialogButton.addEventListener('click', () => {
      orderDialog.close();
    });
  }

  const orderForm = document.getElementById('order-form');
  const successMessage = document.getElementById('success-message');

  if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formElements = Array.from(orderForm.elements);

      formElements.forEach((element) => {
        if (element.willValidate) element.removeAttribute('aria-invalid');
      });

      if (!orderForm.checkValidity()) {
        formElements.forEach((element) => {
          if (element.willValidate && !element.checkValidity()) {
            element.setAttribute('aria-invalid', 'true');
          }
        });
        orderForm.reportValidity();
        return;
      }

      if (successMessage) successMessage.hidden = false;
      orderForm.reset();
      orderDialog.close();
    });
  }
}

// ==========================================
// 2. Кнопка "Наверх"
// ==========================================
const scrollTopButton = document.getElementById('scroll-top');
if (scrollTopButton) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      scrollTopButton.classList.add('scroll-top--visible');
    } else {
      scrollTopButton.classList.remove('scroll-top--visible');
    }
  });

  scrollTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ==========================================
// 3. ПОИСК И ФИЛЬТР НАЛИЧИЯ (Каталог)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search-input');
  const instockCheckbox = document.getElementById('instock-checkbox');

  // Если мы не на странице каталога — выходим
  if (!searchInput || !instockCheckbox) return;

  const productCards = document.querySelectorAll('.product-card');

  function filterProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const onlyInStock = instockCheckbox.checked;

    productCards.forEach(card => {
      // Берем данные из data-атрибутов
      const title = card.getAttribute('data-title') || '';
      const inStock = card.getAttribute('data-instock') === 'true';

      const matchesSearch = title.toLowerCase().includes(searchText);
      const matchesStock = !onlyInStock || inStock;

      // Скрываем или показываем карточку
      if (matchesSearch && matchesStock) {
        card.style.display = ''; // возвращаем как было (flex/grid)
      } else {
        card.style.display = 'none'; // скрываем
      }
    });
  }

  searchInput.addEventListener('input', filterProducts);
  instockCheckbox.addEventListener('change', filterProducts);
});

// ==========================================
// 4. ТЁМНАЯ ТЕМА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('theme-toggle');
  
  if (themeToggle) {
    // Проверяем сохраненную тему при загрузке
    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark-theme');
      themeToggle.textContent = '☀️';
    }

    // Переключение по клику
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
// 5. ПРАКТИКА 15 (Данные о товаре)
// ==========================================
if (typeof product !== 'undefined') {
  const discountValue = product.price * product.discountPercent / 100;
  const finalPrice = product.price - discountValue;

  document.addEventListener('DOMContentLoaded', () => {
    const messageElement = document.querySelector('.js-message');
    if (messageElement) {
      messageElement.textContent = `Данные загружены: ${product.title} — ${finalPrice} руб. (скидка ${product.discountPercent}%)`;
    }
  });
}

// --- Фича: Динамическая цена в модальном окне ---
document.addEventListener('DOMContentLoaded', () => {
  const productInfoBlock = document.getElementById('product-price-info');
  const modalProductName = document.getElementById('modal-product-name');
  const modalProductPrice = document.getElementById('modal-product-price');
  const orderButtons = document.querySelectorAll('.product-card__button');

  // Мы знаем, что в data.js у нас объект product с ценой 4000 и скидкой 10%.
  // Давай используем его, чтобы посчитать цену со скидкой.
  if (typeof product !== 'undefined') {
    const discountValue = product.price * product.discountPercent / 100;
    const finalPrice = product.price - discountValue;
    const formattedFinalPrice = `${finalPrice} руб. (вместо ${product.price} руб.)`;

    // Вешаем событие на все кнопки заказа в карточках
    orderButtons.forEach(button => {
      // Удаляем старые обработчики, чтобы не было дублей
      const newButton = button.cloneNode(true);
      button.parentNode.replaceChild(newButton, button);

      newButton.addEventListener('click', () => {
        const productName = newButton.dataset.product;
        
        // Если это "Товар 3" (Джинсы), показываем скидку
        if (productName === 'Товар 3') {
          if (productInfoBlock) {
            productInfoBlock.style.display = 'block';
            if (modalProductName) modalProductName.textContent = 'Джинсы классические';
            if (modalProductPrice) modalProductPrice.textContent = formattedFinalPrice;
          }
        } else {
          // Для остальных товаров просто показываем название
          if (productInfoBlock) {
            productInfoBlock.style.display = 'block';
            if (modalProductName) modalProductName.textContent = productName;
            if (modalProductPrice) modalProductPrice.textContent = 'Цена без скидки';
          }
        }

        // Открываем модалку
        const orderDialog = document.getElementById('order-dialog');
        if (orderDialog) {
          orderDialog.showModal();
        }
      });
    });
  }
});

// 6. ВИДЖЕТ ЧАТА
document.addEventListener('DOMContentLoaded', () => {
  const chatToggle = document.getElementById('chat-toggle');
  const chatWindow = document.getElementById('chat-window');
  const chatClose = document.getElementById('chat-close');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');

  if (chatToggle && chatWindow) {
    chatToggle.addEventListener('click', () => {
      chatWindow.classList.toggle('chat-widget__window--open');
    });

    if (chatClose) {
      chatClose.addEventListener('click', () => {
        chatWindow.classList.remove('chat-widget__window--open');
      });
    }

    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const text = chatInput.value.trim();
        if (!text) return;

        const userMsg = document.createElement('div');
        userMsg.className = 'chat-widget__message chat-widget__message--user';
        userMsg.textContent = text; // Безопасный вывод
        chatMessages.appendChild(userMsg);
        
        chatInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;

        setTimeout(() => {
          const botMsg = document.createElement('div');
          botMsg.className = 'chat-widget__message chat-widget__message--bot';
          botMsg.textContent = 'Спасибо за ваш вопрос! Менеджер скоро ответит вам.';
          chatMessages.appendChild(botMsg);
          chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000);
      });
    }
  }
});

// ==========================================
// 7. ИЗБРАННОЕ (Локальное хранилище)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const favPanel = document.getElementById('favorites-panel');
  const favBtn = document.getElementById('favorites-btn');
  const closeFavBtn = document.getElementById('close-favorites');
  const favList = document.getElementById('favorites-list');
  const favCount = document.getElementById('favorites-count');
  const favToggles = document.querySelectorAll('.fav-toggle');

  if (!favPanel || !favBtn) return;

  // Загружаем избранное из localStorage или создаем пустой массив
  let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

  // Функция обновления панели
  function renderFavorites() {
    favCount.textContent = favorites.length;
    favList.innerHTML = '';

    if (favorites.length === 0) {
      favList.innerHTML = '<li style="color: var(--color-muted);">Пока пусто...</li>';
      return;
    }

    favorites.forEach(item => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span>${item}</span>
        <button class="remove-fav" data-id="${item}" style="background:none; border:none; cursor:pointer; color:var(--color-danger); font-size:18px;">×</button>
      `;
      favList.appendChild(li);
    });

    // Обработчики для кнопок удаления из панели
    document.querySelectorAll('.remove-fav').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        favorites = favorites.filter(f => f !== id);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        updateHearts();
        renderFavorites();
      });
    });
  }

  // Функция обновления сердечек на карточках
  function updateHearts() {
    favToggles.forEach(toggle => {
      const id = toggle.dataset.id;
      if (favorites.includes(id)) {
        toggle.textContent = '❤️';
      } else {
        toggle.textContent = '🤍';
      }
    });
  }

  // Клик по сердечку на карточке
  favToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const id = toggle.dataset.id;
      if (favorites.includes(id)) {
        favorites = favorites.filter(f => f !== id);
      } else {
        favorites.push(id);
      }
      localStorage.setItem('favorites', JSON.stringify(favorites));
      updateHearts();
      renderFavorites();
    });
  });

  // Открытие/закрытие панели
  favBtn.addEventListener('click', () => {
    favPanel.classList.add('favorites-panel--open');
  });

  closeFavBtn.addEventListener('click', () => {
    favPanel.classList.remove('favorites-panel--open');
  });

  // Инициализация
  updateHearts();
  renderFavorites();
});