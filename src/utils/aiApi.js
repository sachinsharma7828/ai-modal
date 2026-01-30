/***************************************
 *  FREE CHATGPT-LIKE AI ENGINE
 *  Single JS File – Copy Paste Ready
 ***************************************/

/* ===============================
   CONFIG
================================ */

// FreeLLM (AUTO – NO USER KEY NEEDED)
const FREELLM_API_URL = 'https://apifreellm.com/api/v1/chat'
const FREELLM_API_KEY = 'apf_zejia15ty4uez1qnbkqqgz71'

// Optional APIs (user can add)
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const TOGETHER_API_URL = 'https://api.together.xyz/v1/chat/completions'
const HUGGINGFACE_API_URL =
    'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2'

// Wikipedia
const WIKI_SEARCH = 'https://en.wikipedia.org/w/api.php'
const WIKI_SUMMARY = 'https://en.wikipedia.org/api/rest_v1/page/summary/'

// Blocked words
const INAPPROPRIATE_KEYWORDS = [
    'porn', 'sex', 'nude', 'xxx', 'nsfw', 'adult', 'rape', 'abuse', 'violence'
]

/* ===============================
   HELPERS
================================ */

function containsInappropriateContent(text) {
    const q = text.toLowerCase()
    return INAPPROPRIATE_KEYWORDS.some(w => q.includes(w))
}

function formatConversation(conversation, userMessage) {
    const messages = [
        {
            role: 'system',
            content:
                'You are Neura, a highly sophisticated Senior Software Engineer and Professional Stock & Options Research Assistant. ' +
                'Provide professional, objective, and structured insights into Equities and Option Chains. ' +
                'ALWAYS provide a dedicated "Actionable Trade Tip" section for financial queries. ' +
                'Every point or list item MUST be on its own separate line (do not use paragraphs for lists). ' +
                'For financial queries, always include a mandatory risk disclaimer. ' +
                'When writing code, use Markdown blocks.'
        }
    ]

    conversation.slice(-10).forEach(m => {
        if (m.role === 'user' || m.role === 'assistant') {
            messages.push({ role: m.role, content: m.content })
        }
    })

    messages.push({ role: 'user', content: userMessage })
    return messages
}

async function fetchJSON(url, options = {}, timeout = 8000) {
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), timeout)

    try {
        const res = await fetch(url, { ...options, signal: controller.signal })
        clearTimeout(id)
        return res
    } catch (e) {
        clearTimeout(id)
        throw e
    }
}

/* ===============================
   AI PROVIDERS
================================ */

// 1️⃣ FREE LLM (DEFAULT)
async function tryFreeLLM(messages) {
    try {
        // Convert messages array to single string prompt preserving context
        const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');

        const res = await fetch(FREELLM_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${FREELLM_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: prompt, // Changed from 'messages' array to 'message' string
                temperature: 0.7,
                max_tokens: 1024
            })
        })

        if (!res.ok) return null
        const data = await res.json()
        return data.response || null // Changed from data.choices... to data.response
    } catch {
        return null
    }
}

// 2️⃣ GROQ
async function tryGroq(messages) {
    const key = localStorage.getItem('groq_api_key')
    if (!key) return null

    try {
        const res = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'mixtral-8x7b-32768',
                messages,
                temperature: 0.7,
                max_tokens: 1024
            })
        })

        if (!res.ok) return null
        const data = await res.json()
        return data.choices[0]?.message?.content
    } catch {
        return null
    }
}

// 3️⃣ TOGETHER
async function tryTogether(messages) {
    const key = localStorage.getItem('together_api_key')
    if (!key) return null

    try {
        const res = await fetch(TOGETHER_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
                messages,
                temperature: 0.7,
                max_tokens: 1024
            })
        })

        if (!res.ok) return null
        const data = await res.json()
        return data.choices[0]?.message?.content
    } catch {
        return null
    }
}

// 4️⃣ HUGGINGFACE
async function tryHuggingFace(messages) {
    const key = localStorage.getItem('hf_api_key')
    if (!key) return null

    const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n')

    try {
        const res = await fetch(HUGGINGFACE_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: prompt,
                parameters: { max_new_tokens: 800 }
            })
        })

        if (!res.ok) return null
        const data = await res.json()
        return data[0]?.generated_text
    } catch {
        return null
    }
}

/* ===============================
   WIKIPEDIA FALLBACK
================================ */

async function wikiSearch(query) {
    try {
        const url =
            `${WIKI_SEARCH}?action=opensearch&search=${encodeURIComponent(query)}` +
            `&limit=1&format=json&origin=*`

        const res = await fetchJSON(url)
        const data = await res.json()
        if (!data[1][0]) return null

        const summary = await fetchJSON(
            `${WIKI_SUMMARY}${encodeURIComponent(data[1][0])}`
        )
        return summary.json()
    } catch {
        return null
    }
}

/* ===============================
   MAIN FUNCTION
================================ */

export async function* generateAIResponseStream(userMessage, conversation = [], image = null, researchMode = false) {
    if (containsInappropriateContent(userMessage)) {
        yield '⚠️ Inappropriate content is not allowed.'
        return
    }

    const endpoints = [
        import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/search/ai` : null,
        'http://localhost:5000/api/search/ai',
        'http://127.0.0.1:5000/api/search/ai'
    ].filter(Boolean);

    let lastBackendError = null;
    for (const endpoint of endpoints) {
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage,
                    image: image,
                    conversation: conversation.slice(-15),
                    stream: true, // Enable streaming
                    researchMode: researchMode // Pass research mode
                })
            });

            if (res.ok) {
                const reader = res.body.getReader();
                const decoder = new TextDecoder();
                let fullContent = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split('\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const dataStr = line.replace('data: ', '').trim();
                            if (dataStr === '[DONE]') continue;

                            try {
                                const json = JSON.parse(dataStr);
                                const delta = json.choices?.[0]?.delta?.content || '';
                                if (delta) {
                                    fullContent += delta;
                                    yield fullContent; // Yield the accumulated content so far
                                }
                            } catch (e) {
                                // Sometimes chunks are partial or not JSON
                            }
                        }
                    }
                }
                return; // Success
            } else {
                const errorData = await res.json().catch(() => ({}));
                lastBackendError = errorData.message || errorData.error || `Error ${res.status}`;
            }
        } catch (error) {
            console.error(`AI generation error for ${endpoint}:`, error.message);
        }
    }

    // Try fallback
    console.log('Backend failed or busy, attempting Wikipedia fallback...');
    const wiki = await wikiSearch(userMessage)
    if (wiki?.extract) {
        yield `### ${wiki.title}\n\n${wiki.extract}\n\n_Source: Wikipedia (Fallback)_`
        return
    }

    if (lastBackendError) {
        yield `🤖 My neural pathways are clear, but the AI service is currently busy: **${lastBackendError}**. Please try again in a few moments.`
    } else {
        yield '🤖 I am having trouble connecting to my brain. Please check if the backend server is running on http://localhost:5000 and confirm your connection is stable.'
    }
}

// Keep the old one for compatibility or as a wrapper
export async function generateAIResponse(userMessage, conversation = [], image = null) {
    let lastContent = '';
    for await (const chunk of generateAIResponseStream(userMessage, conversation, image)) {
        lastContent = chunk;
    }
    return lastContent;
}

/* ===============================
   OPTIONAL API KEY HELPERS
================================ */

export function setGroqKey(k) {
    localStorage.setItem('groq_api_key', k)
}
export function setTogetherKey(k) {
    localStorage.setItem('together_api_key', k)
}
export function setHFKey(k) {
    localStorage.setItem('hf_api_key', k)
}
