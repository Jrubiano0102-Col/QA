const { test, expect } = require('@playwright/test');

// Credenciales publicas de demostracion que SauceDemo muestra en su pantalla de acceso.
const CLAVE = 'secret_sauce';

async function iniciarSesion(page, usuario = 'standard_user') {
  await page.goto('/');
  await page.getByTestId('username').fill(usuario);
  await page.getByTestId('password').fill(CLAVE);
  await page.getByTestId('login-button').click();
}

async function agregar(page, ...productos) {
  for (const p of productos) await page.getByTestId(`add-to-cart-${p}`).click();
}

async function irAlFormularioDeCompra(page) {
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
}

test('MAN-01 acceso valido muestra el catalogo', async ({ page }) => {
  await iniciarSesion(page);
  await expect(page).toHaveURL(/inventory\.html$/);
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page.getByTestId('inventory-item')).toHaveCount(6);
});

test('MAN-02 usuario bloqueado no puede ingresar', async ({ page }) => {
  await iniciarSesion(page, 'locked_out_user');
  await expect(page.getByTestId('error')).toContainText('Sorry, this user has been locked out.');
  await expect(page).not.toHaveURL(/inventory/);
});

test('MAN-04 orden por precio de menor a mayor', async ({ page }) => {
  await iniciarSesion(page);
  await page.getByTestId('product-sort-container').selectOption('lohi');
  const textos = await page.getByTestId('inventory-item-price').allTextContents();
  const precios = textos.map((t) => Number(t.replace('$', '')));
  expect(precios).toHaveLength(6);
  expect(precios).toEqual([...precios].sort((a, b) => a - b));
});

test('MAN-06 agregar dos productos y quitar uno actualiza el carrito', async ({ page }) => {
  await iniciarSesion(page);
  await agregar(page, 'sauce-labs-backpack', 'sauce-labs-bike-light');
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
  await page.getByTestId('remove-sauce-labs-bike-light').click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item-name')).toHaveText(['Sauce Labs Backpack']);
});

test('MAN-07 compra sin codigo postal es rechazada', async ({ page }) => {
  await iniciarSesion(page);
  await agregar(page, 'sauce-labs-backpack');
  await irAlFormularioDeCompra(page);
  await page.getByTestId('firstName').fill('Ana');
  await page.getByTestId('lastName').fill('Prueba');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('error')).toHaveText('Error: Postal Code is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
});

test('MAN-08 compra completa calcula el total correcto', async ({ page }) => {
  await iniciarSesion(page);
  await agregar(page, 'sauce-labs-backpack', 'sauce-labs-bike-light');
  await irAlFormularioDeCompra(page);
  await page.getByTestId('firstName').fill('Ana');
  await page.getByTestId('lastName').fill('Prueba');
  await page.getByTestId('postalCode').fill('110111');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $39.98');
  await expect(page.getByTestId('tax-label')).toHaveText('Tax: $3.20');
  await expect(page.getByTestId('total-label')).toHaveText('Total: $43.18');
  await page.getByTestId('finish').click();
  await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
});

test('MAN-09 tras cerrar sesion el catalogo queda protegido', async ({ page }) => {
  await iniciarSesion(page);
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByTestId('logout-sidebar-link').click();
  await expect(page.getByTestId('login-button')).toBeVisible();
  await page.goto('/inventory.html');
  await expect(page.getByTestId('error')).toContainText('when you are logged in');
});

// Valor limite inferior del carrito (0 productos). Criterio de aceptacion definido por el equipo:
// no se debe iniciar una compra sin productos. Si el sitio lo permite, la prueba falla (hallazgo H-01).
test('MAN-10 no permite iniciar la compra con el carrito vacio', async ({ page }) => {
  await iniciarSesion(page);
  await irAlFormularioDeCompra(page);
  await expect(page).not.toHaveURL(/checkout-step-one\.html$/);
});
