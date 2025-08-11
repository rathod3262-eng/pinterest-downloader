
// assets/js/main.js - frontend logic (demo)
document.addEventListener('DOMContentLoaded', function() {
    const downloadBtn = document.getElementById('download-btn');
    const saveBtn = document.getElementById('save-btn');
    const clearBtn = document.getElementById('clear-btn');
    const pinterestUrl = document.getElementById('pinterest-url');
    const placeholder = document.getElementById('placeholder');
    const imagePreview = document.getElementById('image-preview');
    const videoPreview = document.getElementById('video-preview');
    const actionButtons = document.getElementById('action-buttons');
    const loading = document.getElementById('loading');
    const toast = document.getElementById('toast');
    
    // Sample media for demo (replace with backend endpoints in production)
    const sampleImages = [
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&q=80'
    ];
    
    const sampleVideos = [
        'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
        'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-1232-large.mp4'
    ];
    
    downloadBtn.addEventListener('click', processUrl);
    saveBtn.addEventListener('click', downloadMedia);
    clearBtn.addEventListener('click', clearMedia);
    
    function processUrl() {
        const url = pinterestUrl.value.trim();
        
        if (!url) {
            showToast('Please enter a Pinterest URL');
            return;
        }
        
        if (!url.includes('pinterest.')) {
            showToast('Please enter a valid Pinterest URL');
            return;
        }
        
        // Show loading animation
        loading.style.display = 'flex';
        
        // Simulate processing delay - in production call server endpoint to fetch media
        setTimeout(() => {
            loading.style.display = 'none';
            const isVideo = Math.random() > 0.5;
            
            if (isVideo) {
                const videoUrl = sampleVideos[Math.floor(Math.random() * sampleVideos.length)];
                showVideoPreview(videoUrl);
            } else {
                const imageUrl = sampleImages[Math.floor(Math.random() * sampleImages.length)];
                showImagePreview(imageUrl);
            }
            actionButtons.style.display = 'flex';
        }, 1200);
    }
    
    function showImagePreview(url) {
        placeholder.style.display = 'none';
        videoPreview.style.display = 'none';
        imagePreview.src = url;
        imagePreview.style.display = 'block';
    }
    
    function showVideoPreview(url) {
        placeholder.style.display = 'none';
        imagePreview.style.display = 'none';
        videoPreview.src = url;
        videoPreview.style.display = 'block';
    }
    
    function downloadMedia() {
        // In production: call backend /download-pin/:pinId or proxy URL to trigger download
        showToast('Media download started (demo).');
    }
    
    function clearMedia() {
        pinterestUrl.value = '';
        placeholder.style.display = 'block';
        imagePreview.style.display = 'none';
        videoPreview.style.display = 'none';
        actionButtons.style.display = 'none';
        imagePreview.src = '';
        videoPreview.src = '';
    }
    
    function showToast(message) {
        toast.querySelector('span').textContent = message;
        toast.classList.add('show');
        setTimeout(() => { toast.classList.remove('show'); }, 2500);
    }
});
