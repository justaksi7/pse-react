import AlgorithmCard from "../components/AlgorithmCard";
import { algorithms } from "../utils/constants";
import "../assets/styles/homepage.css";

export default function HomePage() {
  return (
    <div className="home-container">
      <header className="home-header">
        <h1>Algorithm Trainer</h1>
        <p>Select an algorithm to begin practicing resource allocation, safety checking, and more.</p>
        
        <div className="App">
      <h1>Process Scheduling and Resource Management</h1>
      </div>
      </header>


      <main className="algorithm-section">
        
        {algorithms.map((algorithm) => (
          <AlgorithmCard
            key={algorithm.id}
            title={algorithm.title}
            description={algorithm.description}
            link={algorithm.link}
          />
        ))}
      </main>
    </div>
  );
}
