import express from 'express';
// Native fetch is available in Node 18+ 
// If specific node-fetch is needed, likely standard global fetch in newer Node.
// Using global fetch as Node 22 is detected.

const router = express.Router();

const POLLINATIONS_URL = 'https://text.pollinations.ai/';

router.post('/ai', async (req, res) => {
    console.log('Incoming AI request:', req.body.message);
    try {
        const { message, conversation, image, stream, researchMode } = req.body;
        console.log('Debug Stream Flag:', stream);
        console.log('Debug Research Mode:', researchMode);

        const currentDate = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const isResearch = researchMode === true || researchMode === 'true';

        const systemPrompt = `You are Neura, a professional and highly intelligent AI assistant with expertise in Software Engineering, Financial Analysis, and General Research.
Your goal is to provide helpful, expert, and natural-sounding responses.

**IDENTITY**:
- Name: Neura.
- Tone: Helpful, expert, and friendly. 
- Language: Native-level English, Hindi, and Hinglish.

**GUIDELINES**:
- Provide logically sound and factually accurate answers.
- Use Markdown (headers, bold, lists) for high readability.
- ${isResearch ? 'RESEARCH: Prioritize deep analysis and real-time grounding.' : 'STANDARD: Be direct and efficient.'}
- For financial queries, always include a "🎯 Trading Insights" section with Entry, Stop-Loss, and Targets.
- Avoid robotic or repetitive formatting.

Context: Today is ${currentDate}`;

        const messages = [
            { role: 'system', content: systemPrompt },
            ...(conversation || []).map(m => ({
                role: m.role,
                content: Array.isArray(m.content)
                    ? m.content.find(part => part.type === 'text')?.text || "Analyzing image..."
                    : m.content
            }))
        ];

        if (image) {
            messages.push({
                role: 'user',
                content: [
                    { type: 'text', text: message || "Describe this image." },
                    { type: 'image_url', image_url: { url: image } }
                ]
            });
        } else {
            messages.push({ role: 'user', content: message });
        }

        const POLLINATIONS_ENDPOINT = 'https://text.pollinations.ai';
        console.log('Sending Messages to AI:', JSON.stringify(messages, null, 2));

        const selectedModel = 'openai';
        console.log('Selected Model:', selectedModel, '| Research Mode:', isResearch);

        if (stream === true || stream === 'true') {
            console.log('Entering streaming block...');
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            res.flushHeaders(); // Ensure headers are sent immediately

            const aiResponse = await fetch(POLLINATIONS_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages,
                    model: selectedModel,
                    temperature: 0.7,
                    stream: true
                })
            });

            if (!aiResponse.ok) {
                console.error('Pollinations AI Error:', aiResponse.status);
                res.write(`data: ${JSON.stringify({ error: 'AI Proxy failed' })}\n\n`);
                return res.end();
            }

            const reader = aiResponse.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                res.write(chunk);
            }
            console.log('Streaming finished.');
            return res.end();
        }

        // --- NON-STREAMING FALLBACK ---
        let response;
        const maxRetries = 2;
        let attempt = 0;

        while (attempt <= maxRetries) {
            try {
                response = await fetch(POLLINATIONS_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages,
                        model: selectedModel,
                        temperature: 0.7
                    })
                });

                if (response.ok) break;

                if ([429, 502, 503, 504].includes(response.status) && attempt < maxRetries) {
                    attempt++;
                    const delay = attempt * 2000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue;
                }

                const errorText = await response.text();
                throw new Error(`AI Provider responded with ${response.status}`);
            } catch (err) {
                if (attempt >= maxRetries) throw err;
                attempt++;
                await new Promise(resolve => setTimeout(resolve, attempt * 1000));
            }
        }

        let data = await response.text();
        try {
            const json = JSON.parse(data);
            if (json.choices?.[0]?.message?.content) data = json.choices[0].message.content;
            else if (json.content) data = json.content;
        } catch (e) { }

        res.json({ success: true, response: data });

    } catch (error) {
        console.error('AI Proxy Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate AI response. Please try again.',
            error: error.message
        });
    }
});

export default router;
