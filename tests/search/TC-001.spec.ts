import { test, expect } from '@playwright/test';
import testData from '../test-data/TC-001.data.json';

test('TC-001 - Search for Bengaluru hotels returns seeded property', async ({ page }) => {
  // --- Setup ---
  await page.goto(testData.path);

  // --- Steps ---
  // Step 1: Open the hotel search page (handled by goto above)

  // Step 2: Enter "Bengaluru" in the Destination field
  await page.getByTestId('destination-input').fill(testData.data.destination);

  // Step 3: Set Check-in and Check-out dates
  await page.getByTestId('check-in-input').fill(testData.data.checkIn);
  await page.getByTestId('check-out-input').fill(testData.data.checkOut);

  // Step 4: Set Rooms and Adults
  await page.getByTestId('rooms-input').fill(testData.data.rooms);
  await page.getByTestId('adults-input').fill(testData.data.adults);

  // Step 5: Click the search button
  // data-testid is stable across all APP_MODE values; the button label changes in ui-change mode
  await page.getByTestId('search-submit').click();

  // --- Assertions ---
  // Expected: results show the seeded property "Breezewood Residency Bengaluru"
  const firstCard = page.getByTestId('property-card').first();
  await expect(firstCard).toBeVisible();
  await expect(firstCard.getByTestId('property-name')).toContainText(testData.expected.propertyName);

  // Expected: an available room with a nightly rate displayed
  await expect(firstCard.getByTestId('nightly-rate')).toBeVisible();
});
