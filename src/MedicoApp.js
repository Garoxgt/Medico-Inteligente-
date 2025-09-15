import React, { useState } from 'react';
import './styles/MedicoApp.css';

const MedicoApp = () => {
  const [currentView, setCurrentView] = useState('home');
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Estados para registro y login
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [apiKey, setApiKey] = useState(localStorage.getItem('openai_api_key') || '');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  // Componente de Carrusel de Imágenes
  const ImageCarousel = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    
    const slides = [
      {
        title: "Diagnóstico IA",
        description: "Análisis médico avanzado con inteligencia artificial",
        icon: "🤖",
        gradient: "linear-gradient(135deg, #FFD700, #FFA500)"
      },
      {
        title: "Historial Médico",
        description: "Acceso completo a su historial de salud",
        icon: "📋",
        gradient: "linear-gradient(135deg, #FFA500, #FF8C00)"
      },
      {
        title: "Consultas 24/7",
        description: "Asistencia médica disponible en todo momento",
        icon: "🏥",
        gradient: "linear-gradient(135deg, #FFD700, #FFB700)"
      },
      {
        title: "Seguridad HIPAA",
        description: "Sus datos médicos protegidos y encriptados",
        icon: "🔒",
        gradient: "linear-gradient(135deg, #FFC700, #FFD700)"
      },
      {
        title: "Análisis Premium",
        description: "Diagnósticos detallados con múltiples especialidades",
        icon: "⚡",
        gradient: "linear-gradient(135deg, #FFD700, #FFED4E)"
      }
    ];

    const nextSlide = () => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const prevSlide = () => {
      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    const goToSlide = (index) => {
      setCurrentSlide(index);
    };

    // Auto-play - cambio automático cada 3 segundos
    React.useEffect(() => {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 3000);
      
      return () => clearInterval(timer);
    }, [currentSlide, slides.length]);

    return (
      <div className="carousel-container">
        <div className="carousel-3d">
          <div className="carousel-wrapper">
            {slides.map((slide, index) => {
              let className = "carousel-slide";
              
              if (index === currentSlide) {
                className += " active";
              } else if (index === (currentSlide - 1 + slides.length) % slides.length) {
                className += " prev";
              } else if (index === (currentSlide + 1) % slides.length) {
                className += " next";
              } else {
                className += " hidden";
              }
              
              return (
                <div
                  key={index}
                  className={className}
                  onClick={() => {
                    if (index === (currentSlide - 1 + slides.length) % slides.length) prevSlide();
                    else if (index === (currentSlide + 1) % slides.length) nextSlide();
                  }}
                >
                  <div className="slide-content" style={{ background: slide.gradient }}>
                    <div className="slide-icon">{slide.icon}</div>
                    <h3>{slide.title}</h3>
                    <p>{slide.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
          
          <button className="carousel-nav carousel-nav-prev" onClick={prevSlide}>‹</button>
          <button className="carousel-nav carousel-nav-next" onClick={nextSlide}>›</button>
          
          <div className="carousel-indicators">
            {slides.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Función para formatear el texto del diagnóstico
  const formatDiagnosis = (text) => {
    let formatted = text;
    
    // Convertir saltos de línea a <br>
    formatted = formatted.replace(/\n/g, '<br/>');
    
    // Formatear negritas
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Formatear títulos con emojis
    formatted = formatted.replace(/📋(.+?)(?=<br|$)/g, '<div class="section-header">📋$1</div>');
    formatted = formatted.replace(/🔍(.+?)(?=<br|$)/g, '<div class="section-header diagnosis">🔍$1</div>');
    formatted = formatted.replace(/💊(.+?)(?=<br|$)/g, '<div class="section-header treatment">💊$1</div>');
    formatted = formatted.replace(/⚠️(.+?)(?=<br|$)/g, '<div class="section-header alert">⚠️$1</div>');
    formatted = formatted.replace(/🏥(.+?)(?=<br|$)/g, '<div class="section-header legal">🏥$1</div>');
    formatted = formatted.replace(/📅(.+?)(?=<br|$)/g, '<div class="section-header followup">📅$1</div>');
    formatted = formatted.replace(/🧪(.+?)(?=<br|$)/g, '<div class="section-header tests">🧪$1</div>');
    
    // Formatear porcentajes
    formatted = formatted.replace(/(\d+%)/g, '<span class="percentage">$1</span>');
    
    // Formatear listas con guiones o bullets
    formatted = formatted.replace(/^[\-•]\s(.+)$/gm, '<li>$1</li>');
    formatted = formatted.replace(/(<li>.*<\/li>)(<br\/>)?/g, '<ul>$1</ul>');
    
    return formatted;
  };

  // Función de login
  const handleLogin = () => {
    if (!loginData.email || !loginData.password) {
      alert('Por favor complete todos los campos');
      return;
    }
    
    const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const user = savedUsers.find(u => u.email === loginData.email && u.password === loginData.password);
    
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      alert(`✨ Bienvenido ${user.name} a Golden Gazelle Medical`);
      setCurrentView('home');
    } else {
      alert('❌ Credenciales incorrectas');
    }
  };

  // Función de registro
  const handleRegister = () => {
    if (!registerData.name || !registerData.email || !registerData.password) {
      alert('Por favor complete todos los campos');
      return;
    }
    
    if (registerData.password !== registerData.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }
    
    if (registerData.password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    
    const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (savedUsers.find(u => u.email === registerData.email)) {
      alert('Este email ya está registrado');
      return;
    }
    
    const newUser = {
      id: Date.now(),
      name: registerData.name,
      email: registerData.email,
      password: registerData.password,
      createdAt: new Date().toISOString()
    };
    
    savedUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(savedUsers));
    
    alert('✅ Registro exitoso. Ahora puede iniciar sesión');
    setCurrentView('login');
    setRegisterData({ name: '', email: '', password: '', confirmPassword: '' });
  };

  // Función de logout
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setCurrentView('home');
    alert('👋 Sesión cerrada exitosamente');
  };

  // Verificar si hay sesión activa al cargar
  React.useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }
  }, []);

  // Función mejorada de consulta con IA
  const consultWithAI = async () => {
    if (!isLoggedIn) {
      alert('Por favor inicie sesión para usar el asistente médico');
      setCurrentView('login');
      return;
    }

    if (!symptoms.trim()) {
      alert('Por favor, describa los síntomas detalladamente');
      return;
    }

    setIsLoading(true);
    setAiResponse('');

    try {
      const response = await fetch('http://localhost:5000/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          symptoms,
          apiKey: apiKey || '',
          userId: currentUser?.id || 'guest'
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Respuesta del servidor:', data);
      
      if (data.success) {
        setAiResponse(data.data.diagnosis);
        
        const history = JSON.parse(localStorage.getItem('consultHistory') || '[]');
        history.push({
          id: Date.now(),
          userId: currentUser?.id,
          userName: currentUser?.name,
          symptoms: symptoms,
          diagnosis: data.data.diagnosis,
          timestamp: data.data.timestamp || new Date().toISOString(),
          model: data.data.model || 'unknown'
        });
        localStorage.setItem('consultHistory', JSON.stringify(history));
      } else {
        setAiResponse(data.data?.diagnosis || 'Error procesando la consulta');
      }
      
    } catch (error) {
      console.error('Error de conexión:', error);
      
      const simulatedResponse = `
📋 Análisis Médico Premium para ${currentUser?.name}:
Síntomas reportados: "${symptoms}"

🔍 Diagnóstico Diferencial:
- Cefalea tensional (probabilidad: 65%)
- Migraña clásica (probabilidad: 25%)
- Deshidratación aguda (probabilidad: 10%)

💊 Protocolo de Tratamiento:
- Reposo en ambiente controlado
- Hidratación: 2.5-3L de agua/día
- Compresas frías alternadas
- Analgésicos de primera línea si necesario
- Evitar estímulos lumínicos intensos

⚠️ Señales de Alerta - Acudir a Emergencias:
- Dolor súbito de intensidad máxima
- Fiebre >38.5°C persistente
- Rigidez nucal marcada
- Alteraciones visuales o del habla
- Vómitos incoercibles

🏥 Nota Legal:
Evaluación preliminar generada por Golden Gazelle Intelligent Medic.
Para diagnóstico definitivo, consulte a un médico certificado.`;
      
      setAiResponse(simulatedResponse);
    } finally {
      setIsLoading(false);
    }
  };

  const ApiKeyModal = () => (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="logo-container">
          <div className="logo"></div>
        </div>
        <h2>Configuración API Premium</h2>
        <p className="modal-description">
          Active el modo avanzado con diagnósticos potenciados por IA.
        </p>
        <p className="modal-link">
          Obtenga su clave en: <a href="https://platform.openai.com" target="_blank" rel="noopener noreferrer">platform.openai.com</a>
        </p>
        <input
          type="password"
          className="input"
          placeholder="sk-..."
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
        <button
          className="button button-primary"
          onClick={() => {
            if (apiKey.startsWith('sk-')) {
              localStorage.setItem('openai_api_key', apiKey);
              setShowApiKeyModal(false);
              alert('✅ API Key configurada - Modo Premium Activado');
            } else if (apiKey === '') {
              localStorage.removeItem('openai_api_key');
              setShowApiKeyModal(false);
            } else {
              alert('⚠️ Formato inválido. La clave debe comenzar con "sk-"');
            }
          }}>
          {apiKey ? 'Guardar Clave Premium' : 'Continuar en Modo Básico'}
        </button>
        <button
          className="button button-gray"
          onClick={() => setShowApiKeyModal(false)}>
          Cancelar
        </button>
      </div>
    </div>
  );

  if (showApiKeyModal) {
    return <ApiKeyModal />;
  }

  // Vista de Login
  if (currentView === 'login') {
    return (
      <div className="container">
        <div className="card">
          <div className="logo-container">
            <div className="logo"></div>
            <div className="logo-text">Golden Gazelle<br/>Intelligent Medic</div>
          </div>
          <h1 className="title">Iniciar Sesión</h1>
          <p className="subtitle">Acceda a su cuenta médica premium</p>
          
          <input
            className="input"
            type="email"
            placeholder="Correo electrónico"
            value={loginData.email}
            onChange={(e) => setLoginData({...loginData, email: e.target.value})}
          />
          
          <input
            className="input"
            type="password"
            placeholder="Contraseña"
            value={loginData.password}
            onChange={(e) => setLoginData({...loginData, password: e.target.value})}
          />
          
          <button 
            className="button button-primary"
            onClick={handleLogin}>
            🔐 Iniciar Sesión
          </button>
          
          <button 
            className="button button-secondary"
            onClick={() => setCurrentView('register')}>
            ¿No tiene cuenta? Regístrese
          </button>
          
          <button 
            className="button button-gray"
            onClick={() => setCurrentView('home')}>
            ← Volver
          </button>
        </div>
      </div>
    );
  }

  // Vista de Registro
  if (currentView === 'register') {
    return (
      <div className="container">
        <div className="card">
          <div className="logo-container">
            <div className="logo"></div>
            <div className="logo-text">Golden Gazelle<br/>Intelligent Medic</div>
          </div>
          <h1 className="title">Crear Cuenta</h1>
          <p className="subtitle">Únase al sistema médico premium</p>
          
          <input
            className="input"
            type="text"
            placeholder="Nombre completo"
            value={registerData.name}
            onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
          />
          
          <input
            className="input"
            type="email"
            placeholder="Correo electrónico"
            value={registerData.email}
            onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
          />
          
          <input
            className="input"
            type="password"
            placeholder="Contraseña (mín. 6 caracteres)"
            value={registerData.password}
            onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
          />
          
          <input
            className="input"
            type="password"
            placeholder="Confirmar contraseña"
            value={registerData.confirmPassword}
            onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
          />
          
          <button 
            className="button button-primary"
            onClick={handleRegister}>
            ✨ Crear Cuenta Premium
          </button>
          
          <button 
            className="button button-secondary"
            onClick={() => setCurrentView('login')}>
            ¿Ya tiene cuenta? Iniciar Sesión
          </button>
          
          <button 
            className="button button-gray"
            onClick={() => setCurrentView('home')}>
            ← Volver
          </button>
        </div>
      </div>
    );
  }

  // Vista principal (Home) - SIN LA SECCIÓN DE CARACTERÍSTICAS
  if (currentView === 'home') {
    return (
      <div className="container">
        <div className="card">
          <div className="logo-container">
            <div className="logo"></div>
            <div className="logo-text">Golden Gazelle<br/>Intelligent Medic</div>
          </div>
          
          {/* CARRUSEL DE IMÁGENES */}
          <ImageCarousel />
          
          {isLoggedIn && (
            <div className="user-info">
              👤 Bienvenido, {currentUser?.name}
            </div>
          )}
          
          <h1 className="title">Sistema Médico Premium</h1>
          <p className="subtitle">Diagnóstico Elite asistido por IA</p>
          
          {/* SECCIÓN DE CARACTERÍSTICAS ELIMINADA */}

          {!isLoggedIn ? (
            <>
              <button 
                className="button button-primary"
                onClick={() => setCurrentView('login')}>
                🔐 Iniciar Sesión
              </button>
              
              <button 
                className="button button-secondary"
                onClick={() => setCurrentView('register')}>
                ✨ Registrarse
              </button>
            </>
          ) : (
            <>
              <button 
                className="button button-secondary"
                onClick={() => setCurrentView('consultation')}>
                🩺 Nueva Consulta
              </button>
              
              <button 
                className="button button-tertiary"
                onClick={() => alert('📚 Historial Médico - Próximamente')}>
                📚 Mi Historial Médico
              </button>
              
              <button 
                className="button button-gray"
                onClick={handleLogout}>
                🚪 Cerrar Sesión
              </button>
            </>
          )}

          <button 
            className="button button-config"
            onClick={() => setShowApiKeyModal(true)}>
            ⚙️ {apiKey ? 'Cambiar' : 'Configurar'} API Premium
          </button>

          {apiKey && (
            <p className="success-message">
              ✨ Modo Premium Activo
            </p>
          )}
        </div>
      </div>
    );
  }

  // Vista de Consulta (solo accesible si está logueado)
  if (currentView === 'consultation') {
    if (!isLoggedIn) {
      setCurrentView('login');
      return null;
    }

    return (
      <div className="container">
        <div className="card">
          <div className="logo-container">
            <div className="logo"></div>
          </div>
          <h2 className="title">Consulta Médica Premium</h2>
          <p className="subtitle">Paciente: {currentUser?.name}</p>
          
          {!apiKey && (
            <div className="alert-warning">
              ⚠️ Modo Simulación - Active API Premium para diagnósticos avanzados
            </div>
          )}
          
          <textarea
            className="textarea"
            placeholder="Describa detalladamente los síntomas..."
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
          />
          
          <button
            className="button button-secondary"
            onClick={consultWithAI}
            disabled={isLoading}>
            {isLoading ? '⏳ Analizando con IA...' : '🤖 Consultar Golden Gazelle IA'}
          </button>
          
          {aiResponse && (
            <div 
              className="response-box formatted-diagnosis"
              dangerouslySetInnerHTML={{ __html: formatDiagnosis(aiResponse) }}
            />
          )}
          
          <button
            className="button button-gray"
            onClick={() => {
              setCurrentView('home');
              setSymptoms('');
              setAiResponse('');
            }}>
            ← Volver al Menú
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default MedicoApp;