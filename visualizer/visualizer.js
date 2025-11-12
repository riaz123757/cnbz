let selectedCategory = null;
let uploadedImages = [];
let overlays = [];
const fileInput = document.getElementById('file');
const preview = document.getElementById('preview');
const enlarged = document.getElementById('enlarged');
const visualizationArea = document.getElementById('visualizationArea');
const productSidebar = document.getElementById('productSidebar');
const productOptions = document.getElementById('productOptions');
const popup = document.getElementById('popup');

// --- Product Data Structure ---
const productData = {
    Curtains: [
        { id: 1, name: 'Sheer White', path: '../images/visualizer/curtains/sheer.png' },
        { id: 2, name: 'Velvet Blue', path: '../images/visualizer/curtains/velvet.png' },
    ],
    Blinds: [
        { id: 3, name: 'Wood Venetian', path: '../images/visualizer/blinds/wood.png' },
        { id: 4, name: 'Roller Blind', path: '../images/visualizer/blinds/roller.png' },
    ],
    Flooring: [
        { id: 5, name: 'Laminate Dark', path: '../images/visualizer/flooring/laminate.png' },
    ],
    Solar: [
        { id: 6, name: 'Solar Panel', path: '../images/visualizer/solar/panel.png' },
    ],
    Bedding: [
        { id: 7, name: 'Duvet Set', path: '../images/visualizer/bedding/duvet.png' },
    ],
    Rails: [
        { id: 8, name: 'Curtain Rail', path: '../images/visualizer/rails/rail.png' },
    ]
};

// --- Helper function to read a single file using a Promise ---
function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            return reject(new Error("Invalid file or not an image."));
        }
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(new Error("Error reading file."));
        reader.readAsDataURL(file);
    });
}

// --- FILE UPLOAD FIX: Using async/await for guaranteed reading ---
fileInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    preview.innerHTML = '';
    uploadedImages = [];
    
    if (files.length === 0) return;

    for (const file of files) {
        try {
            // Wait for the file to be read successfully
            const imageUrl = await readFileAsDataURL(file);
            
            uploadedImages.push(imageUrl);
            
            const img = document.createElement('img');
            img.src = imageUrl;
            img.alt = Uploaded Image ${uploadedImages.length};

            // Set the function to open the enlarged view when clicked
            img.onclick = () => openEnlarged(imageUrl); 
            
            preview.appendChild(img);
        } catch (error) {
            console.error(error.message);
            // Optionally alert the user if a specific file failed
            // alert(Could not process file: ${file.name}.); 
        }
    }
});

// --- Enlarged view ---
function openEnlarged(src) {
  visualizationArea.style.backgroundImage = url('${src}'); 
  enlarged.style.display = 'flex';
  productSidebar.classList.remove('visible'); 
  clearCategoryButtons();
  clearOverlays();
}

function closeEnlarged() {
  enlarged.style.display = 'none';
  clearOverlays();
  clearCategoryButtons();
  productSidebar.classList.remove('visible');
}

// --- Category selection/Product sidebar control ---
function clearCategoryButtons() {
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
}

function selectCategory(cat, button) {
  selectedCategory = cat;
  
  clearCategoryButtons();
  button.classList.add('active');

  loadProductOptions(cat);
  
  if (enlarged.style.display === 'flex') {
    productSidebar.classList.add('visible');
  }
}

// --- Load product thumbnails into sidebar ---
function loadProductOptions(category) {
    productOptions.innerHTML = '';
    const products = productData[category] || []; 

    if (products.length === 0) {
        productOptions.innerHTML = <p style="color:red; margin-top: 10px;">No products found for ${category}.</p>;
        return;
    }

    products.forEach(product => {
        const img = document.createElement('img');
        img.src = product.path; 
        img.alt = product.name;
        img.className = 'product-thumb';
        img.title = product.name;
        
        img.onclick = () => {
            document.querySelectorAll('.product-thumb').forEach(t => t.classList.remove('selected'));
            img.classList.add('selected');
            
            addOverlay(product.name, product.path, category);
        };
        
        productOptions.appendChild(img);
    });
}

// --- Add draggable image overlay ---
function addOverlay(name, imagePath, category) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay-item';
  overlay.style.backgroundImage = url('${imagePath}');
  
  const areaRect = visualizationArea.getBoundingClientRect();
  overlay.style.left = (areaRect.width / 2) - 125 + 'px'; 
  overlay.style.top = (areaRect.height / 2) - 125 + 'px'; 

  overlay.setAttribute('data-product-name', name);
  overlay.setAttribute('data-category', category);
  
  visualizationArea.appendChild(overlay);
  makeDraggable(overlay);
  overlays.push(overlay);
}

// --- Smooth drag system (unchanged) ---
let activeOverlay = null;
let offsetX, offsetY;
let isDragging = false;

function makeDraggable(el) {
  el.addEventListener('mousedown', e => {
    e.stopPropagation(); 
    isDragging = true;
    activeOverlay = el;
    el.style.transition = 'none';
    
    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });
}

// Global mouse move and up listeners to ensure dragging works outside the overlay boundaries
document.addEventListener('mousemove', e => {
    if (!isDragging || !activeOverlay) return;
    e.preventDefault();
    
    const parentRect = visualizationArea.getBoundingClientRect();
    const newLeft = e.clientX - parentRect.left - offsetX;
    const newTop = e.clientY - parentRect.top - offsetY;

    activeOverlay.style.position = 'absolute';
    activeOverlay.style.left = newLeft + 'px';
    activeOverlay.style.top = newTop + 'px';
});

document.addEventListener('mouseup', () => {
    if (activeOverlay) {
        activeOverlay.style.transition = 'all 0.1s ease';
    }
    isDragging = false;
    activeOverlay = null;
});

// --- Add to cart (unchanged) ---
function addToCart() {
  const currentOverlays = visualizationArea.querySelectorAll('.overlay-item');
  if (currentOverlays.length === 0) {
    alert("Please add at least one product before checking out.");
    return;
  }
  
  let cart = JSON.parse(localStorage.getItem('cbz_cart') || '[]');
  currentOverlays.forEach(o => {
    const name = o.getAttribute('data-product-name');
    const category = o.getAttribute('data-category');
    cart.push({ 
        id: Date.now() + "-" + name, 
        name: ${name} (${category} - Visualizer), 
        price: 0, 
        qty: 1 
    });
  });
  localStorage.setItem('cbz_cart', JSON.stringify(cart));
  popup.style.display = 'flex';
}

// --- Cart popup (unchanged) ---
function goToCart() {
  popup.style.display = 'none';
  window.location.href = '../cart.html'; 
}
function closePopup() { popup.style.display = 'none'; }

// --- Clear overlays only (unchanged) ---
function clearOverlays() {
  visualizationArea.innerHTML = ''; 
  overlays = [];
}