// src/App.jsx
import React, { useState, useEffect } from 'react';
import './App.css'; 

const API_URL = 'http://localhost:3001/posts';
const TOKEN = 'mi-token-secreto-123';

function App() {
  const [posts, setPosts] = useState([]);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [editingPost, setEditingPost] = useState(null); 


  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API_URL}?token=${TOKEN}`);
      if (!response.ok) {
        throw new Error('No se pudo obtener la data. Revisa el token.');
      }
      const data = await response.json();
      setPosts(data.slice(0, 10)); // Mostramos solo 10 para no saturar la UI
    } catch (error) {
      console.error("Error:", error);
      alert(error.message);
    }
  };


  const handleCreatePost = async (e) => {
    e.preventDefault();
    const postData = { title: newPostTitle, body: newPostBody, userId: 1 };

    const response = await fetch(`${API_URL}?token=${TOKEN}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData),
    });
    const createdPost = await response.json();
    setPosts([createdPost, ...posts]); 
    setNewPostTitle('');
    setNewPostBody('');
  };


  const handleUpdatePost = async (e) => {
    e.preventDefault();
    const response = await fetch(`${API_URL}/${editingPost.id}?token=${TOKEN}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingPost),
    });
    const updatedPost = await response.json();
    setPosts(posts.map(p => (p.id === updatedPost.id ? updatedPost : p)));
    setEditingPost(null); // Limpia el formulario de edición
  };


  const handleDeletePost = async (postId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este post?')) {
      await fetch(`${API_URL}/${postId}?token=${TOKEN}`, { method: 'DELETE' });
      setPosts(posts.filter(p => p.id !== postId));
    }
  };

  // Cargar los posts iniciales cuando el componente se monta
  useEffect(() => {
    fetchPosts();
  }, []);

  // --- Renderizado del Componente ---

  return (
    <div className="container">
      <h1>CRUD con React y Node.js</h1>

      {/* Formulario para editar (solo aparece si estamos editando) */}
      {editingPost && (
        <form onSubmit={handleUpdatePost} className="form-card edit-form">
          <h2>Editando Post #{editingPost.id}</h2>
          <input
            type="text"
            value={editingPost.title}
            onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
          />
          <textarea
            value={editingPost.body}
            onChange={(e) => setEditingPost({ ...editingPost, body: e.target.value })}
          ></textarea>
          <button type="submit">Guardar Cambios</button>
          <button type="button" onClick={() => setEditingPost(null)}>Cancelar</button>
        </form>
      )}

      {/* Formulario para crear un nuevo post */}
      <form onSubmit={handleCreatePost} className="form-card">
        <h2>Crear Nuevo Post</h2>
        <input
          type="text"
          placeholder="Título del post"
          value={newPostTitle}
          onChange={(e) => setNewPostTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Contenido del post"
          value={newPostBody}
          onChange={(e) => setNewPostBody(e.target.value)}
          required
        ></textarea>
        <button type="submit">Crear Post</button>
      </form>

      {/* Lista de Posts */}
      <div className="posts-list">
        <h2>Posts Existentes</h2>
        {posts.map((post) => (
          <div key={post.id} className="post-item">
            <h3>{post.title}</h3>
            <p>{post.body}</p>
            <div className="post-actions">
              <button onClick={() => setEditingPost(post)}>Editar</button>
              <button onClick={() => handleDeletePost(post.id)} className="delete-btn">Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;