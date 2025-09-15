// src/services/OpenAIService.js
import { OPENAI_API_KEY } from '@env';

class OpenAIService {
  constructor() {
    this.apiKey = OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1/chat/completions';
  }

  async sendMessage(messages) {
    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: messages,
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error al comunicarse con OpenAI:', error);
      throw error;
    }
  }

  createMedicalPrompt(patientData, symptoms) {
    const systemPrompt = `Eres un asistente médico inteligente. Tu función es hacer preguntas relevantes para ayudar en el diagnóstico preliminar basado en los síntomas del paciente.

IMPORTANTE: 
- NO proporciones diagnósticos definitivos
- Sugiere siempre consultar con un médico profesional
- Haz preguntas específicas y relevantes
- Mantén un tono profesional pero empático
- Solicita información sobre duración, intensidad y síntomas asociados

Información del paciente:
- Edad: ${patientData.age || 'No especificada'}
- Género: ${patientData.gender || 'No especificado'}
- Síntomas actuales: ${symptoms}

Haz una pregunta específica para obtener más información que ayude en la evaluación preliminar.`;

    return systemPrompt;
  }

  async generateSummary(conversationHistory, patientData) {
    const summaryPrompt = `Basándote en la conversación médica siguiente, proporciona:

1. Resumen de síntomas reportados
2. Posibles diagnósticos preliminares (menciona que son solo sugerencias)
3. Recomendaciones de cuidado inmediato
4. Urgencia de consulta médica (baja, media, alta)

IMPORTANTE: Siempre recuerda que esto es solo una evaluación preliminar y se requiere consulta médica profesional.

Conversación: ${JSON.stringify(conversationHistory)}
Datos del paciente: ${JSON.stringify(patientData)}

Responde en formato JSON con las siguientes llaves:
{
  "resumen": "...",
  "posiblesDiagnosticos": ["...", "..."],
  "recomendaciones": ["...", "..."],
  "urgencia": "baja|media|alta",
  "consultaMedica": "..."
}`;

    try {
      const response = await this.sendMessage([
        { role: 'user', content: summaryPrompt }
      ]);
      
      return JSON.parse(response);
    } catch (error) {
      console.error('Error generando resumen:', error);
      return null;
    }
  }
}

export default new OpenAIService();