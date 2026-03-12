(function() {
  const url = new URL(window.location.href);
  const pid = url.searchParams.get('pid');
  
  if (!pid) return;

  function extractPrice() {
    const selectors = [
      'div.Nx9bqj.CxhGGd',    
      'div._30jeq3._16Jk6d'   
    ];
    for (let sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        const text = el.innerText || el.textContent;
        const price = parseInt(text.replace(/[^\d]/g, ''), 10);
        if (!isNaN(price) && price > 0) return price;
      }
    }
    const potentialPriceElements = Array.from(document.querySelectorAll('div, span'));
    for (let el of potentialPriceElements) {
      const text = (el.innerText || '').trim();
      if (text.startsWith('₹') && el.children.length === 0) {
        try {
          const style = window.getComputedStyle(el);
          if (parseFloat(style.fontSize) > 20) {
            const matchedNum = text.replace(/[^\d]/g, '');
            if (matchedNum && matchedNum.length > 0) return parseInt(matchedNum, 10);
          }
        } catch(e) {}
      }
    }
    return null;
  }

  function injectPremiumWidget(price, productData) {
      if (document.getElementById('fk-tracker-x-root')) return;

      const host = document.createElement('div');
      host.id = 'fk-tracker-x-root';
      document.body.appendChild(host);

      const shadow = host.attachShadow({ mode: 'closed' });
      
      const style = document.createElement('style');
      style.textContent = `
        :host {
          all: initial;
        }
        .fk-widget {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 340px;
          background: rgba(15, 16, 20, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          box-shadow: 0 24px 48px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255,255,255,0.05) inset;
          font-family: system-ui, -apple-system, sans-serif;
          color: #fff;
          z-index: 2147483647;
          transform: translateY(120%) scale(0.95);
          opacity: 0;
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.6s ease;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .fk-widget.show {
          transform: translateY(0) scale(1);
          opacity: 1;
        }
        .fk-widget.hide {
          transform: translateY(120%) scale(0.95);
          opacity: 0;
        }

        .fk-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background: linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 100%);
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }

        .fk-title {
          font-size: 14px;
          font-weight: 600;
          background: linear-gradient(90deg, #2882f0, #00e5ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .fk-dot {
          width: 8px;
          height: 8px;
          background: #00e5ff;
          border-radius: 50%;
          box-shadow: 0 0 10px #00e5ff;
        }

        .fk-close {
          background: none;
          border: none;
          color: rgba(255,255,255,0.4);
          font-size: 26px;
          cursor: pointer;
          transition: color 0.2s;
          padding: 0;
          line-height: 0.5;
        }
        .fk-close:hover {
          color: #fff;
        }

        .fk-body {
          padding: 20px;
        }

        .fk-price-row {
          display: flex;
          flex-direction: column;
          margin-bottom: 20px;
        }

        .fk-current-label {
          font-size: 11px;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 6px;
          font-weight: 600;
        }

        .fk-price {
          font-size: 36px;
          font-weight: 700;
          color: #fff;
          line-height: 1;
          text-shadow: 0 0 30px rgba(40, 130, 240, 0.4);
        }

        .fk-chart-container {
          height: 120px;
          width: 100%;
          margin-bottom: 24px;
          position: relative;
          background: rgba(0,0,0,0.2);
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.04);
          overflow: hidden;
        }

        canvas {
          width: 100%;
          height: 100%;
          display: block;
        }

        .fk-target-control {
          background: rgba(0,0,0,0.4);
          border-radius: 12px;
          padding: 4px;
          display: flex;
          border: 1px solid rgba(255,255,255,0.08);
          position: relative;
          align-items: center;
        }
        .fk-target-control:focus-within {
          border-color: rgba(40, 130, 240, 0.5);
          box-shadow: 0 0 0 3px rgba(40, 130, 240, 0.1);
        }

        .fk-currency {
          color: rgba(255,255,255,0.4);
          padding-left: 14px;
          font-weight: 500;
        }

        .fk-input {
          background: transparent;
          border: none;
          color: #fff;
          padding: 12px 10px;
          font-size: 15px;
          width: 100%;
          outline: none;
          font-family: inherit;
        }
        .fk-input::placeholder {
          color: rgba(255,255,255,0.2);
        }

        .fk-btn {
          background: linear-gradient(135deg, #2882f0 0%, #0056b3 100%);
          color: #fff;
          border: none;
          border-radius: 10px;
          padding: 0 16px;
          height: 38px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(40, 130, 240, 0.3);
          margin-right: 2px;
        }
        .fk-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(40, 130, 240, 0.4);
        }

        .fk-status {
          font-size: 13px;
          margin-top: 12px;
          text-align: center;
          min-height: 15px;
          transition: opacity 0.3s;
        }
      `;
      
      const container = document.createElement('div');
      container.className = 'fk-widget';
      const targetVal = productData.targetPrice ? productData.targetPrice : '';
      
      container.innerHTML = `
        <div class="fk-header">
          <div class="fk-title"><div class="fk-dot"></div> Price Tracker</div>
          <button class="fk-close">&times;</button>
        </div>
        <div class="fk-body">
          <div class="fk-price-row">
            <span class="fk-current-label">Current Deal</span>
            <span class="fk-price">₹${price.toLocaleString('en-IN')}</span>
          </div>
          <div class="fk-chart-container">
            <canvas id="fk-canvas"></canvas>
          </div>
          <div class="fk-target-control">
            <span class="fk-currency">₹</span>
            <input type="number" id="fk-target" class="fk-input" placeholder="Alert threshold..." value="${targetVal}">
            <button class="fk-btn" id="fk-save">Set Alert</button>
          </div>
          <div class="fk-status" id="fk-status"></div>
        </div>
      `;

      shadow.appendChild(style);
      shadow.appendChild(container);

      // Setup logic
      const closeBtn = shadow.querySelector('.fk-close');
      closeBtn.onclick = () => {
        container.classList.remove('show');
        container.classList.add('hide');
        setTimeout(() => host.remove(), 600);
      };

      const canvas = shadow.querySelector('#fk-canvas');
      drawBeautifulChart(canvas, productData.history);

      const saveBtn = shadow.querySelector('#fk-save');
      const targetInput = shadow.querySelector('#fk-target');
      const statusDiv = shadow.querySelector('#fk-status');

      saveBtn.onclick = () => {
        const val = parseInt(targetInput.value, 10);
        if (isNaN(val) || val <= 0) {
          statusDiv.textContent = 'Enter a valid amount!';
          statusDiv.style.color = '#ff5252';
          return;
        }
        
        // Update local storage directly to keep target synced
        chrome.storage.local.get([pid], (result) => {
           let updatedData = result[pid];
           if (updatedData) {
              updatedData.targetPrice = val;
              chrome.storage.local.set({[pid]: updatedData}, () => {
                 statusDiv.textContent = 'Alert saved!';
                 statusDiv.style.color = '#00e676';
                 setTimeout(() => statusDiv.textContent = '', 3000);
              });
           }
        });
      };

      // small delay to trigger slide-in transition
      setTimeout(() => container.classList.add('show'), 100);
  }

  function drawBeautifulChart(canvas, history) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Defer slightly so bounding rect captures CSS dimensions correctly
    setTimeout(() => {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0) return; // Hidden or not rendered
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        const width = rect.width;
        const height = rect.height;

        ctx.clearRect(0, 0, width, height);

        if (!history || history.length < 2) {
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.font = '12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Gathering price history...', width/2, height/2 + 4);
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
    }, 50);
  }

  function scrapePage() {
    const price = extractPrice();
    const titleEl = document.querySelector('span.VU-ZEz') || document.querySelector('span.B_NuCI') || document.querySelector('h1 span');
    const title = titleEl ? (titleEl.innerText || titleEl.textContent).trim() : document.title.split('|')[0].trim();
    
    if (price) {
      chrome.runtime.sendMessage({
        type: 'PRICE_UPDATE',
        payload: {
          pid: pid,
          title: title,
          price: price,
          url: window.location.href.split('?')[0] + '?pid=' + pid,
          timestamp: Date.now()
        }
      }, (response) => {
        if (response && response.productData) {
           injectPremiumWidget(price, response.productData);
        }
      });
    }
  }

  // Delay allows React hydration on Flipkart to finish rendering
  setTimeout(scrapePage, 2500);
})();
