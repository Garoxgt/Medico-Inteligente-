const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Variable de entorno para API Key (opcional)
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// CORS completamente abierto para desarrollo
const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Middleware para logs
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Ruta de consultas médicas con soporte para OpenAI
app.post('/api/consultations', async (req, res) => {
  const { symptoms, apiKey, userId } = req.body;
  
  console.log('Consulta recibida:', { symptoms, userId, hasApiKey: !!apiKey });
  
  try {
    // Usar API Key del usuario o del servidor
    const finalApiKey = apiKey || OPENAI_API_KEY;
    
    if (finalApiKey && finalApiKey.startsWith('sk-')) {
      console.log('Usando OpenAI API...');
      
      try {
        const OpenAI = require('openai');
        const openai = new OpenAI({ 
          apiKey: finalApiKey 
        });
        
        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo", // o "gpt-4" si tienes acceso
          messages: [
            {
              role: "system",
              content: `Eres un asistente médico profesional de Golden Gazelle Medical. 
              IMPORTANTE: Proporciona análisis médicos detallados y profesionales en español.
              
              Estructura OBLIGATORIA de respuesta:
              
              📋 **Análisis Médico Premium - Golden Gazelle**
              
              🔍 **Diagnóstico Diferencial**:
              • [Condición 1] (probabilidad: X%)
              • [Condición 2] (probabilidad: Y%)
              • [Condición 3] (probabilidad: Z%)
              
              💊 **Protocolo de Tratamiento Detallado**:
              • Medicación específica con dosis
              • Medidas no farmacológicas
              • Duración del tratamiento
              
              🧪 **Exámenes Recomendados**:
              • Estudios de laboratorio necesarios
              • Imágenes diagnósticas si aplica
              
              ⚠️ **Señales de Alerta - Acudir a Emergencias si**:
              • Lista específica de síntomas graves
              
              📅 **Seguimiento**:
              • Cuándo volver a consultar
              
              🏥 **Nota Legal**:
              Esta es una evaluación preliminar con fines informativos.`
            },
            {
              role: "user",
              content: `Paciente presenta los siguientes síntomas: ${symptoms}. 
              Por favor proporciona un análisis médico completo y detallado.`
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        });
        
        console.log('Respuesta de OpenAI recibida');
        
        return res.json({
          success: true,
          data: {
            diagnosis: completion.choices[0].message.content,
            timestamp: new Date().toISOString(),
            model: completion.model,
            powered: 'OpenAI GPT'
          }
        });
        
      } catch (openaiError) {
        console.error('Error de OpenAI:', openaiError);
        
        // Mensaje de error específico
        let errorMsg = 'Error con OpenAI: ';
        if (openaiError.message.includes('401')) {
          errorMsg += 'API Key inválida. Verifica tu clave.';
        } else if (openaiError.message.includes('429')) {
          errorMsg += 'Límite de solicitudes excedido. Intenta más tarde.';
        } else if (openaiError.message.includes('insufficient_quota')) {
          errorMsg += 'Sin créditos en OpenAI. Recarga tu cuenta.';
        } else {
          errorMsg += openaiError.message;
        }
        
        return res.json({
          success: false,
          error: errorMsg,
          data: {
            diagnosis: errorMsg,
            timestamp: new Date().toISOString()
          }
        });
      }
    }
    
    // Respuesta simulada si no hay API Key
    console.log('Usando respuesta simulada');
    
    const simulatedResponse = `
📋 **Análisis Médico Premium - Golden Gazelle**
Síntomas reportados: "${symptoms || 'No especificados'}"

🔍 **Diagnóstico Diferencial**:
- Cefalea tensional (probabilidad: 65%)
- Migraña clásica (probabilidad: 25%)
- Deshidratación aguda (probabilidad: 10%)

💊 **Protocolo de Tratamiento**:
- Reposo en ambiente controlado y oscuro
- Hidratación: 2.5-3L de agua/día
- Compresas frías en frente y sienes (15 min c/2h)
- Analgésicos: Paracetamol 500mg c/8h o Ibuprofeno 400mg c/8h
- Evitar pantallas y luces brillantes

⚠️ **Señales de Alerta - Acudir a Emergencias**:
- Dolor súbito de intensidad máxima (10/10)
- Fiebre >38.5°C persistente
- Rigidez nucal marcada
- Alteraciones visuales o del habla
- Vómitos repetidos o incoercibles

📅 **Seguimiento Recomendado**:
- Si no mejora en 48-72 horas, consultar médico
- Llevar registro de frecuencia e intensidad

🏥 **Nota Legal**:
Esta es una evaluación preliminar generada por Golden Gazelle Intelligent Medic.
Para un diagnóstico definitivo y tratamiento personalizado, consulte a un médico certificado.`;
    
    res.json({
      success: true,
      data: {
        diagnosis: simulatedResponse,
        timestamp: new Date().toISOString(),
        model: 'simulation',
        powered: 'Local'
      }
    });
    
  } catch (error) {
    console.error('Error general:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Error procesando consulta',
      data: {
        diagnosis: `Error: ${error.message}. Por favor intente nuevamente.`,
        timestamp: new Date().toISOString()
      }
    });
  }
});

// Ruta de salud
app.get('/api/health', (req, res) => {
  console.log('Health check solicitado');
  res.json({ 
    status: 'OK',
    message: 'Golden Gazelle Medical Server - Operativo',
    version: '2.0',
    timestamp: new Date().toISOString(),
    features: {
      openai: 'Disponible con API Key',
      simulation: 'Siempre disponible'
    }
  });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="font-family: Arial; padding: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
        <h1>🦌 Golden Gazelle Medical API</h1>
        <p>Server Status: ✅ Operativo</p>
        <p>Endpoints disponibles:</p>
        <ul>
          <li>GET /api/health - Estado del servidor</li>
          <li>POST /api/consultations - Consultas médicas</li>
        </ul>
      </body>
    </html>
  `);
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.path,
    method: req.method
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: err.message
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n✨ Golden Gazelle Medical Server`);
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📋 Endpoints disponibles:`);
  console.log(`   GET  http://localhost:${PORT}/`);
  console.log(`   GET  http://localhost:${PORT}/api/health`);
  console.log(`   POST http://localhost:${PORT}/api/consultations`);
  console.log(`\n📌 Logs activos - Presiona Ctrl+C para detener\n`);
});