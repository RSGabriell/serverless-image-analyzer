(function () {
  const apiInput = document.getElementById("api");
  const fileInput = document.getElementById("file");
  const goBtn = document.getElementById("go");
  const out = document.getElementById("out");

  if (!apiInput || !fileInput || !goBtn || !out) {
    alert("UI init error: lipsesc elemente din HTML (api/file/go/out).");
    return;
  }

  console.log("UI ready");

  goBtn.addEventListener("click", async () => {
    const apiUrl = apiInput.value.trim();
    const file = fileInput.files[0];

    if (!apiUrl) {
      out.textContent = "Te rog completează API base URL (cu /dev la final).";
      return;
    }
    if (!file) {
      out.textContent = "Alege un fișier imagine.";
      return;
    }

    out.textContent = "Uploading and analyzing...";

    try {
      // 1) presign
      const contentType = file.type || "image/jpeg";
      const presignRes = await fetch(`${apiUrl}/upload/presign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType })
      });
      if (!presignRes.ok) {
        const txt = await presignRes.text();
        throw new Error(`Presign failed (${presignRes.status}): ${txt}`);
      }
      const presign = await presignRes.json();
      console.log("presign:", presign);

      // 2) upload în S3
      const putRes = await fetch(presign.url, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file
      });
      if (!putRes.ok) {
        const txt = await putRes.text();
        throw new Error(`Upload to S3 failed (${putRes.status}): ${txt}`);
      }

      // 3) poll rezultat
      const id = presign.id;
      for (let i = 0; i < 20; i++) {
        const r = await fetch(`${apiUrl}/result/${id}`);
        if (r.status === 404) {
          await new Promise(s => setTimeout(s, 1000));
          continue;
        }
        const data = await r.json();
        if (data.status === "COMPLETED" && data.labels) {
          out.textContent = JSON.stringify(data, null, 2);
          return;
        }
        if (data.status === "ERROR") {
          out.textContent = "ERROR: " + (data.error || "Unknown");
          return;
        }
        await new Promise(s => setTimeout(s, 1200));
      }
      out.textContent = "Timeout așteptând analiza.";
    } catch (err) {
      console.error(err);
      out.textContent = "Error: " + err.message;
    }
  });
})();
