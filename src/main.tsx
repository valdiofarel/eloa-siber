import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import '@fontsource-variable/fredoka/wght.css'
import App, { pasangMateri } from './App'
import { ambilMateri } from './data/sumber'
import './gaya.css'

ambilMateri().then((data) => {
  pasangMateri(data)
  createRoot(document.getElementById('root')!).render(<App />)
})
