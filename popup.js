document.addEventListener('DOMContentLoaded', () => {
  const statusContainer = document.getElementById('status-container');
  const productContainer = document.getElementById('product-container');
  const statusMessage = document.getElementById('status-message');
  
  const productTitle = document.getElementById('product-title');
  const currentPriceVal = document.getElementById('current-price-val');
  const targetPriceInput = document.getElementById('target-price');
  const saveTargetBtn = document.getElementById('save-target');
  const targetStatus = document.getElementById('target-status');
  const canvas = document.getElementById('priceChart');

  function drawBeautifulChart(canvas, history) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(0, 0, width, height);

    if (!history || history.length < 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tracking started. Gather more points.', width/2, height/2 + 4);
      return;
    }

    const padding = { top: 10, bottom: 20, left: 10, right: 10 };
    const prices = history.map(h => h.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    let range = maxPrice - minPrice;
    if (range === 0) range = minPrice * 0.1 || 10;

    const getPt = (idx, tPrice) => ({
      x: padding.left + (idx / (history.length - 1)) * (width - padding.left - padding.right),
      y: height - padding.bottom - ((tPrice - minPrice) / range) * (height - padding.top - padding.bottom)
    });

    const points = history.map((h, i) => getPt(i, h.price));

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(40, 130, 240, 0.4)');
    gradient.addColorStop(1, 'rgba(40, 130, 240, 0.0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, height - padding.bottom);
    ctx.lineTo(points[0].x, points[0].y);
    
    for (let i = 0; i < points.length - 1; i++) {
        const cx = (points[i].x + points[i+1].x) / 2;
        ctx.bezierCurveTo(cx, points[i].y, cx, points[i+1].y, points[i+1].x, points[i+1].y);
    }
    
    ctx.lineTo(points[points.length-1].x, height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
        const cx = (points[i].x + points[i+1].x) / 2;
        ctx.bezierCurveTo(cx, points[i].y, cx, points[i+1].y, points[i+1].x, points[i+1].y);
    }
    ctx.strokeStyle = '#2882f0';
    ctx.lineWidth = 3;
    ctx.stroke();

    const lastPt = points[points.length-1];
    ctx.beginPath();
    ctx.arc(lastPt.x, lastPt.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2882f0';
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('₹' + maxPrice, width - padding.right, padding.top + 8);
    ctx.fillText('₹' + minPrice, width - padding.right, height - padding.bottom + 14);
  }

  // To draw correctly based on computed layout, we wait for a tiny frame render
  const safeDraw = (history) => setTimeout(() => drawBeautifulChart(canvas, history), 50);

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentTab = tabs[0];
    if (!currentTab || !currentTab.url.includes('flipkart.com')) {
      statusMessage.textContent = 'Please open a Flipkart product page.';
      document.querySelector('.spinner').style.display = 'none';
      return;
    }

    const url = new URL(currentTab.url);
    const pid = url.searchParams.get('pid');

    if (!pid) {
      statusMessage.textContent = 'Product ID not detected. Open a single product page.';
      document.querySelector('.spinner').style.display = 'none';
      return;
    }

    chrome.storage.local.get([pid], (result) => {
      const productData = result[pid];
      
      if (!productData) {
        statusMessage.textContent = 'Analyzing page... no data yet. Use the auto-popup on the page.';
        return;
      }

      statusContainer.classList.add('hidden');
      productContainer.classList.remove('hidden');

      productTitle.textContent = productData.title;
      productTitle.title = productData.title;
      
      const currentPrice = productData.history.length > 0 ? productData.history[productData.history.length - 1].price : 0;
      currentPriceVal.textContent = currentPrice.toLocaleString('en-IN');
      
      if (productData.targetPrice) {
        targetPriceInput.value = productData.targetPrice;
      }

      safeDraw(productData.history);

      saveTargetBtn.addEventListener('click', () => {
        const val = parseInt(targetPriceInput.value, 10);
        if (isNaN(val) || val <= 0) {
          targetStatus.textContent = 'Enter a valid threshold!';
          targetStatus.style.color = '#ff5252';
          return;
        }

        productData.targetPrice = val;
        chrome.storage.local.set({ [pid]: productData }, () => {
          targetStatus.textContent = 'Alert set successfully!';
          targetStatus.style.color = '#00e676';
          setTimeout(() => targetStatus.textContent = '', 3000);
        });
      });
    });
  });
});
