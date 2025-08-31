async function analyze() {
    const api = document.getElementById('api').value.trim();
    const file = document.getElementById('file').files[0];
    const out = document.getElementById('out');
    if (!api) { out.textContent = 'Setează API base URL (din Outputs).'; return; }
    if (!file) { out.textContent = 'Alege un fișier imagine.'; return; }
  
    const contentType = file.type || 'image/jpeg';
  
    try {
      // 1) cere URL presigned
      const presignRes = await fetch(`${api}/upload/presign`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ contentType })
      });
      if (!presignRes.ok) throw new Error(`presign ${presignRes.status}`);
      const presign = await presignRes.json();
  
      // 2) upload direct în S3 folosind URL-ul semnat
      const putRes = await fetch(presign.url, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file
      });
      
  
      // 3) poll rezultatul până devine COMPLETED
      const id = presign.id;
      for (let i = 0; i < 20; i++) {
        const r = await fetch(`${api}/result/${id}`);
        if (r.status === 404) { await new Promise(s => setTimeout(s, 1000)); continue; }
        const data = await r.json();
        if (data.status === 'COMPLETED' && data.labels) {
          const items = data.labels
            .map(x => `${x.Name}: ${x.Confidence}`)
            .join('\n');
          out.textContent = `id: ${id}\nstatus: ${data.status}\n\n${items}`;
          return;
        }
        if (data.status === 'ERROR') { out.textContent = `ERROR: ${data.error || 'Unknown'}`; return; }
        await new Promise(s => setTimeout(s, 1200));
      }
      out.textContent = 'Timeout așteptând analiza.';
    } catch (e) {
      out.textContent = 'Eroare: ' + e.message;
    }
  }
  
  document.getElementById('go').addEventListener('click', analyze);
  