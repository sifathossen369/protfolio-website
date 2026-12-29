import type { ProfileData, TechNode } from '../data/portfolioData';

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  whatsappPrefill?: string;
}

/**
 * Normalizes a local Bangladesh mobile number (e.g. 01878998648) or international number
 * into a clean digits-only international WhatsApp wa.me phone string.
 */
export function normalizeWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('01') && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
}

/**
 * Builds a properly encoded direct WhatsApp deep link (https://wa.me/...).
 */
export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const normalized = normalizeWhatsAppNumber(rawPhone);
  const trimmed = message.trim();
  if (!trimmed) {
    return `https://wa.me/${normalized}`;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(trimmed)}`;
}

/**
 * Generates a standards-compliant vCard 3.0 string for instant contact saving (.vcf).
 */
export function buildVCardContent(profile: ProfileData): string {
  const intlPhone = `+${normalizeWhatsAppNumber(profile.phone)}`;
  const safeName = profile.name.replace(/[\r\n;]/g, ' ').trim();
  const safeRole = profile.role.replace(/[\r\n;]/g, ' ').trim();

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${safeName}`,
    `TITLE:${safeRole}`,
    `EMAIL;TYPE=INTERNET:${profile.email.trim()}`,
    `TEL;TYPE=CELL,VOICE:${intlPhone}`,
    `URL:${profile.githubUrl.trim()}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${profile.linkedinUrl.trim()}`,
    `NOTE:Portfolio Contact — GitHub: ${profile.githubHandle} | LinkedIn: ${profile.linkedinHandle}`,
    'END:VCARD',
  ].join('\r\n');
}

/**
 * Generates a concise, grounded assistant reply strictly from Sifat's real profile and skill set.
 */
export function generateAssistantReply(
  userText: string,
  profile: ProfileData,
  skills: TechNode[]
): { reply: string; whatsappPrefill: string } {
  const q = userText.toLowerCase().trim();
  const skillNames = skills.map((s) => s.name);

  if (
    q.includes('whatsapp') ||
    q.includes('phone') ||
    q.includes('call') ||
    q.includes('number') ||
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('hire') ||
    q.includes('reach')
  ) {
    return {
      reply: `You can reach ${profile.name} directly on WhatsApp at ${profile.phone} or via email at ${profile.email}. Click "Send on WhatsApp" below to open a direct conversation right away.`,
      whatsappPrefill: `Hi ${profile.name}, I visited your portfolio and would like to connect about a project.`,
    };
  }

  if (
    q.includes('rag') ||
    q.includes('langgraph') ||
    q.includes('langflow') ||
    q.includes('langchain') ||
    q.includes('crewai') ||
    q.includes('agent') ||
    q.includes('llm')
  ) {
    return {
      reply: `${profile.name} builds AI Agents & AI applications with LangGraph, LangChain, Langflow, CrewAI, and RAG — including Team Zulfikar's CivicAudit AI (https://civic-audit.vercel.app/).`,
      whatsappPrefill: `Hi ${profile.name}, I'd love to discuss an AI Agent / RAG / LangGraph project with you.`,
    };
  }

  if (
    q.includes('ml') ||
    q.includes('machine learning') ||
    q.includes('deep learning') ||
    q.includes('scikit') ||
    q.includes('tensorflow') ||
    q.includes('pytorch') ||
    q.includes('data') ||
    q.includes('pandas') ||
    q.includes('numpy') ||
    q.includes('dengue') ||
    q.includes('agri')
  ) {
    return {
      reply: `Core ML & Data stack: Python, Pandas, NumPy, Scikit-learn, TensorFlow, and PyTorch. Real GitHub projects include Dengue Outbreak Forecasting (64 districts, MAE 8.61) and AgriLoan-Risk (30,660 observations).`,
      whatsappPrefill: `Hi ${profile.name}, I'm interested in collaborating on a Machine Learning / Data Science project.`,
    };
  }

  if (q.includes('team') || q.includes('zulfikar') || q.includes('civic') || q.includes('org')) {
    return {
      reply: `${profile.name} is the Team Leader of Team Zulfikar (github.com/TeamZulfikar), building CivicAudit AI and Dengue Outbreak Forecasting, and is also part of DPI Computing Society.`,
      whatsappPrefill: `Hi ${profile.name}, I saw your work with Team Zulfikar on GitHub and would love to connect!`,
    };
  }

  if (q.includes('fde') || q.includes('progress') || q.includes('learning')) {
    return {
      reply: `${profile.name} is currently advancing through FDE (In Progress), combining Python, Machine Learning, Deep Learning, RAG, LangGraph, Langflow, and web fundamentals (HTML & CSS) into real-world engineering workflows.`,
      whatsappPrefill: `Hi ${profile.name}, I saw your portfolio and FDE track — let's connect!`,
    };
  }

  if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('html') || q.includes('css')) {
    return {
      reply: `Verified toolkit: ${skillNames.join(', ')}. You can explore how each layer connects inside the interactive Stack Constellation, or send a direct WhatsApp message to discuss your project requirements.`,
      whatsappPrefill: `Hi ${profile.name}, I reviewed your skills on your portfolio and would like to chat.`,
    };
  }

  if (q.includes('github') || q.includes('linkedin') || q.includes('project')) {
    return {
      reply: `Explore ${profile.name}'s code on GitHub (${profile.githubHandle}) or connect on LinkedIn (${profile.linkedinHandle}). Want to discuss a custom build? Send your message directly to WhatsApp below.`,
      whatsappPrefill: `Hi ${profile.name}, I'd like to discuss a project: ${userText.trim()}`,
    };
  }

  return {
    reply: `Thanks for reaching out! I've prepared your message for ${profile.name} (${profile.role}). Click "Send on WhatsApp" below to continue directly on WhatsApp (${profile.phone}), or email ${profile.email}.`,
    whatsappPrefill: `Hi ${profile.name}, ${userText.trim()}`,
  };
}
