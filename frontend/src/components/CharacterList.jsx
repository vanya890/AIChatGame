function CharacterList({ characters, onSelect, selectedCharacter, onCreate, onDeleted }) {
  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!confirm('Вы уверены, что хотите удалить этого персонажа?')) return
    
    try {
      const response = await fetch(`/api/characters/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        onDeleted(id)
      } else {
        alert('Failed to delete character')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to delete character')
    }
  }

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Персонажи</h2>
        <button className="create-btn" onClick={onCreate}>
          + Создать персонажа
        </button>
      </div>

      <div className="character-list">
        {characters.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            <p>Нет персонажей</p>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>Создайте своего первого персонажа!</p>
          </div>
        ) : (
          characters.map((character) => (
            <div
              key={character.id}
              className={`character-item ${selectedCharacter?.id === character.id ? 'active' : ''}`}
              onClick={() => onSelect(character)}
            >
              <div className="character-avatar">
                {character.avatar_url ? (
                  <img
                    src={character.avatar_url}
                    alt={character.name}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  getInitials(character.name)
                )}
              </div>
              <div className="character-info">
                <div className="character-name">{character.name}</div>
                <div className="character-desc">
                  {character.description || 'Нет описания'}
                </div>
                {character.is_ai_generated && (
                  <span style={{ fontSize: '10px', color: '#667eea', fontWeight: '600' }}>
                    ✨ Создан ИИ
                  </span>
                )}
              </div>
              <button
                className="delete-btn"
                onClick={(e) => handleDelete(e, character.id)}
              >
                Удалить
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CharacterList
