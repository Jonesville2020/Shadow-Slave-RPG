import { CreateMLCEngine } from '@mlc-ai/web-llm';

let engine;

self.onmessage = async event => {
  const { id, context, action } = event.data;
  try {
    if (!engine) {
      engine = await CreateMLCEngine('SmolLM2-360M-Instruct-q4f16_1-MLC', {
        initProgressCallback: report => self.postMessage({ id, type: 'progress', progress: report.progress })
      });
    }
    const response = await engine.chat.completions.create({
      messages: [
        { role: 'system', content: 'Match the player action to one listed choice only if they mean the same thing and have the same outcome. Otherwise return null. Do not invent powers, equipment, or information. Return JSON only: {"choice":0,"explanation":"short reason"}. Choice must be 0, 1, 2, 3, or null.' },
        { role: 'user', content: JSON.stringify({ context, action }) }
      ],
      temperature: 0.1,
      max_tokens: 120,
      response_format: {
        type: 'json_object',
        schema: JSON.stringify({
          type: 'object',
          properties: { choice: { anyOf: [{ type: 'integer', enum: [0, 1, 2, 3] }, { type: 'null' }] }, explanation: { type: 'string' } },
          required: ['choice', 'explanation'],
          additionalProperties: false
        })
      }
    });
    self.postMessage({ id, type: 'result', text: response.choices[0]?.message?.content });
  } catch (error) {
    engine = undefined;
    self.postMessage({ id, type: 'error', message: error instanceof Error ? error.message : 'Unknown model error.' });
  }
};
