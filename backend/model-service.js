/**
 * Service to handle communication with the sign language detection API
 */

// API configuration
const API_URL = 'http://localhost:5000'; // Change this to your deployed API URL in production
const API_TIMEOUT = 10000; // Timeout in ms for API requests

// Flag to track if we're using dummy mode (when actual models aren't available)
let isDummyMode = false;

/**
 * Helper function to add a timeout to fetch requests
 * @param {Promise} fetchPromise - The fetch promise
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise} A promise that rejects after timeout
 */
function fetchWithTimeout(fetchPromise, timeout = API_TIMEOUT) {
    return Promise.race([
        fetchPromise,
        new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timed out')), timeout)
        )
    ]);
}

/**
 * Checks if the API is running and models are loaded
 * @returns {Promise<Object>} Health check response
 */
async function checkApiHealth() {
    try {
        const response = await fetchWithTimeout(fetch(`${API_URL}/health`));
        if (!response.ok) {
            throw new Error(`API health check failed: ${response.status}`);
        }
        const data = await response.json();
        
        // Update dummy mode flag
        isDummyMode = data.dummy_mode === true;
        if (isDummyMode) {
            console.warn('Warning: Running in dummy mode - actual sign detection is not available');
        }
        
        return data;
    } catch (error) {
        console.error('Error checking API health:', error);
        throw error;
    }
}

/**
 * Sends a single image frame for sign detection
 * 
 * @param {Blob} imageBlob - The image blob to be processed
 * @param {string} language - The language for detection ('arabic' or 'english')
 * @returns {Promise<Object>} Detection results
 */
async function detectSign(imageBlob, language = 'arabic') {
    try {
        const formData = new FormData();
        formData.append('file', imageBlob, 'frame.jpg');
        formData.append('language', language);

        const response = await fetchWithTimeout(
            fetch(`${API_URL}/detect`, {
                method: 'POST',
                body: formData
            })
        );

        if (!response.ok) {
            let errorMessage = `API error: ${response.status}`;
            try {
                const errorData = await response.json();
                if (errorData && errorData.error) {
                    errorMessage = errorData.error;
                }
            } catch (e) {
                // If we can't parse JSON, use the default error
            }
            throw new Error(errorMessage);
        }

        const result = await response.json();
        
        // Add warning if in dummy mode
        if (isDummyMode && !result.isDummy) {
            result.isDummy = true;
            console.warn('Warning: Using dummy detection results (models not available)');
        }
        
        return result;
    } catch (error) {
        console.error('Error detecting sign:', error);
        // Return a structured error to make it easier to handle in the UI
        return { 
            success: false, 
            error: error.message || "Error connecting to sign detection service" 
        };
    }
}

/**
 * Captures a frame from video element and converts it to blob
 * 
 * @param {HTMLVideoElement} videoElement - The video element to capture from
 * @returns {Promise<Blob>} Image blob
 */
async function captureFrame(videoElement) {
    return new Promise((resolve, reject) => {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = videoElement.videoWidth;
            canvas.height = videoElement.videoHeight;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
            
            canvas.toBlob(blob => {
                resolve(blob);
            }, 'image/jpeg', 0.8);
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Continuous detection from video stream
 * 
 * @param {HTMLVideoElement} videoElement - The video element with active stream
 * @param {Function} resultCallback - Callback function to receive detection results
 * @param {string} language - The language for detection ('arabic' or 'english')
 * @param {number} interval - Detection interval in ms
 * @returns {Function} Function to stop continuous detection
 */
function startContinuousDetection(videoElement, resultCallback, language = 'arabic', interval = 2000) {
    let isRunning = true;
    let retryCount = 0;
    const MAX_RETRIES = 3;
    
    async function detectionLoop() {
        if (!isRunning) return;
        
        try {
            const blob = await captureFrame(videoElement);
            const result = await detectSign(blob, language);
            
            if (result.success === false) {
                // This is a formatted error from detectSign
                retryCount++;
                if (retryCount > MAX_RETRIES) {
                    resultCallback({ 
                        error: `Service unavailable after ${MAX_RETRIES} attempts: ${result.error}` 
                    });
                    return; // Stop trying after max retries
                } else {
                    console.warn(`Detection attempt failed (${retryCount}/${MAX_RETRIES}). Retrying...`);
                }
            } else {
                // Success - reset retry counter
                retryCount = 0;
                resultCallback(result);
            }
        } catch (error) {
            console.error('Error in continuous detection:', error);
            resultCallback({ error: error.message });
        }
        
        // Schedule next detection
        setTimeout(detectionLoop, interval);
    }
    
    // Start the detection loop
    detectionLoop();
    
    // Return function to stop detection
    return () => {
        isRunning = false;
    };
}

// Export all functions
export {
    checkApiHealth,
    detectSign,
    captureFrame,
    startContinuousDetection
};