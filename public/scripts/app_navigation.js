/**
 * Application Navigation and User Interface Enhancements
 * This file contains functions for navigation between application sections
 * and user interface improvements.
 */

// Wait for the document to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('App navigation script loaded');
    
    // Set up main menu navigation buttons
    setupMainMenuNavigation();
    
    // Set up voice app user interface
    setupVoiceAppUI();
    
    // Set up app detection features
    setupAppDetection();
});

/**
 * Sets up the main menu navigation buttons
 */
function setupMainMenuNavigation() {
    // Main try now button - redirect to app page
    const mainTryNowBtn = document.querySelector('.text-box .btn-custom');
    if (mainTryNowBtn) {
        mainTryNowBtn.addEventListener('click', () => {
            showApp();
            // Auto start detection after opening the app
            setTimeout(() => {
                const startButton = document.getElementById('start-button');
                if (startButton && !startButton.disabled) {
                    startButton.click();
                }
            }, 1000);
        });
    }
    
    // Video to text button - redirect to detection app
    const videoToTextBtn = document.getElementById('video-to-text-btn');
    if (videoToTextBtn) {
        videoToTextBtn.addEventListener('click', () => {
            showApp();
            // Auto start detection after opening the app
            setTimeout(() => {
                const startButton = document.getElementById('start-button');
                if (startButton && !startButton.disabled) {
                    startButton.click();
                }
            }, 1000);
        });
    }
    
    // Sign language translation button - redirect to voice app
    const signTranslationBtn = document.getElementById('sign-translation-btn');
    if (signTranslationBtn) {
        signTranslationBtn.addEventListener('click', () => {
            showVoiceApp();
        });
    }
}

/**
 * Sets up the voice app user interface
 */
function setupVoiceAppUI() {
    // Input option buttons for voice app
    const keyboardInputOption = document.querySelector('.input-option:first-child');
    const voiceInputOption = document.querySelector('.input-option:last-child');
    
    if (keyboardInputOption) {
        keyboardInputOption.addEventListener('click', () => {
            showKeyboard();
        });
    }
    
    if (voiceInputOption) {
        voiceInputOption.addEventListener('click', () => {
            showVoiceInput();
        });
    }
    
    // Setup text input with Enter key support
    const textInput = document.getElementById('text-input');
    if (textInput) {
        textInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                submitText();
            }
        });
    }
    
    // Submit button for text input
    const textSubmitBtn = document.getElementById('text-submit');
    if (textSubmitBtn) {
        textSubmitBtn.addEventListener('click', submitText);
    }
    
    // Voice app action buttons
    const resetVoiceBtn = document.querySelector('.action-button.reset-button');
    const deleteLastBtn = document.querySelector('.action-button.delete-button');
    
    if (resetVoiceBtn) {
        resetVoiceBtn.addEventListener('click', resetVoiceText);
    }
    
    if (deleteLastBtn) {
        deleteLastBtn.addEventListener('click', deleteLastVoiceLetter);
    }
    
    // Voice input microphone button
    const micButton = document.getElementById('mic-button');
    if (micButton) {
        micButton.addEventListener('click', toggleVoiceRecognition);
    }
}

/**
 * Sets up the app detection features
 */
function setupAppDetection() {
    // Detection app buttons
    const startButton = document.getElementById('start-button');
    const stopButton = document.getElementById('stop-button');
    const resetButton = document.getElementById('reset-button');
    const readButton = document.getElementById('read-button');
    const translateButton = document.getElementById('translate-button');
    const deleteButton = document.getElementById('delete-button');
    
    if (startButton) {
        startButton.addEventListener('click', startDetection);
    }
    
    if (stopButton) {
        stopButton.addEventListener('click', stopDetection);
    }
    
    if (resetButton) {
        resetButton.addEventListener('click', resetDetection);
    }
    
    if (readButton) {
        readButton.addEventListener('click', readSentence);
    }
    
    if (translateButton) {
        translateButton.addEventListener('click', translateSentence);
    }
    
    if (deleteButton) {
        deleteButton.addEventListener('click', deleteLastLetter);
    }
}