import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import BankerAlgorithm from "./pages/BankerTrainer";
import MemoryMappingTrainer from "./pages/MemoryMappingTrainer";
import DeadlockTrainer from "./pages/DeadlockTrainer";
import 'highlight.js/styles/github.css';
import SchedulerTrainer from "./pages/SchedulerTrainer";
// import other algorithm pages as needed
import './App.css';
import PagingTrainer from "./pages/PagingTrainer";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/bankers" element={<BankerAlgorithm />} />
        <Route path="/bankers/:token" element={<BankerAlgorithm />} />
        <Route path="/mapping" element={<MemoryMappingTrainer />} />
        <Route path="/mapping/:token" element={<MemoryMappingTrainer />} />
        <Route path="/scheduler" element={<SchedulerTrainer/>} />
        <Route path="/scheduler/:token" element={<SchedulerTrainer />} />
        <Route path="/deadlock" element={<DeadlockTrainer />} />
        <Route path="/deadlock/:token" element={<DeadlockTrainer />} />
        <Route path="/paging" element={<PagingTrainer />} />
        <Route path="/paging/:token" element={<PagingTrainer />} />
        {/* Add other routes here */}
      </Routes>
    </BrowserRouter>
    
  );
}

export default App;
