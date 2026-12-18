import { TRANSCRIPTION } from './transcription';

const recording = { mimeType: 'audio/mp4', base64: 'QUJD' };

describe('TRANSCRIPTION', () => {
  it('sends the recording to Groq as form data', () => {
    const { url, headers, body } = TRANSCRIPTION.groq.build(recording, 'whisper', 'k1');

    expect(url).toContain('api.groq.com');
    expect(headers).toEqual({ Authorization: 'Bearer k1' });
    expect(body).toBeInstanceOf(FormData);
    expect(TRANSCRIPTION.groq.parse('{"text":" Hello there. "}')).toBe('Hello there.');
  });

  it('sends the recording to Gemini as JSON, with the key outside the address', () => {
    const { url, headers, body } = TRANSCRIPTION.gemini.build(recording, 'flash', 'k1');

    expect(url).not.toContain('k1');
    expect(headers['x-goog-api-key']).toBe('k1');
    expect(body).toContain('"inline_data":{"mime_type":"audio/mp4","data":"QUJD"}');
    expect(
      TRANSCRIPTION.gemini.parse('{"candidates":[{"content":{"parts":[{"text":"Hi\\n"}]}}]}'),
    ).toBe('Hi');
    expect(TRANSCRIPTION.gemini.parse('{"candidates":[{"content":{}}]}')).toBe('');
  });
});
