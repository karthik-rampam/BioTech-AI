const API_BASE = "http://127.0.0.1:8000";

// Student chat
async function* studentChatStream(data) {
    try {
        const res = await fetch(`${API_BASE}/users/student/chat-stream`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            yield decoder.decode(value);
        }
    } catch (error) {
        console.error("Error in studentChatStream:", error);
        throw error;
    }
}

async function studentChat(data) {
    try {
        const res = await fetch(`${API_BASE}/users/student/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.error("Error in studentChat:", error);
        throw error;
    }
}

// Create quiz (teacher)
async function createQuiz(data) {
    try {
        const res = await fetch(`${API_BASE}/quizzes/create`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.error("Error in createQuiz:", error);
        throw error;
    }
}

// AI Generated Quiz
async function generateAIQuestion(data) {
    try {
        const res = await fetch(`${API_BASE}/quizzes/ai-generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.error("Error in generateAIQuestion:", error);
        throw error;
    }
}

async function explainAIAnswer(data) {
    try {
        const res = await fetch(`${API_BASE}/quizzes/ai-explain`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.error("Error in explainAIAnswer:", error);
        throw error;
    }
}

async function generateAIQuizBatch(data) {
    try {
        const res = await fetch(`${API_BASE}/quizzes/ai-generate-batch`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.error("Error in generateAIQuizBatch:", error);
        throw error;
    }
}
