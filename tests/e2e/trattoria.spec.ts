import { expect, test, type Page } from '@playwright/test';

function attachErrorTraps(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  return {
    assertClean: () => {
      expect(consoleErrors, `Uncaught console errors: ${consoleErrors.join('; ')}`).toEqual([]);
      expect(pageErrors, `Uncaught page errors: ${pageErrors.join('; ')}`).toEqual([]);
    },
  };
}

test.describe('Trattoria Bellavista — End-to-End Live Verification', () => {
  test('Desktop (1440x900) layout, live WebGL 3D showcase, dish cycling, orbit, lighting & hotspots', async ({
    page,
  }) => {
    const traps = attachErrorTraps(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Layout & header budget
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(overflow).toBe(true);

    const headerHeight = await page.locator('header').first().evaluate(
      (el) => el.getBoundingClientRect().height,
    );
    expect(headerHeight).toBeLessThanOrEqual(72);

    // Single shared WebGL canvas & active WebGL context
    await expect(page.locator('canvas')).toHaveCount(1);
    const stageSection = page.locator('#la-tavola-3d');
    await expect(stageSection).toHaveAttribute('data-webgl-status', 'active', {
      timeout: 15_000,
    });

    const canvasBox = await page.locator('canvas').boundingBox();
    expect(canvasBox).not.toBeNull();
    expect(canvasBox!.width).toBeGreaterThanOrEqual(300);
    expect(canvasBox!.height).toBeGreaterThanOrEqual(340);

    // Cycle across all 4 dishes via selector buttons and verify bounded GPU resource counters
    const dishOrder = [
      'tagliatelle-al-tartufo',
      'pizza-margherita',
      'tiramisu-della-casa',
      'espresso-cannolo',
    ] as const;

    const observedGeometries: number[] = [];
    const observedTextures: number[] = [];

    for (let cycle = 0; cycle < 2; cycle += 1) {
      for (const dishId of dishOrder) {
        await stageSection
          .locator(`button[data-dish-id="${dishId}"]`)
          .click();
        await expect(stageSection).toHaveAttribute('data-active-dish', dishId);
        const geo = Number(await stageSection.getAttribute('data-geometries'));
        const tex = Number(await stageSection.getAttribute('data-textures'));
        observedGeometries.push(geo);
        observedTextures.push(tex);
      }
    }

    // Compare first cycle vs second cycle for exact same dish — zero unbounded leak
    expect(observedGeometries[4]).toBeLessThanOrEqual(observedGeometries[0] + 4);
    expect(observedTextures[4]).toBeLessThanOrEqual(observedTextures[0] + 4);

    // Keyboard navigation ArrowRight / ArrowLeft inside stage
    await stageSection
      .locator('button[data-dish-id="tagliatelle-al-tartufo"]')
      .focus();
    await page.keyboard.press('ArrowRight');
    await expect(stageSection).toHaveAttribute(
      'data-active-dish',
      'pizza-margherita',
    );
    await page.keyboard.press('ArrowLeft');
    await expect(stageSection).toHaveAttribute(
      'data-active-dish',
      'tagliatelle-al-tartufo',
    );

    // Pointer drag orbit updates azimuth; pressing R resets camera
    const initialAzimuth = Number(
      await stageSection.getAttribute('data-camera-azimuth'),
    );
    await page.locator('canvas').scrollIntoViewIfNeeded();
    const box = (await page.locator('canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(
      box.x + box.width * 0.5 + 140,
      box.y + box.height * 0.5,
      { steps: 10 },
    );
    await page.mouse.up();
    await page.waitForTimeout(300);

    const draggedAzimuth = Number(
      await stageSection.getAttribute('data-camera-azimuth'),
    );
    expect(Math.abs(draggedAzimuth - initialAzimuth)).toBeGreaterThanOrEqual(8);

    await stageSection.focus();
    await page.keyboard.press('r');
    await page.waitForTimeout(250);
    const resetAzimuth = Number(
      await stageSection.getAttribute('data-camera-azimuth'),
    );
    expect(Math.abs(resetAzimuth - initialAzimuth)).toBeLessThanOrEqual(10);

    // Lighting toggle: Pomeriggio (daylight) -> Lume di Candela (candlelight)
    await expect(stageSection).toHaveAttribute('data-lighting-preset', 'daylight');
    await stageSection
      .getByRole('button', { name: /Lume di Candela/i })
      .click();
    await expect(stageSection).toHaveAttribute(
      'data-lighting-preset',
      'candlelight',
    );

    // Click a 3D hotspot pin and verify provenance detail card appears
    const firstHotspot = stageSection.locator('[data-hotspot-id]').first();
    await firstHotspot.click();
    await expect(
      stageSection.locator('[data-testid="hotspot-detail-card"]'),
    ).toBeVisible();

    traps.assertClean();
  });

  test('Graceful WebGL fallback via ?webgl=fallback displays diagnostic notice & SVG dish plate', async ({
    page,
  }) => {
    const traps = attachErrorTraps(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?webgl=fallback');

    const stageSection = page.locator('#la-tavola-3d');
    await expect(stageSection).toHaveAttribute(
      'data-webgl-status',
      'webgl-unavailable',
    );
    await expect(
      stageSection.locator('[data-testid="webgl-fallback-banner"]'),
    ).toBeVisible();
    await expect(
      stageSection.locator('[data-testid="dish-fallback-svg"]'),
    ).toBeVisible();

    // Dish switching still works smoothly in fallback mode
    await stageSection
      .locator('button[data-dish-id="tiramisu-della-casa"]')
      .click();
    await expect(stageSection).toHaveAttribute(
      'data-active-dish',
      'tiramisu-della-casa',
    );

    traps.assertClean();
  });

  test('Curated Menu print-era switching, filtering, empty-state recovery & Menu -> 3D linkage', async ({
    page,
  }) => {
    const traps = attachErrorTraps(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const carta = page.locator('#la-carta');
    await expect(carta).toHaveAttribute('data-print-era', 'mid-century');

    await carta
      .getByRole('button', { name: /1880s Belle Époque Engraved/i })
      .click();
    await expect(carta).toHaveAttribute('data-print-era', 'belle-epoque');
    await expect(carta).toContainText(/Copperplate/i);

    await carta
      .getByRole('button', { name: /1930s Art Deco Supper Club/i })
      .click();
    await expect(carta).toHaveAttribute('data-print-era', 'art-deco');
    await expect(carta).toContainText(/Supper-Club/i);

    // Filter + impossible search -> empty state -> Clear All Filters recovery
    await carta.getByRole('button', { name: '3D Featured' }).click();
    await expect(carta.locator('.menu-item-row')).toHaveCount(4);

    const search = carta.getByRole('searchbox');
    await search.fill('zzzz-not-on-menu');
    await expect(carta.locator('.menu-empty-state')).toBeVisible();

    await carta.getByRole('button', { name: /Clear All Filters/i }).click();
    await expect(carta.locator('.menu-item-row')).toHaveCount(24);

    // Bidirectional Menu -> 3D linkage
    const pizzaRow = carta.locator('[data-menu-item-id="pizza-margherita"]');
    await pizzaRow.getByRole('button', { name: /Inspect in 3D/i }).click();
    await expect(page.locator('#la-tavola-3d')).toHaveAttribute(
      'data-active-dish',
      'pizza-margherita',
    );

    const tiramisuRow = carta.locator(
      '[data-menu-item-id="tiramisu-della-casa"]',
    );
    await tiramisuRow.getByRole('button', { name: /Inspect in 3D/i }).click();
    await expect(page.locator('#la-tavola-3d')).toHaveAttribute(
      'data-active-dish',
      'tiramisu-della-casa',
    );

    traps.assertClean();
  });

  test('Evening Tasting Folio persistence across reload & Chianti Clear All guard', async ({
    page,
  }) => {
    const traps = attachErrorTraps(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const carta = page.locator('#la-carta');
    await carta
      .locator('[data-menu-item-id="tagliatelle-al-tartufo"] .btn-add-folio')
      .click();
    await carta
      .locator('[data-menu-item-id="tiramisu-della-casa"] .btn-add-folio')
      .click();

    await page.locator('header').getByTestId('open-folio-btn').click();
    const drawer = page.getByRole('dialog', { name: /Evening Tasting Folio/i });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('folio-subtotal')).toHaveText('$49');

    // Increase quantity of Tagliatelle -> $34 * 2 + $15 = $83
    await drawer
      .getByRole('button', { name: /Increase quantity of Tagliatelle/i })
      .click();
    await expect(drawer.getByTestId('folio-subtotal')).toHaveText('$83');

    // Reload and verify persistence
    await page.reload();
    await page.locator('header').getByTestId('open-folio-btn').click();
    await expect(
      page.getByRole('dialog', { name: /Evening Tasting Folio/i }).getByTestId('folio-subtotal'),
    ).toHaveText('$83');

    // Guarded Clear All
    const reopened = page.getByRole('dialog', { name: /Evening Tasting Folio/i });
    await reopened.getByRole('button', { name: 'Clear All' }).click();
    await expect(
      reopened.getByRole('alertdialog', { name: /Confirm clearing tasting folio/i }),
    ).toBeVisible();
    await reopened.getByRole('button', { name: 'Keep Selections' }).click();
    await expect(reopened.getByTestId('folio-subtotal')).toHaveText('$83');

    await reopened.getByRole('button', { name: 'Clear All' }).click();
    await reopened.getByRole('button', { name: 'Confirm Clear' }).click();
    await expect(reopened.getByTestId('folio-subtotal')).toHaveText('$0');
    await expect(reopened.getByRole('button', { name: 'Undo Clear' })).toBeVisible();

    // Reload confirms cleared state persisted
    await page.reload();
    await page.locator('header').getByTestId('open-folio-btn').click();
    await expect(
      page.getByRole('dialog', { name: /Evening Tasting Folio/i }).getByTestId('folio-subtotal'),
    ).toHaveText('$0');

    traps.assertClean();
  });

  test('Table Reservation validation, reload persistence & guarded Cancel Reservation', async ({
    page,
  }) => {
    const traps = attachErrorTraps(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const prenota = page.locator('#prenota');
    await prenota
      .getByRole('button', { name: /Confirm Table Reservation/i })
      .click();
    await expect(prenota.locator('.form-error').first()).toBeVisible();

    await prenota.getByLabel(/Guest Full Name/i).fill('Elena Marchetti');
    await prenota.getByLabel(/Email Address/i).fill('elena.marchetti@example.com');
    await prenota
      .getByLabel(/Dietary Notes/i)
      .fill('Celebrating a 1958 family milestone.');
    await prenota.getByRole('button', { name: /Candlelit Cantina/i }).click();
    await prenota
      .getByRole('button', { name: /Confirm Table Reservation/i })
      .click();

    const codeLocator = prenota.getByTestId('reservation-code');
    await expect(codeLocator).toBeVisible();
    const refCode = (await codeLocator.textContent())?.trim() ?? '';
    expect(refCode).toMatch(/^BV-1958-[A-Z0-9]{4}$/);

    // Reload preserves confirmed reservation & reference code
    await page.reload();
    await expect(page.locator('#prenota').getByTestId('reservation-code')).toHaveText(
      refCode,
    );

    // Guarded Cancel Reservation
    await page
      .locator('#prenota')
      .getByRole('button', { name: /^Cancel Reservation$/i })
      .click();
    await page
      .locator('#prenota')
      .getByRole('button', { name: /Keep Reservation/i })
      .click();
    await expect(page.locator('#prenota').getByTestId('reservation-code')).toHaveText(
      refCode,
    );

    await page
      .locator('#prenota')
      .getByRole('button', { name: /^Cancel Reservation$/i })
      .click();
    await page
      .locator('#prenota')
      .getByRole('button', { name: /Yes, Cancel Reservation/i })
      .click();
    await expect(page.locator('#prenota').locator('.reservation-notice')).toContainText(
      refCode,
    );

    await page.reload();
    await expect(
      page.locator('#prenota').getByRole('button', { name: /Confirm Table Reservation/i }),
    ).toBeVisible();

    traps.assertClean();
  });

  test('Mobile (390x844) viewport renders cleanly with zero horizontal overflow & active WebGL', async ({
    page,
  }) => {
    const traps = attachErrorTraps(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(noOverflow).toBe(true);

    const stageSection = page.locator('#la-tavola-3d');
    await expect(stageSection).toHaveAttribute('data-webgl-status', 'active', {
      timeout: 15_000,
    });

    // Open Tasting Folio drawer on mobile and verify zero overflow
    await page.locator('header').getByTestId('open-folio-btn').click();
    await expect(
      page.getByRole('dialog', { name: /Evening Tasting Folio/i }),
    ).toBeVisible();

    const drawerNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(drawerNoOverflow).toBe(true);

    traps.assertClean();
  });
});
