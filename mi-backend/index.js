// index.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config(); // Carga las variables de entorno

const app = express();
const PORT = process.env.PORT || 3001;
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';
const MY_TOKEN = process.env.API_TOKEN;

// Middlewares generales
app.use(cors()); // Permite peticiones de otros orígenes (tu front)
app.use(express.json()); // Permite al servidor entender JSON en el body de las peticiones

// Middleware para validar nuestro token simulado
const checkToken = (req, res, next) => {
  // Tomamos el token de la query string en la URL (ej: /posts?token=mi-token)
  const { token } = req.query;
  if (!token || token !== MY_TOKEN) {
    return res.status(403).json({ error: 'Acceso no autorizado: Token inválido o faltante.' });
  }
  // Si el token es válido, continuamos a la siguiente función (la ruta principal)
  next();
};

// --- Definición de Rutas (CRUD para Posts) ---

// GET /posts - Leer todos los posts
app.get('/posts', checkToken, async (req, res) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/posts`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los posts' });
  }
});

// POST /posts - Crear un nuevo post
app.post('/posts', checkToken, async (req, res) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/posts`, req.body);
    // JSONPlaceholder devuelve el nuevo objeto con un id
    res.status(201).json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear el post' });
  }
});

// PUT /posts/:id - Actualizar un post existente
app.put('/posts/:id', checkToken, async (req, res) => {
  try {
    const { id } = req.params;
    const response = await axios.put(`${API_BASE_URL}/posts/${id}`, req.body);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el post' });
  }
});

// DELETE /posts/:id - Eliminar un post
app.delete('/posts/:id', checkToken, async (req, res) => {
  try {
    const { id } = req.params;
    await axios.delete(`${API_BASE_URL}/posts/${id}`);
    res.status(204).send(); // 204 No Content es una respuesta común para DELETE exitoso
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el post' });
  }
});

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});