class ChatWidget {
  constructor() {
    this.isOpen = false;
    this.messages = [];
    this.storageKey = "chat-widget-history";

    this.init();
    this.loadChatHistory();
    this.bindEvents();
  }

  init() {
    this.chatFab = document.getElementById("chat-fab");
    this.chatWindow = document.getElementById("chat-window");
    this.chatMessages = document.getElementById("chat-messages");
    this.chatInput = document.getElementById("chat-input");
    this.sendBtn = document.getElementById("send-btn");
    this.closeBtn = document.getElementById("close-chat");
    this.unreadCount = document.getElementById("unread-count");
  }

  bindEvents() {
    // Toggle chat window
    this.chatFab.addEventListener("click", () => this.toggleChat());

    // Close chat window
    this.closeBtn.addEventListener("click", () => this.closeChat());

    // Send message
    this.sendBtn.addEventListener("click", () => this.sendMessage());

    // Send message on Enter key
    this.chatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Auto-resize input
    this.chatInput.addEventListener("input", () => {
      this.sendBtn.disabled = !this.chatInput.value.trim();
    });

    // Click outside to close (optional)
    document.addEventListener("click", (e) => {
      if (
        this.isOpen &&
        !this.chatWindow.contains(e.target) &&
        !this.chatFab.contains(e.target)
      ) {
        // Uncomment next line if you want to close on outside click
        // this.closeChat();
      }
    });
  }

  toggleChat() {
    if (this.isOpen) {
      this.closeChat();
    } else {
      this.openChat();
    }
  }

  openChat() {
    this.isOpen = true;
    this.chatWindow.classList.remove("hidden");
    this.chatFab.classList.add("active");

    // Show animation
    setTimeout(() => {
      this.chatWindow.classList.add("show");
    }, 10);

    // Focus input
    setTimeout(() => {
      this.chatInput.focus();
    }, 300);

    // Clear unread count
    this.clearUnreadCount();

    // Scroll to bottom
    this.scrollToBottom();
  }

  closeChat() {
    this.isOpen = false;
    this.chatWindow.classList.remove("show");
    this.chatFab.classList.remove("active");

    setTimeout(() => {
      this.chatWindow.classList.add("hidden");
    }, 300);
  }

  sendMessage() {
    const text = this.chatInput.value.trim();
    if (!text) return;

    // Add user message
    this.addMessage({
      text: text,
      isUser: true,
      timestamp: new Date().toISOString(),
    });

    // Clear input
    this.chatInput.value = "";
    this.sendBtn.disabled = true;

    // Auto-reply (simulate bot response)
    setTimeout(() => {
      this.simulateBotResponse(text);
    }, 1000);
  }

  addMessage(messageData) {
    this.messages.push(messageData);
    this.saveChatHistory();
    this.renderMessage(messageData);
    this.scrollToBottom();
  }

  renderMessage(messageData) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message");
    messageDiv.classList.add(
      messageData.isUser ? "user-message" : "bot-message",
    );

    const timestamp = new Date(messageData.timestamp);
    const timeString = timestamp.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    messageDiv.innerHTML = `
            <div class="message-content">
                ${this.escapeHtml(messageData.text)}
            </div>
            <div class="message-time">${timeString}</div>
        `;

    this.chatMessages.appendChild(messageDiv);
  }

  simulateBotResponse(userText) {
    const responses = [
      "Cảm ơn bạn đã liên hệ! Tôi sẽ hỗ trợ bạn ngay.",
      "Tôi đã ghi nhận yêu cầu của bạn. Vui lòng chờ trong giây lát.",
      "Để tôi kiểm tra thông tin và phản hồi bạn sớm nhất có thể.",
      "Bạn có thể cung cấp thêm chi tiết về vấn đề này không?",
      "Tôi hiểu vấn đề của bạn. Hãy để tôi tìm giải pháp tốt nhất.",
    ];

    const randomResponse =
      responses[Math.floor(Math.random() * responses.length)];

    this.addMessage({
      text: randomResponse,
      isUser: false,
      timestamp: new Date().toISOString(),
    });

    // Update unread count if chat is closed
    if (!this.isOpen) {
      this.incrementUnreadCount();
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }, 100);
  }

  loadChatHistory() {
    try {
      const savedHistory = localStorage.getItem(this.storageKey);
      if (savedHistory) {
        this.messages = JSON.parse(savedHistory);

        // Clear existing messages (except welcome message)
        this.chatMessages.innerHTML = "";

        // Add welcome message
        const welcomeMessage = {
          text: "Xin chào! Tôi có thể giúp gì cho bạn?",
          isUser: false,
          timestamp: new Date().toISOString(),
        };

        if (this.messages.length === 0) {
          this.addMessage(welcomeMessage);
        } else {
          // Render welcome message first
          this.renderMessage(welcomeMessage);

          // Then render saved messages
          this.messages.forEach((message) => {
            this.renderMessage(message);
          });

          this.scrollToBottom();
        }
      }
    } catch (error) {
      console.error("Lỗi khi load lịch sử chat:", error);
    }
  }

  saveChatHistory() {
    try {
      // Only save last 50 messages to avoid storage limit
      const messagesToSave = this.messages.slice(-50);
      localStorage.setItem(this.storageKey, JSON.stringify(messagesToSave));
    } catch (error) {
      console.error("Lỗi khi lưu lịch sử chat:", error);
    }
  }

  clearChatHistory() {
    this.messages = [];
    localStorage.removeItem(this.storageKey);
    this.chatMessages.innerHTML = "";

    // Re-add welcome message
    this.addMessage({
      text: "Xin chào! Tôi có thể giúp gì cho bạn?",
      isUser: false,
      timestamp: new Date().toISOString(),
    });
  }

  incrementUnreadCount() {
    const currentCount = parseInt(this.unreadCount.textContent) || 0;
    const newCount = currentCount + 1;
    this.unreadCount.textContent = newCount;
    this.unreadCount.classList.add("show");
  }

  clearUnreadCount() {
    this.unreadCount.textContent = "0";
    this.unreadCount.classList.remove("show");
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize chat widget when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.chatWidget = new ChatWidget();
});

// Public API for external usage
window.ChatWidgetAPI = {
  open: () => window.chatWidget?.openChat(),
  close: () => window.chatWidget?.closeChat(),
  sendMessage: (text) => {
    if (window.chatWidget && text?.trim()) {
      window.chatWidget.chatInput.value = text;
      window.chatWidget.sendMessage();
    }
  },
  clearHistory: () => window.chatWidget?.clearChatHistory(),
  addMessage: (text, isUser = false) => {
    if (window.chatWidget && text?.trim()) {
      window.chatWidget.addMessage({
        text: text,
        isUser: isUser,
        timestamp: new Date().toISOString(),
      });
    }
  },
};
