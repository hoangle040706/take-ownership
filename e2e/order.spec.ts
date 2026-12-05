import { expect, test } from '@playwright/test'

test('customer can place an order end to end with zero console errors', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })

  await page.goto('/')

  const cards = page.locator('[data-testid^="product-card-"]')
  await expect(cards).toHaveCount(10)
  await expect(page.getByTestId('product-card-d03')).toContainText('Sold out')

  // Open Sạc USB-C 20 W (190.000 ₫, stock 30) and add 1 to cart
  await page.getByTestId('product-card-d09').click()
  await expect(page.getByTestId('product-stock')).toHaveText('30')
  await page.getByTestId('add-to-cart-btn').click()

  // Cart: verify initial 1 unit and bump quantity to 2 (380.000 ₫ + 30.000 ₫ = 410.000 ₫)
  await expect(page.getByTestId('header-cart-count')).toHaveText('1')
  const qtyInput = page.getByLabel('Quantity for Sạc USB-C 20 W')
  await qtyInput.fill('2')
  await qtyInput.dispatchEvent('change')
  await expect(page.getByTestId('header-cart-count')).toHaveText('2')
  await expect(page.getByTestId('cart-subtotal')).toContainText('380.000')
  await expect(page.getByTestId('cart-shipping')).toContainText('30.000')
  await expect(page.getByTestId('cart-total')).toContainText('410.000')

  // Checkout and submit order
  await page.getByTestId('proceed-checkout-btn').click()
  await page.locator('input[name="customer_name"]').fill('Le Minh Hoang')
  await page.locator('input[name="customer_phone"]').fill('0901234567')
  await page.locator('input[name="customer_email"]').fill('hoang@example.com')
  await page.locator('textarea[name="customer_address"]').fill('2 Hai Trieu, Quan 1, TP HCM')
  await page.getByTestId('place-order-btn').click()

  await expect(page.getByTestId('confirmation-order-code')).toContainText('ORD-')
  await expect(page.getByTestId('confirmation-total')).toContainText('410.000')
  await expect(page.getByTestId('header-cart-count')).toHaveText('0')

  // Verify stock dropped from 30 to 28 and order appears in Admin Orders
  await page.goto('/product/d09')
  await expect(page.getByTestId('product-stock')).toHaveText('28')

  await page.goto('/admin/orders')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody')).toContainText('Le Minh Hoang')

  expect(consoleErrors).toEqual([])
})
