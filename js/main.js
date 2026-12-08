const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');

// Обернули в проверку, чтобы не было ошибок на страницах без формы
if (orderDialog) {
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product;
      selectedProductInput.value = productName;
      orderDialog.showModal();
    });
  });

  closeDialogButton.addEventListener('click', () => {
    orderDialog.close();
  });

  const orderForm = document.getElementById('order-form');
  const successMessage = document.getElementById('success-message');

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formElements = Array.from(orderForm.elements);

    formElements.forEach((element) => {
      if (element.willValidate) {
        element.removeAttribute('aria-invalid');
      }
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

    successMessage.hidden = false;
    orderForm.reset();
    orderDialog.close();
  });
}

// Кнопка "Наверх"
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
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// --- Практика 15: Работа с объектом товара ---

function formatPrice(price) {
  return `${price} руб.`;
}

const discountValue = product.price * product.discountPercent / 100;
const finalPrice = product.price - discountValue;

function getProductStatus(isAvailable) {
  if (isAvailable) {
    return 'Товар доступен для заказа';
  } else {
    return 'Товара нет в наличии';
  }
}

function getProductDescription(product) {
  return `${product.title} — ${formatPrice(finalPrice)} (скидка ${product.discountPercent}%)`;
}

console.log('Название:', product.title);
console.log('Старая цена:', formatPrice(product.price));
console.log('Размер скидки:', formatPrice(discountValue));
console.log('Итоговая цена:', formatPrice(finalPrice));
console.log('Статус:', getProductStatus(product.isAvailable));
console.log('Описание:', getProductDescription(product));

document.addEventListener('DOMContentLoaded', () => {
  const messageElement = document.querySelector('.js-message');
  if (messageElement) {
    messageElement.textContent = `Данные загружены: ${getProductDescription(product)}. ${getProductStatus(product.isAvailable)}`;
  }
});