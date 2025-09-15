const express = require('express');
const router = express.Router();

router.post('/', (req, res) => {
  const { name, age, gender } = req.body;
  
  // Aquí normalmente guardarías en base de datos
  res.json({ 
    success: true,
    message: 'Paciente registrado',
    data: { id: Date.now(), name, age, gender }
  });
});

module.exports = router;