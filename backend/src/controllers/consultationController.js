const openai = require('../config/openai');

exports.createConsultation = async (req, res) => {
  try {
    const { symptoms } = req.body;
    
    if (!symptoms) {
      return res.status(400).json({ 
        success: false,
        error: 'Los síntomas son requeridos' 
      });
    }

    // Para desarrollo - usar simulación si no hay API key
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'tu-api-key-aqui') {
      // Simulación de respuesta
      setTimeout(() => {
        res.json({ 
          success: true,
          data: {
            diagnosis: `Análisis de síntomas: ${symptoms}\n\nEsta es una respuesta simulada para desarrollo.\nPara respuestas reales, configura tu API key de OpenAI.`,
            date: new Date().toISOString()
          }
        });
      }, 1000);
      return;
    }

    // Llamada real a OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "Eres un asistente médico virtual..."
        },
        {
          role: "user",
          content: `Síntomas: ${symptoms}`
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    });

    res.json({ 
      success: true,
      data: {
        diagnosis: completion.choices[0].message.content,
        date: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error procesando la consulta' 
    });
  }
};