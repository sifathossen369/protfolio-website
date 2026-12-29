import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVCardContent,
  buildWhatsAppUrl,
  generateAssistantReply,
  normalizeWhatsAppNumber,
} from './chatAssistant';
import { DEFAULT_PROFILE, TECH_NODES } from '../data/portfolioData';

test('normalizeWhatsAppNumber converts local 018 BD phone number to 880 international format', () => {
  assert.equal(normalizeWhatsAppNumber('01878998648'), '8801878998648');
  assert.equal(normalizeWhatsAppNumber('+880 1878-998648'), '8801878998648');
});

test('buildWhatsAppUrl builds encoded wa.me deep link', () => {
  const url = buildWhatsAppUrl('01878998648', 'Hello Sifat, let us talk about RAG!');
  assert.equal(
    url,
    'https://wa.me/8801878998648?text=Hello%20Sifat%2C%20let%20us%20talk%20about%20RAG!'
  );
  assert.equal(buildWhatsAppUrl('01878998648', ''), 'https://wa.me/8801878998648');
});

test('buildVCardContent produces valid vCard 3.0 with real contact info', () => {
  const vcf = buildVCardContent(DEFAULT_PROFILE);
  assert.ok(vcf.includes('BEGIN:VCARD'));
  assert.ok(vcf.includes('FN:Md Sifat Hossen'));
  assert.ok(vcf.includes('EMAIL;TYPE=INTERNET:sifathossen957@gmail.com'));
  assert.ok(vcf.includes('TEL;TYPE=CELL,VOICE:+8801878998648'));
  assert.ok(vcf.includes('END:VCARD'));
});

test('generateAssistantReply answers grounded questions on RAG, ML, FDE, and WhatsApp contact', () => {
  const ragReply = generateAssistantReply(
    'Tell me about RAG and LangGraph',
    DEFAULT_PROFILE,
    TECH_NODES
  );
  assert.ok(ragReply.reply.includes('RAG'));
  assert.ok(ragReply.reply.includes('LangGraph'));
  assert.ok(ragReply.reply.includes('Langflow'));

  const mlReply = generateAssistantReply(
    'Do you use Pandas, NumPy, and Scikit-learn?',
    DEFAULT_PROFILE,
    TECH_NODES
  );
  assert.ok(mlReply.reply.includes('Pandas'));
  assert.ok(mlReply.reply.includes('Scikit-learn'));

  const contactReply = generateAssistantReply(
    'How can I contact you on WhatsApp?',
    DEFAULT_PROFILE,
    TECH_NODES
  );
  assert.ok(contactReply.reply.includes('01878998648'));
  assert.ok(contactReply.reply.includes('sifathossen957@gmail.com'));
});
