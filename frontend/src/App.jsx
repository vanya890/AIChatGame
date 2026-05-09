import { useState, useEffect } from 'react'
import CharacterList from './components/CharacterList'
import ChatArea from './components/ChatArea'
import CreateCharacterModal from './components/CreateCharacterModal'

function App() {
  const [characters, setCharacters] = useState([])
  const [selectedCharacter, setSelectedCharacter] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    fetchCharacters()
  }, [])

  const fetchCharacters = async () => {
    try {
      const response = await fetch('/api/characters')
      const data = await response.json()
      setCharacters(data)
    } catch (error) {
      console.error('Failed to fetch characters:', error)
    }
  }

  const handleCharacterSelect = (character) => {
    setSelectedCharacter(character)
  }

  const handleCharacterCreated = () => {
    fetchCharacters()
    setShowCreateModal(false)
  }

  const handleCharacterDeleted = (deletedId) => {
    setCharacters(characters.filter(c => c.id !== deletedId))
    if (selectedCharacter && selectedCharacter.id === deletedId) {
      setSelectedCharacter(null)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>🤖 AI Character Chat</h1>
        <p>Общайтесь с персонажами на основе ИИ</p>
      </header>

      <div className="main-content">
        <CharacterList
          characters={characters}
          onSelect={handleCharacterSelect}
          selectedCharacter={selectedCharacter}
          onCreate={() => setShowCreateModal(true)}
          onDeleted={handleCharacterDeleted}
        />

        <ChatArea
          character={selectedCharacter}
        />
      </div>

      {showCreateModal && (
        <CreateCharacterModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleCharacterCreated}
        />
      )}
    </div>
  )
}

export default App
