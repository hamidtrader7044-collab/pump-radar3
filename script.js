async function fetchTokens() {
  try {
    // آدرس درست: pairs/solana
    const res = await fetch("https://api.dexscreener.com/latest/dex/pairs/solana");
    const data = await res.json();
    const pairs = data.pairs || [];

    const tbody = document.querySelector("#tokens tbody");
    tbody.innerHTML = "";

    // فیلترها: مارکت‌کپ 100k-500k، لیکوییدیتی ≥110k، رشد 1h ≥5%، سن ≥6h
    const filtered = pairs.filter(p => {
      const mc  = Number(p.fdv || 0);
      const liq = Number(p.liquidity?.usd || 0);
      const h1  = Number(p.priceChange?.h1 || 0);   // رشد ۱ ساعته
      const age = Number(p.pairAge || 0);           // سن بر حسب ساعت (اگر موجود باشد)
      return h1 >= 5 && mc >= 100000 && mc <= 500000 && liq >= 110000 && age >= 6;
    });

    // نمایش نتایج
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6">فعلاً چیزی با این فیلترها پیدا نشد.</td></tr>`;
      return;
    }

    filtered.forEach(p => {
      const name   = p.baseToken?.name || p.pairName || "Unknown";
      const price  = p.priceUsd ? Number(p.priceUsd) : null;
      const mc     = p.fdv ? Number(p.fdv) : null;
      const liq    = p.liquidity?.usd ? Number(p.liquidity.usd) : null;
      const m5     = Number(p.priceChange?.m5 || 0);
      const addr   = p.baseToken?.address || "";
      const sol    = addr ? `https://solscan.io/token/${addr}` : "#";

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${name}</td>
        <td>${price !== null ? "$" + price.toLocaleString() : "-"}</td>
        <td>${mc !== null ? "$" + mc.toLocaleString() : "-"}</td>
        <td>${liq !== null ? "$" + liq.toLocaleString() : "-"}</td>
        <td>${m5}%</td>
        <td><a href="${sol}" target="_blank">${addr ? addr.slice(0,6) + "..." : "-"}</a></td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("❌ خطا در گرفتن دیتا:", err);
    const tbody = document.querySelector("#tokens tbody");
    tbody.innerHTML = `<tr><td colspan="6">خطا در دریافت داده‌ها</td></tr>`;
  }
}

fetchTokens();
setInterval(fetchTokens, 30000); // هر ۳۰ ثانیه آپدیت
