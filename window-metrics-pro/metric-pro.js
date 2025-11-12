// --- Elements ---
const arCameraBtn = document.getElementById('arCameraBtn');
const uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
const previewImage = document.getElementById('previewImage');
const photoPreview = document.getElementById('photoPreview');
const measurementDisplay = document.getElementById('measurementDisplay');
const productSelector = document.getElementById('productSelector');
const invoiceSection = document.getElementById('invoiceSection');

const invoiceProduct = document.getElementById('invoiceProduct');
const invoiceWidth = document.getElementById('invoiceWidth');
const invoiceHeight = document.getElementById('invoiceHeight');
const invoiceArea = document.getElementById('invoiceArea');
const invoiceUnitPrice = document.getElementById('invoiceUnitPrice');
const invoiceTotal = document.getElementById('invoiceTotal');

// --- Pricing per square meter ---
const priceTable = {
  Curtains: 250,
  Blinds: 300,
  Rails: 180
};

let measuredWidth = null;
let measuredHeight = null;

// --- AR Camera ---
arCameraBtn.addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    const video = document.createElement("video");
    video.srcObject = stream;
    video.play();

    const modal = document.createElement("div");
    modal.style = "position:fixed;top:0;left:0;width:100%;height:100%;background:#000a;display:flex;align-items:center;justify-content:center;z-index:9999;";
    const box = document.createElement("div");
    box.style = "background:white;padding:10px;border-radius:10px;text-align:center;max-width:90vw;";
    const captureBtn = document.createElement("button");
    captureBtn.textContent = "Capture Photo";
    captureBtn.className = "primary";
    const videoWrap = document.createElement("div");
    videoWrap.style = "max-width:100%;overflow:hidden;border-radius:10px;";
    videoWrap.appendChild(video);
    box.appendChild(videoWrap);
    box.appendChild(captureBtn);
    modal.appendChild(box);
    document.body.appendChild(modal);

    captureBtn.onclick = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoData = canvas.toDataURL("image/jpeg", 0.9);
      stream.getTracks().forEach(track => track.stop());
      modal.remove();

      // Display the photo and simulated measurements
      photoPreview.style.display = "block";
      previewImage.src = photoData;

      // Simulated measurements (placeholder for ARCore/8thWall)
      measuredWidth = (100 + Math.random() * 80).toFixed(1);
      measuredHeight = (90 + Math.random() * 100).toFixed(1);
      measurementDisplay.textContent = Detected size: ${measuredWidth} cm (W) × ${measuredHeight} cm (H);

      productSelector.style.display = "block";
    };
  } catch (error) {
    alert("Camera access denied or unavailable.");
  }
});

// --- Upload Photo ---
uploadPhotoBtn.addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      previewImage.src = ev.target.result;
      photoPreview.style.display = "block";

      measuredWidth = (120 + Math.random() * 50).toFixed(1);
      measuredHeight = (100 + Math.random() * 60).toFixed(1);
      measurementDisplay.textContent = Approximate size: ${measuredWidth} cm (W) × ${measuredHeight} cm (H);
      productSelector.style.display = "block";
    };
    reader.readAsDataURL(file);
  };
  input.click();
});

// --- Product Selection ---
document.querySelectorAll('.productBtn').forEach(btn => {
  btn.addEventListener('click', () => {
    const product = btn.dataset.product;
    if (!measuredWidth || !measuredHeight) {
      alert("Please capture or upload a photo first.");
      return;
    }

    const unitPrice = priceTable[product];
    const area = (measuredWidth / 100) * (measuredHeight / 100);
    const total = (area * unitPrice).toFixed(2);

    invoiceProduct.textContent = product;
    invoiceWidth.textContent = measuredWidth;
    invoiceHeight.textContent = measuredHeight;
    invoiceArea.textContent = area.toFixed(2);
    invoiceUnitPrice.textContent = unitPrice.toFixed(2);
    invoiceTotal.textContent = total;

    invoiceSection.style.display = "block";
  });
});