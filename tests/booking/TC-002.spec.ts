import { test, expect } from '@playwright/test';
import testData from '../test-data/TC-002.data.json';

test('TC-002 - Confirm booking for seeded Bengaluru property room', async ({ page }) => {
  // --- Setup ---
  // Step 1: Open the seeded property's room selection page directly
  await page.goto(testData.path);

  // --- Steps ---
  // Step 2: Select the Deluxe King Room (data-testid pattern: select-room-${room.id})
  await page.getByTestId('select-room-RM-101').click();

  // Step 3: Enter guest details
  await page.getByTestId('guest-name-input').fill(testData.data.guestName);
  await page.getByTestId('guest-email-input').fill(testData.data.guestEmail);
  await page.getByTestId('guest-phone-input').fill(testData.data.guestPhone);

  // Step 4: Select "Confirm booking"
  await page.getByTestId('confirm-booking-submit').click();

  // --- Assertions ---
  const panel = page.getByTestId('confirmation-panel');

  // Expected: confirmation panel shows a reservation number
  await expect(panel).toBeVisible();
  await expect(page.getByTestId('reservation-number')).not.toBeEmpty();

  // Expected: property name "Breezewood Residency Bengaluru"
  await expect(page.getByTestId('confirmation-property-name')).toContainText(
    testData.expected.propertyName
  );

  // Expected: stay dates 2026-12-10 to 2026-12-12
  await expect(page.getByTestId('confirmation-dates')).toContainText(
    testData.expected.confirmationDates
  );
});
