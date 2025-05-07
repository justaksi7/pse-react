import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import BankerAlgorithm from "./pages/BankerTrainer";
// import other algorithm pages as needed
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/bankers" element={<BankerAlgorithm />} />
        <Route path="/bankers/:token" element={<BankerAlgorithm />} />
        {/* Add other routes here */}
      </Routes>
    </BrowserRouter>
    
  );
}

export default App;
