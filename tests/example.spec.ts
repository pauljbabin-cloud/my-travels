import { test, expect } from '@playwright/test';
import { db } from '@/src/prisma/db'; // Adjust to relative path (e.g., '../src/prisma/db') if needed

test('test', async ({ page }) => {
  // Track all 404 responses across the main page and slideshow popups
  const notFoundUrls: string[] = [];

  const track404s = (targetPage: typeof page) => {
    targetPage.on('response', (response) => {
      if (response.status() === 404) {
        notFoundUrls.push(`[${targetPage.url()}] -> ${response.url()}`);
      }
    });
  };

  track404s(page);

  // 1. Fetch homes and sort by id to match ShowHomes rendering order
  const homes = await db.orm.public.Home.all();
  homes.sort((a, b) => Number(a.id ?? 0) - Number(b.id ?? 0));

  // 2. Navigate to your exact Vercel deployment URL
  await page.goto('https://my-travels-mauve.vercel.app');
  await page.getByRole('button', { name: 'Pascal Poirier Manor' }).click();
  await page.getByRole('button', { name: 'Pascal Poirier Manor' }).click();
  await page.getByRole('button', { name: 'Places I have lived' }).click();

  // Wait for the list to finish loading from /api/homes
  await page.locator('#IDShowHomes li').first().waitFor();

  // 3. Loop through every home record from the database
  for (const home of homes) {
    const homeItem = page.locator('#IDShowHomes').getByText(home.address, { exact: true });

    // Explicitly scroll the .aside-content container to bring the <li> into view
    await homeItem.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
    });

    await homeItem.click();

    // Only run the popup steps if home.image is not 'blank'
    if (home.image && home.image.trim() !== 'blank') {
      const homeButton = page.getByRole('button', { name: home.address, exact: true });
      const popupPromise = page.waitForEvent('popup');
      await homeButton.getByRole('link').click();
      const popup = await popupPromise;

      // Attach the 404 listener to the newly opened slideshow popup as well
      track404s(popup);
      await popup.waitForLoadState('networkidle');

      // Close the slideshow popup and toggle the home button closed
      await popup.getByRole('button', { name: 'Close slideshow' }).click();
      await homeButton.click();
    }
  }
await page.getByRole('button', { name: 'Trips' }).click();
await page.getByRole('button', { name: 'Voyage to UK and back' }).click();
await page.getByRole('button', { name: 'Trips' }).click();
await page.getByRole('button', { name: '1987 Trip around Newfoundland' }).click();
  // 4. Assert that zero 404 errors occurred for thumbnails or slideshow images
  expect(notFoundUrls, `Found 404 responses:\n${notFoundUrls.join('\n')}`).toEqual([]);
});
