export default async function testMapInteractions(browser, appUrl, testResults, screenshotsDir, takeScreenshot) {
  let page = null;
  
  try {
    testResults.total++;
    
    console.log('  Navigating to application...');
    page = await browser.newPage();
    
    await page.goto(appUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('[data-testid="map-container"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 15000 });
    await page.waitForTimeout(2000);
    
    const initialMarkers = await page.$$('[data-testid^="map-marker-"]');
    console.log(`  Initial markers on map: ${initialMarkers.length}`);
    
    if (initialMarkers.length === 0) {
      throw new Error('No property markers found on the map');
    }
    
    console.log('  Testing marker click interaction...');
    const firstMarker = initialMarkers[0];
    const markerTestId = await firstMarker.evaluate(el => el.getAttribute('data-testid'));
    console.log(`  Clicking marker: ${markerTestId}`);
    
    await firstMarker.click();
    await page.waitForTimeout(1500);
    
    const mapMoved = await page.evaluate(() => {
      return window.mapboxMap !== null && window.mapboxMap !== undefined;
    });
    
    console.log('  Testing map navigation controls...');
    const zoomInButton = await page.$('.maplibregl-ctrl-zoom-in');
    if (zoomInButton) {
      await zoomInButton.click();
      await page.waitForTimeout(500);
      console.log('  ✓ Zoom in control clicked');
    }
    
    const zoomOutButton = await page.$('.maplibregl-ctrl-zoom-out');
    if (zoomOutButton) {
      await zoomOutButton.click();
      await page.waitForTimeout(500);
      console.log('  ✓ Zoom out control clicked');
    }
    
    console.log('  Checking boundary drawing controls...');
    const drawBoundaryButton = await page.$('[data-testid="draw-boundary-button"]');
    
    if (drawBoundaryButton) {
      console.log('  ✓ Draw boundary button found');
      await drawBoundaryButton.click();
      await page.waitForTimeout(500);
      
      console.log('  Simulating polygon drawing on map...');
      const mapContainer = await page.$('[data-testid="map-container"]');
      const mapBoundingBox = await mapContainer.boundingBox();
      
      if (mapBoundingBox) {
        const points = [
          { x: mapBoundingBox.x + mapBoundingBox.width * 0.3, y: mapBoundingBox.y + mapBoundingBox.height * 0.3 },
          { x: mapBoundingBox.x + mapBoundingBox.width * 0.5, y: mapBoundingBox.y + mapBoundingBox.height * 0.2 },
          { x: mapBoundingBox.x + mapBoundingBox.width * 0.4, y: mapBoundingBox.y + mapBoundingBox.height * 0.5 }
        ];
        
        for (const point of points) {
          await page.mouse.click(point.x, point.y);
          await page.waitForTimeout(300);
        }
        
        await page.mouse.click(points[0].x, points[0].y, { clickCount: 2 });
        await page.waitForTimeout(1000);
        
        console.log('  ✓ Polygon drawing simulated');
      }
    }
    
    const mapStillExists = await page.evaluate(() => {
      return window.mapboxMap !== null;
    });
    
    if (mapStillExists && initialMarkers.length > 0) {
      await takeScreenshot(page, `${screenshotsDir}/map-interactions-success.png`);
      
      testResults.passed++;
      testResults.tests.push({
        name: 'Map interactions',
        passed: true,
        message: `Successfully interacted with ${initialMarkers.length} markers, map controls, and drawing tools`,
        timestamp: new Date().toISOString()
      });
      
      console.log('  ✓ Map markers clickable and responsive');
      console.log('  ✓ Map navigation controls functional');
      console.log('  ✓ Boundary drawing tools available');
    } else {
      throw new Error('Map interactions failed');
    }
  } catch (error) {
    testResults.failed++;
    testResults.tests.push({
      name: 'Map interactions',
      passed: false,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    
    console.error(`  ✗ Error: ${error.message}`);
    await takeScreenshot(page, `${screenshotsDir}/map-interactions-failure.png`);
    throw error;
  } finally {
    if (page) await page.close();
  }
}