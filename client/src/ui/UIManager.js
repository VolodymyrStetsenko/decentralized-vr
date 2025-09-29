/**
 * UIManager - Handles user interface interactions
 * 
 * @author Volodymyr Stetsenko
 */

export class UIManager {
    constructor() {
        this.statusElement = null;
        this.uiContainer = null;
        this.isInitialized = false;
    }

    async init() {
        console.log('Initializing UI Manager...');
        
        this.statusElement = document.getElementById('status');
        this.uiContainer = document.getElementById('ui');
        
        if (!this.statusElement || !this.uiContainer) {
            throw new Error('Required UI elements not found');
        }
        
        this.setupEventListeners();
        this.isInitialized = true;
        
        console.log('UI Manager initialized');
    }

    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });
        
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            this.handleKeyboard(event);
        });
    }

    setStatus(message) {
        if (this.statusElement) {
            this.statusElement.textContent = message;
            console.log('Status:', message);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4CAF50' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    enableButton(buttonId) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = false;
        }
    }

    disableButton(buttonId) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = true;
        }
    }

    showRoomDialog() {
        return new Promise((resolve) => {
            const dialog = document.createElement('div');
            dialog.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.8);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 2000;
            `;
            
            const content = document.createElement('div');
            content.style.cssText = `
                background: white;
                padding: 30px;
                border-radius: 10px;
                color: black;
                max-width: 400px;
                width: 90%;
            `;
            
            content.innerHTML = `
                <h3>Join Room</h3>
                <p>Enter room ID to join:</p>
                <input type="text" id="roomIdInput" placeholder="Room ID" style="width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ccc; border-radius: 5px;">
                <div style="text-align: right; margin-top: 20px;">
                    <button id="cancelBtn" style="margin-right: 10px; padding: 10px 20px; background: #ccc; border: none; border-radius: 5px; cursor: pointer;">Cancel</button>
                    <button id="joinBtn" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Join</button>
                </div>
            `;
            
            dialog.appendChild(content);
            document.body.appendChild(dialog);
            
            const roomIdInput = content.querySelector('#roomIdInput');
            const joinBtn = content.querySelector('#joinBtn');
            const cancelBtn = content.querySelector('#cancelBtn');
            
            roomIdInput.focus();
            
            const cleanup = () => {
                if (dialog.parentNode) {
                    dialog.parentNode.removeChild(dialog);
                }
            };
            
            joinBtn.addEventListener('click', () => {
                const roomId = roomIdInput.value.trim();
                cleanup();
                resolve(roomId || null);
            });
            
            cancelBtn.addEventListener('click', () => {
                cleanup();
                resolve(null);
            });
            
            roomIdInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const roomId = roomIdInput.value.trim();
                    cleanup();
                    resolve(roomId || null);
                }
            });
        });
    }

    showPeerDialog() {
        return new Promise((resolve) => {
            const dialog = document.createElement('div');
            dialog.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.8);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 2000;
            `;
            
            const content = document.createElement('div');
            content.style.cssText = `
                background: white;
                padding: 30px;
                border-radius: 10px;
                color: black;
                max-width: 400px;
                width: 90%;
            `;
            
            content.innerHTML = `
                <h3>Connect to Peer</h3>
                <p>Enter peer ID to connect:</p>
                <input type="text" id="peerIdInput" placeholder="Peer ID" style="width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ccc; border-radius: 5px;">
                <div style="text-align: right; margin-top: 20px;">
                    <button id="cancelBtn" style="margin-right: 10px; padding: 10px 20px; background: #ccc; border: none; border-radius: 5px; cursor: pointer;">Cancel</button>
                    <button id="connectBtn" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Connect</button>
                </div>
            `;
            
            dialog.appendChild(content);
            document.body.appendChild(dialog);
            
            const peerIdInput = content.querySelector('#peerIdInput');
            const connectBtn = content.querySelector('#connectBtn');
            const cancelBtn = content.querySelector('#cancelBtn');
            
            peerIdInput.focus();
            
            const cleanup = () => {
                if (dialog.parentNode) {
                    dialog.parentNode.removeChild(dialog);
                }
            };
            
            connectBtn.addEventListener('click', () => {
                const peerId = peerIdInput.value.trim();
                cleanup();
                resolve(peerId || null);
            });
            
            cancelBtn.addEventListener('click', () => {
                cleanup();
                resolve(null);
            });
            
            peerIdInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const peerId = peerIdInput.value.trim();
                    cleanup();
                    resolve(peerId || null);
                }
            });
        });
    }

    handleKeyboard(event) {
        // Handle keyboard shortcuts
        switch (event.code) {
            case 'KeyV':
                if (event.ctrlKey) {
                    event.preventDefault();
                    document.getElementById('enterVR')?.click();
                }
                break;
                
            case 'KeyC':
                if (event.ctrlKey) {
                    event.preventDefault();
                    document.getElementById('connectPeer')?.click();
                }
                break;
                
            case 'KeyR':
                if (event.ctrlKey) {
                    event.preventDefault();
                    document.getElementById('createRoom')?.click();
                }
                break;
        }
    }

    onWindowResize() {
        // Handle UI resize if needed
        console.log('Window resized');
    }

    updateConnectionStatus(connected, peerCount) {
        const status = connected ? 
            `Connected (${peerCount} peers)` : 
            'Disconnected';
        this.setStatus(status);
    }

    showError(message) {
        this.showNotification(message, 'error');
        console.error(message);
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
        console.log(message);
    }

    dispose() {
        // Clean up UI resources
        console.log('UI Manager disposed');
    }
}

