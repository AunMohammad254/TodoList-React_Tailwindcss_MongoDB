import './App.css'
import Todos from './components/Todos'
import { ThemeProvider } from './contexts/ThemeContext'

function App() {
  return (
    <ThemeProvider>
      <Todos />
    </ThemeProvider>
  )
}

export default App