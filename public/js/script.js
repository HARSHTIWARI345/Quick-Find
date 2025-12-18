// Dark Mode Toggle and Query Setter
function setQuery(query) {
  const input = document.querySelector('input[name="q"]');
  if (input) {
    input.value = query;
  }
}

const darkModeToggle = document.getElementById('darkModeToggle');
if (darkModeToggle) {
  darkModeToggle.addEventListener('click', () => {
    // toggle dark class on html
    document.documentElement.classList.toggle('dark');
    
    // save preference to local storage
    if (document.documentElement.classList.contains('dark')) {
      localStorage.setItem('theme', 'dark');
    } else {
      localStorage.setItem('theme', 'light');
    }
  });
}

// Check for saved theme preference on page load
document.addEventListener('DOMContentLoaded', () => {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    // Default is light, so no action needed if theme is 'light' or null
    document.documentElement.classList.remove('dark');
  }
});
// Voice Search Functionality
let recognition = null;
let isListening = false;

function initVoiceSearch() {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = function(event) {
      const transcript = event.results[0][0].transcript;
      document.getElementById('searchInput').value = transcript;
      updateVoiceButton(false);
    };

    recognition.onerror = function(event) {
      console.error('Speech recognition error:', event.error);
      updateVoiceButton(false);
    };

    recognition.onend = function() {
      updateVoiceButton(false);
    };
  }
}

function toggleVoiceSearch() {
  if (!recognition) {
    alert('Speech recognition not supported in your browser. Try Chrome or Edge.');
    return;
  }

  if (isListening) {
    recognition.stop();
    updateVoiceButton(false);
  } else {
    recognition.start();
    updateVoiceButton(true);
  }
}

function updateVoiceButton(listening) {
  isListening = listening;
  const btn = document.getElementById('voiceSearchBtn');
  if (listening) {
    btn.classList.add('text-red-500', 'animate-pulse');
    btn.classList.remove('text-gray-400', 'hover:text-blue-500');
  } else {
    btn.classList.remove('text-red-500', 'animate-pulse');
    btn.classList.add('text-gray-400', 'hover:text-blue-500');
  }
}

// Image Search Functionality
function openImageModal() {
  document.getElementById('imageSearchModal').classList.remove('hidden');
}

function closeImageModal() {
  document.getElementById('imageSearchModal').classList.add('hidden');
  document.getElementById('imageUpload').value = '';
  document.getElementById('searchByImageBtn').disabled = true;
  document.getElementById('searchByImageBtn').classList.add('opacity-50');
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (file && file.type.startsWith('image/')) {
    document.getElementById('searchByImageBtn').disabled = false;
    document.getElementById('searchByImageBtn').classList.remove('opacity-50');
    
    // Preview image (optional)
    const reader = new FileReader();
    reader.onload = function(e) {
      // You can show preview here if needed
    };
    reader.readAsDataURL(file);
  }
}

function searchByImage() {
  const fileInput = document.getElementById('imageUpload');
  const file = fileInput.files[0];
  
  if (file) {
    // For now, we'll use Google Lens-style search by uploading to a service
    // In a real implementation, you'd use Google Vision API or similar
    alert('Image search would be implemented here. This would typically use Google Vision API or reverse image search services.');
    
    // Close modal after search
    closeImageModal();
  }
}

// Drag and drop for images
function setupDragAndDrop() {
  const dropZone = document.getElementById('imageDropZone');
  
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-blue-400', 'bg-blue-50', 'dark:bg-gray-700');
  });
  
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-gray-700');
  });
  
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-blue-400', 'bg-blue-50', 'dark:bg-gray-700');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      document.getElementById('imageUpload').files = files;
      document.getElementById('searchByImageBtn').disabled = false;
      document.getElementById('searchByImageBtn').classList.remove('opacity-50');
    }
  });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Existing dark mode code...
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  // Initialize voice search
  initVoiceSearch();
  
  // Setup image search
  setupDragAndDrop();
  
  // Event listeners
  document.getElementById('voiceSearchBtn').addEventListener('click', toggleVoiceSearch);
  document.getElementById('imageSearchBtn').addEventListener('click', openImageModal);
  document.getElementById('imageUpload').addEventListener('change', handleImageUpload);
  document.getElementById('searchByImageBtn').addEventListener('click', searchByImage);
  
  // Close modal when clicking outside
  document.getElementById('imageSearchModal').addEventListener('click', (e) => {
    if (e.target.id === 'imageSearchModal') {
      closeImageModal();
    }
  });
});

// Set query function (existing)
function setQuery(query) {
  const input = document.querySelector('input[name="q"]');
  if (input) {
    input.value = query;
  }
}