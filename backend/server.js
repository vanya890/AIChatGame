require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const db = new Database('./characters.db');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS characters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    personality TEXT,
    avatar_url TEXT,
    is_ai_generated BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    character_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (character_id) REFERENCES characters(id)
  );
`);

// OpenAI client (initialized lazily to avoid errors without API key)
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// Routes

// Get all characters
app.get('/api/characters', (req, res) => {
  try {
    const characters = db.prepare('SELECT * FROM characters').all();
    res.json(characters);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch characters' });
  }
});

// Get single character
app.get('/api/characters/:id', (req, res) => {
  try {
    const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(req.params.id);
    if (!character) {
      return res.status(404).json({ error: 'Character not found' });
    }
    res.json(character);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch character' });
  }
});

// Create character manually
app.post('/api/characters/manual', (req, res) => {
  try {
    const { name, description, personality, avatar_url } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    const stmt = db.prepare(`
      INSERT INTO characters (name, description, personality, avatar_url, is_ai_generated)
      VALUES (?, ?, ?, ?, 0)
    `);
    
    const result = stmt.run(name, description || '', personality || '', avatar_url || '');
    res.status(201).json({ 
      id: result.lastInsertRowid,
      name,
      description,
      personality,
      avatar_url,
      is_ai_generated: false
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create character' });
  }
});

// Create character with AI
app.post('/api/characters/ai', async (req, res) => {
  try {
    const { concept } = req.body;
    
    if (!concept) {
      return res.status(400).json({ error: 'Concept is required' });
    }
    
    if (!openai) {
      return res.status(500).json({ error: 'OpenAI API key not configured. Please add your API key to .env file.' });
    }
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a creative character designer. Generate a detailed character based on the user\'s concept. Return ONLY a JSON object with fields: name, description, personality.'
        },
        {
          role: 'user',
          content: `Create a character based on this concept: ${concept}`
        }
      ],
      response_format: { type: 'json_object' }
    });
    
    const characterData = JSON.parse(completion.choices[0].message.content);
    
    const stmt = db.prepare(`
      INSERT INTO characters (name, description, personality, is_ai_generated)
      VALUES (?, ?, ?, 1)
    `);
    
    const result = stmt.run(
      characterData.name,
      characterData.description || '',
      characterData.personality || ''
    );
    
    res.status(201).json({
      id: result.lastInsertRowid,
      ...characterData,
      is_ai_generated: true
    });
  } catch (error) {
    console.error('AI character creation error:', error);
    res.status(500).json({ error: 'Failed to create character with AI' });
  }
});

// Get messages for a character
app.get('/api/characters/:id/messages', (req, res) => {
  try {
    const messages = db.prepare(
      'SELECT * FROM messages WHERE character_id = ? ORDER BY created_at ASC'
    ).all(req.params.id);
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send message and get AI response
app.post('/api/characters/:id/messages', async (req, res) => {
  try {
    const { content } = req.body;
    const characterId = req.params.id;
    
    if (!content) {
      return res.status(400).json({ error: 'Message content is required' });
    }
    
    const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(characterId);
    if (!character) {
      return res.status(404).json({ error: 'Character not found' });
    }
    
    // Save user message
    db.prepare(
      'INSERT INTO messages (character_id, role, content) VALUES (?, ?, ?)'
    ).run(characterId, 'user', content);
    
    // Get conversation history
    const messages = db.prepare(
      'SELECT role, content FROM messages WHERE character_id = ? ORDER BY created_at ASC LIMIT 20'
    ).all(characterId);
    
    // Build system prompt
    const systemPrompt = `You are ${character.name}. ${character.description} ${character.personality ? 'Personality: ' + character.personality : ''} Stay in character at all times.`;
    
    if (!openai) {
      // Fallback response if no API key
      const fallbackResponse = `[${character.name}]: Это демо-ответ. Настройте OPENAI_API_KEY для полной функциональности.`;
      db.prepare(
        'INSERT INTO messages (character_id, role, content) VALUES (?, ?, ?)'
      ).run(characterId, 'assistant', fallbackResponse);
      
      return res.json({
        role: 'assistant',
        content: fallbackResponse
      });
    }
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content }))
      ]
    });
    
    const aiResponse = completion.choices[0].message.content;
    
    // Save AI response
    db.prepare(
      'INSERT INTO messages (character_id, role, content) VALUES (?, ?, ?)'
    ).run(characterId, 'assistant', aiResponse);
    
    res.json({
      role: 'assistant',
      content: aiResponse
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// Delete character
app.delete('/api/characters/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM messages WHERE character_id = ?').run(req.params.id);
    db.prepare('DELETE FROM characters WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete character' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
